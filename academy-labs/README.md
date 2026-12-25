# AI Engineering Academy: offline practice kit
Python 3.9+; standard library only. No API keys, payment, or GPU needed.

1. Run `python -m unittest discover -v` in this directory. 
2. Run each `lab01_foundations.py` through `lab05_serving.py` using Python.
3. Change one input at a time. Add tests before touching a real model.
4. Keep a README with your own measured results and limitations.

These are deliberately small teaching implementations, not production services.
Toy model scores, vector embeddings, agent service actions, and serving benchmark rows are synthetic. Never use a simulated pass as a live model or deployment claim. The HTML parser fixture checks heading text, not browser visibility; use Playwright's real exact visible heading locator for that capstone. The idempotency service is a fake in-memory service; production needs durable storage and concurrency-safe uniqueness. The capstone blueprints in the site explain the next steps.
