# N1 2010 M1–2 question alignment audit

Scope: 26 questions, July and December 2010; original audio and source scripts unchanged.

Inputs: Premiere transcript `Sequence 01(1).txt`, `KITSUNE_N1_Premiere_2010_timestamp_candidates.csv`, source PDF `N1 Choukai (2010-2025).pdf`, and exact GitHub audio blobs from `phuonganhngh/kitsune-audio-n1` (tree 94552cf1220abb610fb3d3ba375cd889b80412b7).

## Method

- Match each repeated question in the PDF to the Premiere transcript (23 exact normalized matches, 3 orthographic/ASR variants: 客室係り/客室係, 桜/サクラ, なん/何).
- Convert Premiere semicolon timecodes as 29.97 drop-frame; anchor each section against its existing first-question start rather than concatenating section durations. The independent MP3 speech onsets match the predicted boundary within 0.86 seconds for all 22 following questions.
- Verify unique inter-question silence (9.10–12.19 s) using decoded MP3 audio at −35/−45 dB. Use 0.18 s lead-in before next speech, stop 0.65 s before subsequent speech (preserve the answer pause and allow media timeupdate latency). Keep original first-question anchors.
- For final questions verify repeated-question transcript and terminal pause; cap at decoded duration and catalog length. FFprobe container-level estimates are not reliable for these VBR MP3s; decoded sample counts agree with existing catalog.
- Verification is based on the supplied speech transcript, source PDF and actual waveform boundaries, not a second independent speech recognition run or manual listening. No other question or section verification status is changed.

| Audio file | Git blob SHA |
|---|---|
| N1_2010-07_M01.mp3 | 4b8f5197f8cec43dc28957559ddcb5592f2304f6 |
| N1_2010-07_M02.mp3 | d120e5855b7c8db24d361f68cf8a73e6b593d71e |
| N1_2010-12_M01.mp3 | 9258c581bf9989c5bf32676b83c806bbd1c061b3 |
| N1_2010-12_M02.mp3 | 27d07f5885a546e9e18a17d48476192b8a38af43 |

| Question | Start (s) | End (s) | Transcript predicted onset (s) | Audio speech onset (s) | Preceding silence (s) |
|---|---:|---:|---:|---:|---:|
| n1-2010-07-m01-q1 | 122.465 | 209.897 | 122.465 | 122.615 | 3.201 |
| n1-2010-07-m01-q2 | 210.367 | 296.831 | 211.187 | 210.547 | 12.108 |
| n1-2010-07-m01-q3 | 297.301 | 376.445 | 298.274 | 297.481 | 12.125 |
| n1-2010-07-m01-q4 | 376.915 | 463.678 | 377.853 | 377.095 | 12.186 |
| n1-2010-07-m01-q5 | 464.148 | 573.092 | 464.206 | 464.328 | 12.107 |
| n1-2010-07-m01-q6 | 573.562 | 689.580 | 574.483 | 573.742 | 12.158 |
| n1-2010-07-m02-q1 | 159.640 | 267.105 | 159.640 | 159.790 | 3.213 |
| n1-2010-07-m02-q2 | 267.575 | 365.111 | 268.415 | 267.755 | 12.131 |
| n1-2010-07-m02-q3 | 365.581 | 469.755 | 366.547 | 365.761 | 12.116 |
| n1-2010-07-m02-q4 | 470.225 | 567.381 | 471.218 | 470.405 | 12.099 |
| n1-2010-07-m02-q5 | 567.851 | 683.825 | 568.749 | 568.031 | 12.107 |
| n1-2010-07-m02-q6 | 684.295 | 812.726 | 685.265 | 684.475 | 12.116 |
| n1-2010-07-m02-q7 | 813.196 | 962.899 | 813.293 | 813.376 | 12.107 |
| n1-2010-12-m01-q1 | 0.000 | 63.323 | 0.000 | 0.000 | 0.000 |
| n1-2010-12-m01-q2 | 63.793 | 132.674 | 64.665 | 63.973 | 9.104 |
| n1-2010-12-m01-q3 | 133.144 | 214.364 | 134.167 | 133.324 | 9.331 |
| n1-2010-12-m01-q4 | 214.834 | 315.767 | 215.882 | 215.014 | 9.363 |
| n1-2010-12-m01-q5 | 316.237 | 394.743 | 317.184 | 316.417 | 9.358 |
| n1-2010-12-m01-q6 | 395.213 | 479.700 | 396.196 | 395.393 | 9.365 |
| n1-2010-12-m02-q1 | 132.792 | 241.205 | 132.792 | 132.938 | 1.925 |
| n1-2010-12-m02-q2 | 241.675 | 339.284 | 242.502 | 241.855 | 9.760 |
| n1-2010-12-m02-q3 | 339.754 | 438.835 | 340.733 | 339.934 | 9.492 |
| n1-2010-12-m02-q4 | 439.305 | 532.434 | 440.266 | 439.485 | 9.491 |
| n1-2010-12-m02-q5 | 532.904 | 656.829 | 533.793 | 533.084 | 9.507 |
| n1-2010-12-m02-q6 | 657.299 | 760.328 | 657.950 | 657.479 | 9.492 |
| n1-2010-12-m02-q7 | 760.798 | 887.760 | 761.754 | 760.978 | 9.504 |
