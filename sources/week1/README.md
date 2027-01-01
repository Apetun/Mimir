# Mimir Week 1 source vault
This directory contains the actual **archived** NPTEL English lecture material recovered for study, not reconstructed slides. NPTEL publishes its course materials under Creative Commons Attribution–NonCommercial–ShareAlike (CC BY-NC-SA), as indicated on the [NPTEL site](https://nptel.ac.in/) and the official [course download pages](https://nptel.ac.in/courses/106105167/downloads). This is a personal noncommercial learning project. The NPTEL source material and conversions retain the source's CC BY-NC-SA licensing and full instructor/source attribution. Third-party figures or problem statements with their own notices retain their respective rights. No separate rights are asserted over them. For full original typography, resolution, versions and notices, consult the publisher-linked originals. Changes: PDFs were split into lectures and mostly recompressed to reduce repository size; transcripts extracted as complete page-wise text with line-wrap normalization in the reader. These are not new official editions or endorsements.

## Source coverage
| Track | Source | Recovered lectures | Files |
|---|---|---|---|
| Cloud Computing, Prof. Soumya Kanti Ghosh, IIT Kharagpur | [Official English course book](https://drive.google.com/file/d/13SA486soHmu_VZut4bewnyjec0MG8CRJ/view), [download page](https://nptel.ac.in/courses/106105167/downloads) | Archive L1–L5; original PDF pages 5–101 | `cloud/lecture-01.pdf` through 05; `transcripts/cloud.json` |
| Cloud Computing and Distributed Systems, Prof. Rajiv Misra, IIT Patna | [L1](https://drive.google.com/file/d/1PSlH2iMS9hm2ci8752flTuzUYoVdWUDl/view), [L2](https://drive.google.com/file/d/10Wk41jAHYozZZbmGw0dmZxlPUc7XZAxM/view), [L3](https://drive.google.com/file/d/18TQIfERjkCo2YI_A8KKVrJg4MW3ysVT3/view) | All three archived Week 1 lectures; original PDFs 25, 29, 27 pages | `distributed/lecture-01.pdf` through 03; `transcripts/distributed.json` |
| Getting Started with Competitive Programming, Prof. Neeldhara Misra, IIT Gandhinagar | [Official English course book](https://drive.google.com/file/d/1miH1Eb3SWcHRnu9LMBEKoJ3-pXA-7iMw/view), [download page](https://nptel.ac.in/courses/106106231/downloads) | L0–L4 (source PDF pages 5–95); plus supplemental archived L5–L7 (pp. 96–147) to support current sorting/searching syllabus | `algorithms/lecture-00.pdf` through 07; `transcripts/algorithms.json` |
| Edge Computing, Prof. Rajiv Misra, IIT Patna | [Official course and archived lecture list](https://nptel.ac.in/courses/106104449?semester=jan2027) | Four official IIT KANPUR-NPTEL recordings match the archived course titles and durations; every exported English auto-generated caption cue recovered. Separate slides remain unavailable. | `edge/lecture-01.txt` through `04` and `transcripts/edge.json` (chronological blocks). |

The algorithms course book was supplied by the learner; its SHA-256 matched the official Drive metadata. Source transcripts are not retyped from the short notes: the extractor used `pdftotext -layout` on the original files and stored every page in sequential order. JSON includes the original file SHA-256, page range, author, archive source URL, derivative PDF SHA-256 and extracted page text. Source text extraction can omit words embedded only in slide graphics; the matching local PDFs preserve visuals. Edge is a separate source kind: machine-generated YouTube captions from the official recordings, not a publisher-reviewed transcript. The local raw files preserve every cue, timestamp, caption-language header and original machine recognition errors; structured rendering groups adjacent cues without discarding their text. The embedded official recordings provide access to visual material and precise technical notation. Original source archives are earlier course runs; the current offering's exact slides, transcripts/assignments may differ.

Mimir lessons combine adapted NPTEL source material (CC BY-NC-SA, credited to the course authors above) with original explanations, checkpoints, practice problems and engineering examples. They reorganize and explain the material rather than presenting captions as study notes. They are not instructor quotations, official notes, or official previous-year questions. The adaptation is not a certified lossless reconstruction of every slide graphic or utterance. The source PDF reader loads locally inside Mimir; links to the upstream material remain as evidence and fallback.

## Build
`python build_textbook.py` generates the source-integrated runtime files from `textbook-sections.txt`, `textbook-consolidation.txt` and the page-wise transcript JSON. `extract_week1_sources.py` documents the reproducible raw PDF extraction (original source paths are local inputs, not required for routine builds). Original PDFs are publicly accessible through the official links; no temporary authenticated transfer URLs are stored here.

## Second recovery pass: additional standalone NPTEL lecture slides
The following GitHub mirror PDFs were downloaded and inspected: title pages, instructor attribution, slide content, lecture boundaries and total page counts match the course and archived Week 1 sequence. They are kept as originally downloaded (not modified), with original notices and credited third-party material retained. These are instructor-branded slide files from community mirrors, not independently authenticated publisher downloads. NPTEL teaching content is attributed under the course-material license; third-party content retains applicable rights.

| Local deck | Verified scope | GitHub mirror | SHA-256 |
|---|---|---|---|
| `slides/cloud-week1.pdf` | 134 slides; five lecture title pages 1, 14, 45, 87, 105; Prof. Soumya K. Ghosh, IIT Kharagpur | [Mausam5055](https://github.com/Mausam5055/NPTEL-Cloud-Computing/blob/main/Lecture%20Notes/Week-01.pdf) | 3c4b14d5e45b1c811b50b0afc3a7708996b6689f3817a8490fc2f50f13d7632b |
| `slides/distributed-week1.pdf` | 91 slides; three lecture title pages 1, 27, 54; Prof. Rajiv Misra, IIT Patna | [peregrine-buddha](https://github.com/peregrine-buddha/CCDS_nptel/blob/main/Week%201_Lecture%20Notes.pdf) | 50d09671af904c7dc1dd858e017959e0fd7638945f82cbfa1bae14554a9ddc4e |

The two decks add 225 pages and 14,448 extracted words (some material duplicates the transcript PDF sources); Mimir makes all pages readable in a collapsible slide-text reader and includes them in curriculum search. Figures and image-only words are accessible in the original PDFs.

## Edge Computing — official recording caption archive

| Lecture | Official recording | Duration | Spoken caption words | Cues |
|---|---|---|---:|---:|
| 1: Overview of Cloud Computing | [IIT KANPUR-NPTEL](https://www.youtube.com/watch?v=w2caA8ty36s) | 38:48 | 4,509 | 779 |
| 2: Cloud Computing and its Limitations to Support Low Latency and RTT | [IIT KANPUR-NPTEL](https://www.youtube.com/watch?v=Ph3j_dNvAlA) | 54:37 | 6,575 | 1,094 |
| 3: Introduction to Edge Computing | [IIT KANPUR-NPTEL](https://www.youtube.com/watch?v=mfIedOuZYY4) | 36:12 | 3,995 | 710 |
| 4: Edge Computing Paradigms | [IIT KANPUR-NPTEL](https://www.youtube.com/watch?v=1_k0PoMv0ts) | 1:14:05 | 8,215 | 1,503 |

Total: 23,294 caption words (excluding metadata and timestamps), 4,086 cues, 3 hours 23 minutes and 42 seconds of recordings. Exported captions reach the closing music of each video; they can miss spoken details and should not be represented as a reviewed verbatim transcript. The structured reader preserves all caption cues, adds independent explanatory material and links recording timestamps. Raw transcript hashes are recorded in `transcripts/edge.json`. No claim that the exact Edge slide PDF is recovered.

## Community resources screened (not official past papers)

- [nsk6704/EdgeComputing, Week 1](https://github.com/nsk6704/EdgeComputing/blob/main/Week%201.md): matches all four lecture titles; independent study notes, no explicit reuse license located. Consulted for coverage comparison only.
- [varadrz/Edge Computing Online Notes](https://github.com/varadrz/Edge-Computing-NPTEL-Online-Notes): independent eight-week notes, quizzes and mock; source inspected, not copied. No explicit reuse license located.
- [Related Foundation of Cloud IoT Edge ML slide collection](https://nptel.devashish.top/complete_IOT-Notes.pdf): same instructor, overlapping architecture, IoT and edge concepts, **different course**.
- [Cloud Computing Week 1 assignment solution](https://github.com/Mausam5055/NPTEL-Cloud-Computing/blob/main/Assignment/CC_Solution-1.pdf): ten questions, title page refers to NPTEL and IIT Kharagpur; no verified exam year or publisher authentication. Do not present as confirmed previous-year exam questions.
- [Cloud Computing and Distributed Systems Week 1 practice](https://github.com/peregrine-buddha/CCDS_nptel/blob/main/Assign_1.pdf): ten student-mirrored questions with explanations, no authoritative past-paper verification.
- [me-anurag/cloud-computing-nptel](https://github.com/me-anurag/cloud-computing-nptel): week-organized same-course materials; README verified.
- [PrathameshJadhav30/Cloud-Computing-And-Distributed-System-NPTEL](https://github.com/PrathameshJadhav30/Cloud-Computing-And-Distributed-System-NPTEL): course-specific community resource; README verified.
- [Harsh-Chaudhry/NPTEL_Course](https://github.com/Harsh-Chaudhry/NPTEL_Course): README identifies the Competitive Programming course and instructor; two Week 1 programming assignment implementations, not authenticated official answers.
- [Instructor's competitive programming material](https://www.neeldhara.com/materials/cpnotes/w01/): primary source, already alongside the text book.
Community repositories without clear reuse permission are cited rather than copied. The new course-specific technical explanations are independently written based on the official material. Existing quizzes and mock are original, not claimed as PYQs. Sixteen new MCQs drawn from lecture concepts are also independently written, not copied assignment questions.

To rebuild the updated reader: `python import_edge_captions.py && python build_textbook.py && python extract_slide_decks.py && node test-week1.cjs`.
