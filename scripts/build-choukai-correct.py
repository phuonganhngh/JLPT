"""Produce a Mondai 4 reaction track from a fully verified edit list.

Audio is written to a separate media directory. Neither the source nor the
normal Mondai audio is modified. Times are seconds relative to the cut Mondai.
"""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import wave

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('recipe',type=Path)
parser.add_argument('lessons',type=Path)
parser.add_argument('input',type=Path)
parser.add_argument('output',type=Path)
args=parser.parse_args()
recipe=json.loads(args.recipe.read_text(encoding='utf-8'))
data=json.loads(args.lessons.read_text(encoding='utf-8'))
source=recipe['audio_file']
match=re.fullmatch(r'N1_(20\d\d)-(0[1-9]|1[0-2])_M04\.mp3',source)
if not match:raise ValueError('A standard N1 Mondai 4 MP3 is required.')
year,month=map(int,match.groups())
input_file=(args.input/source).resolve(strict=True)
output=args.output/(source[:-4]+'_correct.mp3')
if output.exists():raise FileExistsError(output)
questions=sorted(
    (q for q in data['questions'] if (q['level'],q['year'],q['month'],q['mondai'])==('N1',year,month,4)),
    key=lambda q:q['question_number'])
edits=recipe['questions']
if not questions or [q['question_id'] for q in questions]!=[edit['question_id'] for edit in edits]:
    raise ValueError('The recipe must account for every question of the exam in order.')
for question,edit in zip(questions,edits):
    if edit['verification_status']!='verified' or question['answer_verification_status']!='verified' or \
            str(question['correct_answer'])!=str(edit['choice']):
        raise ValueError(f"Unverified answer or timing: {question['question_id']}")

def ffmpeg(*command):
    subprocess.run(['ffmpeg','-nostdin','-v','error',*map(str,command)],check=True)

args.output.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=args.output) as temporary:
    pieces=[]
    last_end=0
    directory=Path(temporary)
    # Duration guessed from MP3 bitrate can be shorter than the decoded audio.
    # Decode once so validation and clipping use the same sample timeline.
    decoded=directory/'source.wav'
    ffmpeg('-i',input_file,'-map','0:a:0','-ar','44100','-ac','1','-c:a','pcm_s16le',decoded)
    with wave.open(str(decoded),'rb') as pcm:
        source_duration=pcm.getnframes()/pcm.getframerate()
    for i,edit in enumerate(edits):
        for part,delay in [('prompt',.35),('answer',1.05)]:
            start,end=edit[part]
            if not all(isinstance(v,(int,float)) and math.isfinite(v) for v in (start,end)) or not last_end<=start<end<=source_duration:
                raise ValueError(f"Invalid source interval: {edit['question_id']} {part}")
            clip=directory/f'{i:02d}-{part}.wav'
            ffmpeg('-ss',start,'-i',decoded,'-map','0:a:0','-af',
                       f'atrim=duration={end-start:.6f},asetpts=PTS-STARTPTS,apad=pad_dur={delay}',
                       '-ar','44100','-ac','1','-c:a','pcm_s16le',clip)
            pieces.append(clip)
            last_end=end
    playlist=directory/'parts.txt'
    playlist.write_text(''.join(f"file '{clip.name}'\n" for clip in pieces),encoding='ascii')
    draft=directory/'track.mp3'
    ffmpeg('-f','concat','-safe','1','-i',playlist,'-c:a','libmp3lame','-q:a','4',draft)
    ffmpeg('-xerror','-i',draft,'-f','null','-')
    draft.rename(output)
print(json.dumps({'file':output.name,'verification_status':'verified','bytes':output.stat().st_size}))
