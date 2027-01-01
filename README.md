# Mimir — Engineering Academy

A dependency-free static study application for four NPTEL-aligned engineering courses. Read original explanations, practice retrieval, trace implementations, complete exercises, rehearse interviews and keep a review queue.

## Start

Open `index.html` directly, or serve this directory using `python -m http.server 8000` and open `http://localhost:8000`. No build step or API key is necessary. Progress and optional scratch notes remain in the browser's localStorage. Export/import progress to transfer devices or preserve a backup. This public site has no accounts, tracking or server-side progress storage.

## Publish on GitHub Pages

Repository Settings → Pages → Build and deployment → Source: **Deploy from a branch** → select `main` and `/ (root)` → Save. Do not change a user site's portfolio or other repositories. After successful deployment, Pages provides the exact site URL.

## Curriculum

40 weekly modules: Cloud Computing (12), Cloud Computing and Distributed Systems (8), Edge Computing (8), Getting Started with Competitive Programming (12). 140 original MCQs, 128 interview prompts, 80 applied exercises and 40 original code-reading examples. Week 1 provides expanded foundational explanations; subsequent weeks have core study notes. The official NPTEL course pages remain authoritative, and assignment/video contents may differ between offerings. The app is an independent study companion, not an official NPTEL publication or comprehensive lecture transcript. References link to original source material, including repositories and technical docs. Third-party repositories are not vendored; check their current licenses before copying files. Examples are illustrative rather than production-ready.

## Editing

The editable source is `curriculum.txt` (`N` notes, `Q` multiple-choice question, `I` interview, `T` walkthrough, `C` applied exercise); `make_examples.py` produces `examples.json`. Run `python make_examples.py && python build.py` to generate `curriculum.js`. All runtime assets live at repo root and use relative paths, so repo-specific GitHub Pages hosting works without special configuration.

## Expanded Week 1 pack (January 1, 2027)

Week 1 includes 17 archived lecture guides plus a separately identified sorting/searching syllabus bridge, full source coverage registers, 96 original MCQs (including the existing 32), 67 interview prompts (47 new source-backed and 20 original starters), 30 applied tasks (22 new plus 8 original), 8 original code examples, four interactive conceptual experiments and a separate timed 32-question mixed mock. Original questions are not PYQs; archived official assignment links are provided, but question text and current January 2027 materials have not been verified. Refer to individual lecture pages for exact wording and slidedecks/transcripts when available. Lectures are represented by independently written notes, not republished course files. The algorithms track includes source-linked LeetCode, HackerRank and CSES practice; the other tracks include GeeksforGeeks, NIST, USENIX and engineering reference links. No platform problem statement, paid/editorial material or third-party repository files are mirrored.

Editable Week 1 content lives in `week1-notes.json`, `week1-practice.txt` and `build_week1.py`; run `python build_week1.py` to regenerate `week1.js`. Existing question and activity IDs are retained. `week1-ui.js` renders the lecture reader, accessible controls and mock. Lecture progress is local; the mock timer and answers are in memory until results are explicitly sent to Review. Refresh resets the mock.

## Source-integrated textbook edition — Week 1
The full reading now uses 73 sequenced textbook sections. For Cloud Computing, Distributed Systems, and Competitive Programming, the course-source material is actually stored in `sources/week1/`: 13 local archived Week 1 lecture PDFs and 3 explicitly supplementary archived Week 2 algorithm PDFs, together with complete page-wise official text extraction, source URLs and checksums. Each textbook section interleaves independent explanation, the corresponding full extracted NPTEL source pages, an inline local PDF viewer, and a worked active-learning checkpoint. Earlier chapter notes and all existing quiz, lab and interview practice remain. Edge Computing's four chapters have original in-depth sections, but official PDFs/transcripts remain unavailable; the exact source gap is visible in the reader. The source archive uses NPTEL's CC BY-NC-SA attribution and noncommercial conditions, documented in [source manifest](sources/week1/README.md). Source slide text embedded in images is available visually in the local PDFs; text extraction may not capture every label.

Run `python build_textbook.py` to regenerate the four textbook runtime data files; the source manuscript is `textbook-sections.txt`. The source text JSON and PDFs remain in the repo; they are not downloaded by the browser from third-party hosts. `textbook-ui.js` builds the integrated reader; section progress is persisted locally without altering existing activity IDs.
