"""Build the optional public catalog and Vietnamese gloss data without textbook definitions."""
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

OMW = '406bf83b3c507a3d1f26e88252d5d66893fd36bf'
refs_file, jm_file, omw_dir, editorial_file, out = map(Path, sys.argv[1:])


def rows(path, label):
    with path.open(encoding='utf-8') as source:
        for line in source:
            fields = line.rstrip('\n').split('\t')
            if len(fields) == 3 and fields[1] == label:
                yield fields[0], fields[2]


def write(name, contents):
    data = json.dumps(contents, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    (out / name).write_bytes(gzip.compress(data.encode(), compresslevel=9, mtime=0))


def english(text):
    return re.sub(r'\s+', ' ', text.strip().lower().replace('_', ' '))


def pos_matches(tags, synset):
    pos = synset[-1]
    return any(
        (pos == 'n' and tag == 'n') or
        (pos == 'v' and tag.startswith('v')) or
        (pos in 'as' and tag.startswith('adj')) or
        (pos == 'r' and tag.startswith('adv'))
        for tag in tags
    )


references = json.loads(refs_file.read_bytes())
for level, entries in references.items():
    assert level in ('N1', 'N3')
    assert len({row[0] for row in entries}) == len(entries)
    assert all(len(row) == 5 and all(isinstance(field, str) for field in row[:4])
               and all(isinstance(alias, str) for alias in row[4]) for row in entries)
write('course-references.json.gz', references)

editorial = {}
for line in editorial_file.read_text(encoding='utf-8').splitlines():
    if not line or line.startswith('#'):
        continue
    jp, kana, gloss = line.split('\t')
    assert jp and kana and gloss
    assert (jp, kana) not in editorial, (jp, kana)
    editorial[jp, kana] = gloss
write('editorial-vi.json.gz', [[jp, kana, gloss] for (jp, kana), gloss in sorted(editorial.items())])

assert (omw_dir / 'rev').read_text().strip() == OMW
vi = defaultdict(set)
for synset, term in rows(omw_dir / 'wikt-wn-wikt-vie.tab', 'vie:lemma'):
    # Keep short ordinary Vietnamese lemmas and avoid wiki markup or dictionary prose.
    if 1 < len(term) <= 65 and all(char.isalpha() or char in ' -' for char in term):
        vi[synset].add(term)
en = defaultdict(set)
for synset, term in rows(omw_dir / 'eng-wn-data-eng.tab', 'lemma'):
    if synset in vi:
        en[synset].add(english(term))
ja = defaultdict(set)
for synset, term in rows(omw_dir / 'jpn-wn-data-jpn.tab', 'jpn:lemma'):
    if synset in en and re.search(r'[㐀-鿿]', term):
        ja[term].add(synset)

aligned = defaultdict(dict)
jm = json.loads(jm_file.read_bytes())
assert jm['version'] == '3.6.2' and jm['languages'] == ['eng']
for word in jm['words']:
    for jp in (entry['text'] for entry in word['kanji'] if entry['text'] in ja):
        for index, sense in enumerate(word['sense']):
            restrictions = sense['appliesToKanji']
            if restrictions != ['*'] and jp not in restrictions:
                continue
            glosses = {english(g['text']) for g in sense['gloss'] if g['lang'] == 'eng'}
            matches = [s for s in ja[jp] if pos_matches(sense['partOfSpeech'], s) and glosses & en[s]]
            # A multilingual synset match must be unique within the Japanese spelling and JMdict sense.
            if len(matches) == 1:
                aligned[jp][f"jm-{word['id']}-{index}"] = sorted(vi[matches[0]], key=lambda v: (len(v), v))[:3]

write('wordnet-vi.json.gz', aligned)
print('Public references:', {level: len(entries) for level, entries in references.items()})
print('Editorial pairs:', len(editorial))
print('Open Vietnamese matches:', len(aligned), 'spellings,', sum(map(len, aligned.values())), 'senses')
