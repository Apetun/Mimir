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
