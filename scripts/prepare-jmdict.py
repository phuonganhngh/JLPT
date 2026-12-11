"""Build lazy lookup shards from the pinned jmdict-simplified English release."""
import gzip
import json
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

RELEASE = '3.6.2+20261208010459'
source, path = map(Path, sys.argv[1:])
data = json.loads(source.read_bytes())
assert data['version'] == RELEASE.split('+')[0] and not data['commonOnly'] and data['languages'] == ['eng']


def normalize(text):
    return ''.join(chr(ord(char) - 96) if 'ァ' <= char <= 'ヶ' else char
                   for char in unicodedata.normalize('NFKC', text).strip())


def bucket(text):
    value = 2166136261
    for char in text:
        value = ((value ^ ord(char)) * 16777619) & 0xffffffff
    return format(value % 256, '02x')


shards = defaultdict(lambda: [defaultdict(list), {}])
for word in data['words']:
    kanji = word['kanji']
    kana = word['kana']
    common = any(form['common'] for form in kanji + kana)
    row = [int(word['id']), common, [x['text'] for x in kanji],
           [[x['text'], x['appliesToKanji']] for x in kana],
           [[sense['partOfSpeech'], sense['appliesToKanji'], sense['appliesToKana'],
             [gloss['text'] for gloss in sense['gloss'] if gloss['lang'] == 'eng']]
            for sense in word['sense']]]
    for key in {normalize(form['text']) for form in kanji + kana} - {''}:
        index, entries = shards[bucket(key)]
        entries[row[0]] = row
        index[key].append(row[0])

path.mkdir(parents=True, exist_ok=True)
for name, contents in shards.items():
    payload = json.dumps(contents, ensure_ascii=False, separators=(',', ':')).encode()
    (path / (name + '.gz')).write_bytes(gzip.compress(payload, compresslevel=9, mtime=0))
(path / 'manifest.json').write_text(json.dumps({
    'release': RELEASE, 'date': data['dictDate'], 'entries': len(data['words']), 'tags': data['tags'],
}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
