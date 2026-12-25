# AI Engineering Academy

A self-contained, interactive learning website for applied AI engineering, from tokens and transformer architecture to production RAG, agents, evaluation, inference serving, enterprise workflows, and portfolio projects.

## Run locally

No Node dependencies, build step, API key, or paid model required for the website. Install Python 3 if needed, then run these commands from the repository root (PowerShell, macOS, or Linux):

```sh
python -m http.server 8000 --directory dist
```

On Windows, `py -3 -m http.server 8000 --directory dist` also works. Open **http://localhost:8000** in a browser.

## What's inside

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Static application entry point |
| `dist/content.js`, `study-*.js` | Course curriculum and illustrated lessons |
| `dist/handbook-data.js`, `enterprise-guides.js`, `cli-playbook.js` | Framework and enterprise reference material |
| `dist/visual-tours.js`, `study-ui.js` | Interactive diagrams and simulations |
| `dist/podcast-*.js` | Source-linked podcast lessons |
| `dist/notebook.js`, `notebook.css` | Personal highlights, handwriting, comments and local backups |
| `academy-labs/` | Small offline Python exercises |
| `enterprise-labs/` | QA ADLC release-gate lab |
| `project-workshop/` | Progressive RAG, agent, API, eval, serving projects and framework recipes |

The site is static, with 74 core lessons and 43 podcast lessons. It uses browser-local storage for progress and annotations; use Study tools → My notes → Export to back up notes. Personal annotations are not included in this repository. The repository is a standalone snapshot of the hosted Academy, not an automatic deployment connection.

## Work through the projects

Read the README in each lab directory. Offline tests (no API key):

```sh
cd academy-labs
python -m unittest discover -v
cd ../enterprise-labs
python -m unittest discover -v
cd ../project-workshop
python -m unittest discover -v
```

For the optional FastAPI app and framework recipes, follow the setup instructions in `project-workshop/README.md`. Live provider examples require your own authorized credentials; do not commit them. The local simulations and mock providers are educational, not production service benchmarks.

## Evolving the course

Edit the JavaScript content modules in `dist/`, keeping existing lesson IDs stable so saved progress remains valid. Keep the index's script-loading order intact. Verify navigation, responsive layout, annotation persistence, search, and source links after changes.

Third-party reading and video sources are attributed within lessons. Font licenses are included in `dist/fonts/`.

## Choose a reading style

The default **Simplified English** edition uses short sentences, clear actions, and consistent technical words. It follows selected ASD-STE100 principles, not formal certification. Select **Original wording** on a lesson to view the earlier text. Both editions use the same lesson IDs, local progress and annotation data. Earlier highlights can match their original text more reliably in the original edition.

Run the course structure and readability checks with Node.js (no dependencies):

```sh
node scripts/check-reading-style.cjs
```

The sentence length check is a readability heuristic, not an STE100 dictionary or grammar certification.
