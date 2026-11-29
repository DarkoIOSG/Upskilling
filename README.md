# Upskilling

A mobile-first learning app with nine tracks: **databases** (SQL practice and database theory), **Python and backend fundamentals** (real Python, FastAPI, Pydantic and pytest exercises, backend theory from free books, and a build project for Git and Docker), **math for machine learning** (linear algebra, matrix calculus, probability, information theory and optimization as NumPy exercises, with theory mapped to two free books), and **deep learning** (concept lessons on backpropagation, initialization, normalization, regularization, generalization and scaling laws, with interview preparation), and **large language models** (concept lessons on attention, RoPE, tokenization, the pre-training objective, sampling, the KV cache and log-probs, also with interview preparation), and **reinforcement learning** (concept lessons from MDPs and Bellman equations to policy gradients, actor-critic methods, PPO, off-policy learning and exploration, with interview preparation), **RLHF and post-training** (concept lessons on instruction tuning, reward models, PPO for LLMs, KL penalties, rejection sampling, DPO, IPO and KTO, reward hacking, and LoRA and QLoRA, with interview preparation), **evals and data** (concept lessons on benchmark contamination, LLM-judge biases, the statistics of eval deltas, overfitting the eval, synthetic data, deduplication and filtering, with interview preparation), and an optional **LLM systems** track for senior roles (concept lessons on training memory, ZeRO and FSDP, model parallelism, mixed precision, vLLM serving, and throughput versus latency, with interview preparation). It is built around repeated independent success, runs in a browser, and can be installed on a phone as a progressive web app (PWA).

## Run locally

Use Node.js 22.12+ (Node 24 LTS is recommended).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To test on a phone on the same Wi-Fi network, use the printed Network URL. Installing the PWA and offline caching require HTTPS or localhost; an ordinary HTTP LAN URL is suitable for testing the responsive interface.

```sh
npm test           # Curricula, real SQL, Python and NumPy grading, adaptation, and backups
npm run build     # TypeScript checks and production build
npm run preview   # Serve the production build
npm run test:e2e  # Full browser flows at desktop and iPhone viewport sizes
TEST_PRODUCTION=1 npx playwright test pwa.spec.ts # Offline SQL, Python and NumPy, execution timeout
```

`npm test` runs every Python and math exercise in the same Pyodide release the browser uses. The first run needs a network connection to download about 8 MB of Python packages, including NumPy, from jsDelivr; they are then cached in `node_modules/.cache/pyodide`. The browser tests for Python and math also load the runtime from jsDelivr.

Browser tests use locally installed Google Chrome. To use Playwright's Chromium instead, install it with `npx playwright install chromium` and remove `channel: 'chrome'` from `playwright.config.ts`.

## What works

### Evals and data track

- A theory and interview-preparation track focused on understanding rather than implementation: **28 lessons and 84 questions** in seven modules — evaluation design, benchmark contamination, LLM judges, statistics of eval deltas, overfitting the eval, synthetic data, and deduplication and filtering. It covers, for example, contamination by exact copies and by paraphrase, contamination probes, matched and rotating test sets, position, verbosity and self-preference bias, juries and judge validation, standard errors, clustered questions, paired comparison, resampling, power, holdout reuse, multiple testing, best-of-N leaderboards, instruction generation, model collapse, MinHash, FineWeb’s global-deduplication result and quality filters. Backtesting parallels (look-ahead bias, backtest overfitting, the deflated Sharpe ratio) are drawn where they hold, and their limits are stated.
- **56 interview questions**, two per lesson, with the points a strong answer covers and a likely follow-up with its answer.
- A library of **83 mapped units**: 23 sections of Chip Huyen’s _AI Engineering_ by printed page; 34 sections of MT-Bench, _Adding Error Bars to Evals_, _The Leaderboard Illusion_, GSM1k, the deduplication paper and FineWeb, linked to their PDF pages; and 26 further papers. Four free guides and tools are listed for going further.
- Worked numbers, such as standard errors, design effects, paired tests, sample sizes, expected maxima, kappa and MinHash probabilities, are recomputed in the unit tests.

### LLM systems track (optional, for senior roles)

- A theory and interview-preparation track: **17 lessons and 51 questions** in six modules — training memory, ZeRO and FSDP, model parallelism, mixed precision, vLLM serving, and throughput and latency — with **34 interview questions**. It is labelled optional in the sidebar, on the overview and on its own page.
- A library of **69 mapped units**: 22 sections of Hugging Face’s _Ultra-Scale Playbook_ (free), 32 sections of ZeRO, PyTorch FSDP, Mixed Precision Training, Megatron-LM scaling, PagedAttention, Sarathi-Serve and DistServe, linked to their PDF pages, four sections of _AI Engineering_ chapter 9, two pages of the vLLM documentation, and nine further papers.
- Worked numbers, such as model-state memory, ZeRO stages, pipeline bubbles, FP16 limits, KV-cache size and latency arithmetic, are recomputed in the unit tests.

### RLHF and post-training track

- A theory and interview-preparation track focused on understanding rather than implementation: **27 lessons and 81 questions** in eight modules — instruction tuning, reward models, PPO for LLMs, KL penalties, rejection sampling, direct alignment, reward hacking, and LoRA and QLoRA. It covers, for example, the InstructGPT and Tülu 3 recipes, SFT and chat templates, where instruction data comes from, preference data and its biases, the Bradley–Terry model and reward-model training, process and generative reward models, Constitutional AI, PPO with a value model, RLOO and GRPO, verifiable rewards, the KL penalty and its closed-form optimal policy, KL estimators, the alignment tax, rejection sampling and best-of-n, DPO’s derivation and failure modes, IPO’s bounded target, KTO’s binary feedback, over-optimization and Goodhart’s law, length bias and sycophancy, LoRA’s low-rank update and QLoRA’s 4-bit fine-tuning.
- **54 interview questions**, two per lesson, with the points a strong answer covers and a likely follow-up with its answer, in each lesson and in the track’s own **Interview prep** page.
- A library of **84 mapped units**: 46 sections of Nathan Lambert’s _Reinforcement Learning from Human Feedback_ (the core text, free online), linked by section anchor; 19 sections of InstructGPT, Constitutional AI, DPO, LoRA, QLoRA and Tülu 3, linked to their PDF pages; and 19 further papers, from Bradley and Terry to reward-model over-optimization. Four free courses, guides and libraries are listed for going further.
- Worked numbers in the lessons, such as Bradley–Terry probabilities, RLOO and GRPO advantages, best-of-n KL, DPO and IPO losses and LoRA parameter counts, are recomputed in the unit tests.

### Reinforcement learning track

- A theory and interview-preparation track focused on understanding rather than implementation: **30 lessons and 90 questions** in eight modules — MDPs, Bellman equations, policy gradients, baselines and variance, actor-critic, TRPO and PPO, on- and off-policy learning, and exploration. It covers, for example, returns and discounting, the Bellman expectation and optimality equations, policy and value iteration, Monte Carlo versus TD, semi-gradient value approximation, the policy gradient theorem and REINFORCE with reward-to-go, why baselines add no bias, n-step and λ-returns, GAE and the separate roles of γ and λ, one-step and advantage actor-critic, Gaussian policies, trust regions and the natural gradient, TRPO, PPO’s clipped objective and its implementation details, importance sampling, SARSA versus Q-learning, the deadly triad, DDPG, TD3 and SAC, bandits and UCB, entropy bonuses and intrinsic motivation.
- **60 interview questions**, two per lesson, with the points a strong answer covers and a likely follow-up with its answer, in each lesson and in the track’s own **Interview prep** page.
- A library of **97 mapped units**: 46 sections of Sutton and Barto’s _Reinforcement Learning: An Introduction_ from chapters 1–6 and 9–13 (the core text, a free PDF), each linking to its PDF page and labelled with the printed page; 22 sections of OpenAI’s _Spinning Up_, linked by anchor; 11 sections of the PPO and GAE papers, linked to their PDF pages; and 18 further papers and notes. Four free courses and guides are listed for going further.
- Worked numbers in the lessons, such as the GAE recursion, UCB scores, PPO clipping and importance-sampling ratios, are recomputed in the unit tests, and a test keeps the correct option from standing out by length.

### Large language models track

- A theory and interview-preparation track on how LLMs work, focused on understanding rather than implementation: **31 lessons and 93 questions** in seven modules — attention, positional encodings, tokenization, the pre-training objective, sampling, the KV cache and log-probs. It covers, for example, why the scores are divided by √d_k, the causal mask and why it makes the KV cache valid, multi-head and induction heads, SwiGLU and pre-norm blocks, FlashAttention, why RoPE gives relative position and how context windows are extended, byte-level BPE and tokenizer failure modes, weight tying and chat templates, teacher forcing, cross-entropy and perplexity, Chinchilla versus Llama 3’s over-training, SFT, RLHF and DPO, temperature, top-k, top-p and min-p, constrained decoding, prefill versus decode, KV-cache sizing and grouped-query attention, paged memory and speculative decoding, and log-prob scoring and calibration.
- **62 interview questions**, two per lesson, with the points a strong answer covers and a likely follow-up with its answer, in each lesson and in the track’s own **Interview prep** page. Ratings are stored with the deep learning ratings but counted separately.
- A library of **98 mapped units**: 36 units of Raschka’s _Build a Large Language Model (From Scratch)_ (the main text): 24 sections from chapters 2 to 5, chapters 1 and 7, and 10 of the repository’s bonus notebooks, such as the KV cache, grouped-query attention and the move from GPT to Llama with RoPE; 11 chapters and sections of Alammar and Grootendorst’s _Hands-On Large Language Models_; 15 sections of _Attention Is All You Need_, the Chinchilla paper and the Llama 3 report, each linking to its page in the arXiv PDF; and 36 further papers. Five free visual guides and videos are listed for going further.
- Worked numbers in the lessons, such as softmax probabilities at different temperatures and KV-cache bytes per token for Llama 3, are recomputed in the unit tests.

### Deep learning track

- A theory and interview-preparation track focused on understanding, not implementation: **30 lessons and 90 questions** in seven modules — networks and training, backpropagation, initialization, normalization, regularization, generalization, and scaling laws. It covers, for example, why zero initialization fails and where He initialization’s factor of two comes from, batch norm’s train/inference difference and the evidence against internal covariate shift, pre-norm versus post-norm transformers, decoupled weight decay, implicit regularization, double descent, the random-labels experiment, flat minima, lottery tickets and grokking, Kaplan versus Chinchilla, data-constrained and inference-aware scaling, and the debate about emergent abilities.
- **60 interview questions**, two per lesson, each with the points a strong answer covers and a likely follow-up with its answer. They appear in every lesson and in **Interview prep**, which works through them one at a time, filters by module and puts the questions you have not yet rated ready first. Ratings are self-reported, saved with progress and backups, and never count as mastery.
- The graded questions, explanations, review queue and mastery rules are the same as the other theory tracks.
- A library of **67 mapped units**: 32 sections of Prince’s _Understanding Deep Learning_ (the main text, a free PDF) listed with their printed page numbers, 5 chapters of Bishop and Bishop’s _Deep Learning: Foundations and Concepts_ (a paid book, linked by DOI with page ranges), 4 chapters of Goodfellow, Bengio and Courville’s _Deep Learning_ (labelled reference only), and 26 papers. The scaling-laws module rests on the papers, since none of the books covers the subject in depth.

### Math for machine learning track

- **45 NumPy exercises across 15 concepts** in five levels: linear algebra (projections, Gram–Schmidt, rank and solvability, least squares, ridge regression, power iteration, PCA, low-rank approximation), matrix calculus (finite-difference gradients, quadratic forms, Jacobians, the gradients of a linear layer, logistic regression, backpropagation through a two-layer network), probability (Bayes with base rates, joint and conditional tables, a grid posterior for MacKay’s bent coin, moments, covariance, Gaussian log-densities with Cholesky, conditioning), information theory (entropy, conditional entropy, mutual information, KL divergence, cross-entropy, KL between Gaussians, log-sum-exp, cross-entropy loss from logits) and optimization (gradient descent, stable learning rates from eigenvalues, momentum, minibatches, SGD, global-norm clipping, Adam and AdamW).
- Answers run as **real NumPy 2.4.6 on Python 3.14 in the browser** and are graded by pytest, through the same runner as the Python track. Gradient exercises are checked against central finite differences, numerical ones against cases that break naive formulas: overflowing softmax, `log(0)` in a confident wrong prediction, underflowing determinants in 400 dimensions, `E[X²] − E[X]²` cancellation, and products of thousands of probabilities.
- **Three test-writing exercises** — gradient-check a tanh layer, test a softmax, test an Adam implementation — must catch four planted bugs each, such as a shared batch maximum that only fails when rows differ, or a missing square root that hides behind gradients of exactly 1.
- Every concept has a short lesson with a mental model, two tips, a common mistake, two understanding checks and a reference into the books, the papers or the NumPy docs. Scheduling, mastery, review and guided practice follow the Python track’s rules.
- A **math theory track with 40 lessons and 120 questions** in eight modules: linear algebra, analytic geometry, matrix decompositions, vector calculus, probability, information theory, optimization, and models meeting data.
- A source library mapping **73 units**: every section of Part I and every chapter of Part II of _Mathematics for Machine Learning_ (48 units), 17 chapters and sections of MacKay’s _Information Theory, Inference, and Learning Algorithms_ chosen for entropy, cross-entropy and KL intuition, the Adam, AdamW and Ruder optimizer papers, two matrix calculus guides and three NumPy reference pages. PDF links open at the exact page. Four free books are listed for going further.
- NumPy (about 3 MB) downloads the first time math practice starts, so Python-only learners never fetch it; the service worker then keeps it with the Python runtime, so math practice also works offline.

### Python and backend track

- **48 exercises across 16 concepts** in four levels: Python basics (functions, collections, exceptions, classes), data and HTTP (JSON, raw HTTP messages, Pydantic models and validators), building APIs (FastAPI routes, bodies and response models, error handling, dependencies), and testing and delivery (pytest, fixtures and parametrize, API tests, Dockerfiles).
- Exercises run in **real Python 3.14 in the browser** through Pyodide 314.0.8, with FastAPI, Pydantic 2 and pytest. Each answer is graded by a real pytest run: visible example tests, plus extra checks for edge cases when you press **Check answer**. Failures show pytest's assertion details and anything your code printed.
- **Test-writing exercises** are graded the way good tests are judged: your tests must pass on the real code and fail on each of three or four hidden versions with planted bugs. Some exercises also require a specific tool, such as `pytest.raises`, a fixture, `monkeypatch` or `dependency_overrides`.
- Dockerfile and `.dockerignore` exercises are checked against Docker's rules (layer order, `0.0.0.0` binding, exec-form `CMD`, non-root user, no baked-in secrets, `.dockerignore` matching with `**/`), because a browser cannot build images.
- Every concept has a short lesson with a mental model, two tips, a common mistake, two understanding checks and an official reference. Hints, opened lessons, revealed solutions and retries after a failed check count as guided practice. Missed or guided concepts stay due until each missed exercise is later solved independently.
- A **backend theory track with 41 lessons and 123 questions** in eight modules: Python foundations, Python for backends, HTTP and JSON, APIs with FastAPI, testing, backend architecture, Git, and Docker and delivery. It reuses the database theory format, review rules and explanations.
- A source library mapping **117 units**: all 19 chapters of _Think Python, 3rd Edition_, all twelve factors of _The Twelve-Factor App_, Part I, Chapter 13 and Appendices B, C and E of _Architecture Patterns with Python_, eleven chapters and sections of _Pro Git, 2nd Edition_, and pages of the official FastAPI, Pydantic, pytest, Python and Docker documentation, MDN and RFCs 9110, 8259 and 9457. Three optional paid books are listed for going deeper.
- A **seven-milestone build project** for your own machine: a Tasks API built with uv, FastAPI, Pydantic, pytest, SQLite, Git branches, Docker and a GitHub Actions workflow. Every command and file was run end to end, and the unit tests run the guide's own code. Checklist ticks are saved with progress and backups but are self-reported and grant no mastery.
- A track switcher in the sidebar changes the learning path, theory and practice items on desktop and in the phone's bottom navigation. Overview and progress cover all nine tracks, which share the daily goal, streak, history and backup file.
- Python downloads once (about 11 MB) the first time you practise it, without being precached for other visitors. The service worker then keeps the pinned runtime, so Python practice also works offline. Runaway code is stopped after 12 seconds and Python restarts.

### Database track

- A **database theory track with 40 lessons and 120 questions** across design, modelling, normalization, SQL reasoning, database internals, transactions, and operations.
- A source library mapping **all 16 chapters and three appendices** of BCcampus's _Database Design, 2nd Edition_ and **all eight major sections** of _Architecture of a Database System_ to lessons. Read the source alongside the app for the complete treatment and further exercises.
- Each theory lesson offers a simpler explanation, an original worked example, a three-step breakdown, a common mistake, and a self-explanation prompt. Wrong answers automatically open the simpler explanation; learners can request the other explanations or retry.
- Focused three-question theory practice and mixed five-question review. Missed and guided concepts stay due until the previously missed/guided questions have a later independent answer. Correctly answering a different question does not hide an unresolved gap. Independent answers grow review intervals up to 30 days; incorrect reviews remove that question's mastery evidence.
- Theory reading alone grants no mastery. Opening help before answering and retrying a revealed answer count as guided practice. Three distinct independently answered questions establish lesson mastery for this question bank.
- SQL and theory share the daily goal, streak, activity history, validated export/import, and offline bundle. Existing SQL-only version 1 progress remains compatible; theory uses stable `db-` identities and does not enter the SQL practice queue.
- An adaptive five-question session, or focused practice on a chosen concept.
- **48 questions across 16 concepts**: SELECT, filtering, NULLs, aggregates, inner/self/outer joins, correlated subqueries, CTEs, ranking, window frames, set operations, recursion, indexes, transactions, schema modeling, and combined interview patterns.
- A real SQLite database powered by sql.js/WebAssembly, with sample data and schema exploration.
- SQL grading by result values, with additional fixture rows to catch hardcoded output, missing joins, NULL mistakes, and tie handling. Equivalent queries and different aliases are accepted. Column order matters; row order matters only when specified.
- SQL execution in a disposable Web Worker with a five-second deadline, 500-row result cap, and a read-only database. Practice starts from a fresh fixture each time.
- **16 short lessons and 32 understanding checks**, available from the learning path and practice help. Each lesson includes a mental model, a SQL example, practical tips, a common mistake, and an official reference.
- Understanding checks explain both correct and incorrect answers and allow retries. They are learning aids, do not affect mastery or daily goals, and reset when the lesson is closed. Opening help during an unsolved exercise still makes that exercise guided practice.
- Concept explanations, hints, worked solutions, and follow-up practice when an answer shows a gap.
- Independent answers contribute to mastery. Hints, notes opened before solving, revealed solutions, and retries after incorrect checks count as guided practice.
- All three distinct questions must be solved independently for a concept to be mastered. An incorrect review removes that question's mastery evidence.
- Weak concepts are prioritized; independently answered concepts return on a growing review interval (up to 30 days).
- Local progress, daily goals, local-calendar streaks, history, and validated JSON export/import.
- Responsive desktop and phone navigation, keyboard support, reduced-motion support, and focus-contained dialogs.
- A PWA manifest, home screen icons, and service worker caching. Previously loaded assets and SQL tools can work offline after an online visit.

## Scope of this version

The evals and data and LLM systems tracks have no coding exercises. _AI Engineering_ is a paid book whose text was not read for these tracks: O’Reilly’s page could not be checked automatically, so its units use the printed page numbers in the author’s public table of contents, and lessons credit the book only with what the author’s public chapter summaries say. The seven systems papers and six evals papers were read in the passages the lessons rely on, and links open the exact PDF page; the remaining papers were read as abstracts, and lessons stay within what those state, apart from the two backtest-overfitting papers, which link to their DOI pages and are described from general knowledge. The _Ultra-Scale Playbook_ is one page without section anchors, so its units name the section to look for. Numbers introduced as illustrations are not from the sources. vLLM defaults change between releases.

The RLHF and post-training track has no coding exercises. Lambert’s book is free to read at rlhfbook.com under CC BY-NC-SA 4.0 and on arXiv, with a Manning print edition; units link to section anchors of the web edition and are labelled by chapter and section title, without chapter numbers, because the print edition’s numbering was not checked. The book mentions LoRA and quantized fine-tuning only in passing, so those lessons rest on the papers themselves. Statements that credit the book were checked against the chapter text. The six key papers link to exact PDF pages.

The reinforcement learning track also has no coding exercises; Spinning Up is linked as the bridge to policy-gradient code. Sutton and Barto’s book is free from the authors under CC BY-NC-ND 2.0, but their site serves it over plain HTTP because its HTTPS certificate does not validate, so its links use the official `http://` address. Its section titles and page numbers come from the PDF’s own outline; links open the PDF page and labels give the printed page, which is the PDF page minus 22.

The LLM track also has no coding exercises: it explains the concepts and how to talk about them, and links Raschka’s free notebooks for anyone who wants to implement them. Both of its books are paid, but their authors publish all the code free on GitHub under Apache 2.0, so mapped units open the chapter’s official notebook. Raschka is mapped by the section numbers and titles in the book’s chapter notebooks, which follow the book. O’Reilly’s pages could not be checked automatically, so _Hands-On Large Language Models_ is mapped by the chapter titles in the authors’ repository, with sections named only where the chapter notebook shows them; neither book is given page numbers. The three key papers link to the exact page in their arXiv PDFs. Specific figures in the lessons, such as Llama 3’s architecture, data mix and training stages, come from those papers.

The deep learning track has no coding exercises by design; it teaches concepts and how to explain them. Interview answers are not graded, because the app has no free-text assessment: the model points and follow-ups are for comparison, and the self-ratings are your own record. _Understanding Deep Learning_ is free under CC BY-NC-ND, but its PDF downloads rather than opening in the browser, so units link to the book's site and name the printed page, which matches the PDF's page labels. Bishop and Bishop is a paid Springer book; its chapters are mapped by title and page range from Springer's DOI metadata, without section-level claims. Goodfellow's book is free online and labelled reference only because it predates transformers and scaling laws.

The math track is a study guide with practice, like the other theory tracks: lessons and questions are original, and the books are linked, not reproduced. _Mathematics for Machine Learning_ is free to view and download for personal use only, and MacKay's book is free to view on screen; neither permits redistribution, so the app only links to them. MML does not cover Adam, so the optimizer lessons use the original papers. Exercises use the NumPy release packaged with Pyodide. One difference from a desktop install: in the browser build, `np.linalg.cholesky` returns NaN for a matrix that is not positive definite instead of raising `LinAlgError`, because WebAssembly has no floating-point error flags; the lesson tips say so and no exercise depends on the error.

Python practice uses Pyodide's packaged versions (FastAPI 0.136, Starlette 1.0, Pydantic 2.12, pytest 9), which can trail the newest PyPI releases; the build project uses current releases on your machine. Browsers give Python no threads, so the runner replaces AnyIO's thread portal and thread pool with a small in-memory event loop. This lets FastAPI's `TestClient`, sync routes and exception handlers run unchanged for in-memory requests; everything else is the real library. The Python runtime is loaded from the pinned jsDelivr release, so the first start needs a connection. Git and Docker cannot run in a browser: they are taught through theory, rule-checked Docker exercises, and the build project.

Adaptation is **rule-based**, with a curated question bank and explanations. There is no LLM integration, open-ended chat, or generated assessment of free-text answers. Self-explanation prompts are for reflection, not automatically graded responses. Explanations respond to a detected gap at the concept level; the app does not claim to diagnose the learner's exact thought process.

The theory track is an original **study guide**, with introductions and questions for every mapped chapter or major section. It does not reproduce every paragraph, proof, subtopic detail, or exercise from the books. Book coverage is visible under **Database theory → Books & coverage**. The sources are authoritative educational resources, not a formal industry certification standard. The architecture monograph dates to 2007, so product-specific behavior should be checked against current engine documentation; the app links to official PostgreSQL references for isolation, logging, and replication.

Coding exercises run in **SQLite**. PostgreSQL-specific concurrency behavior is explicitly labeled in theory questions. SQL dialect differences should be considered when using this material for a particular interview.

Progress belongs to this browser and origin. There is no account, server, or automatic synchronization; use backups to move between devices. Clearing browser storage removes local progress. Changing the hosted URL also changes the browser storage origin. The development server does not register the offline service worker.

Mastery is a practice signal for this question bank, not a certification or a guarantee of interview readiness. This first track is a working starting curriculum, not an exhaustive SQL course.

## Project structure

```text
src/
  components/       Overview, paths, SQL and code practice, theory tracks, build project, progress
  data/
    curriculum.ts   SQL concepts, question bank, reference answers
    lessons.ts      SQL mini lessons, tips, common mistakes, understanding checks
    theory*.ts      Database theory lessons, books, coverage map; theory-tracks.ts configures both tracks
    python-*.ts     Python concepts, exercises with tests or planted bugs, mini lessons, test helpers
    backend-theory*.ts Backend theory lessons, books and guides, coverage map
    math-*.ts       Math concepts, NumPy exercises, mini lessons, finite-difference helpers
    math-theory*.ts Math theory lessons, books, papers and guides, page-level coverage map
    code-tracks.ts  The Python and math practice tracks: topics, exercises, lessons and wording
    dl-theory*.ts   Deep learning lessons with interview questions, books, papers and coverage map
    llm-theory*.ts  LLM lessons with interview questions, books, key papers and coverage map
    rl-theory*.ts   Reinforcement learning lessons with interview questions, book, guide, papers and coverage map
    rlhf-theory*.ts RLHF and post-training lessons with interview questions, book, key papers and coverage map
    evals-theory*.ts Evals and data lessons with interview questions, book, key papers and coverage map
    systems-theory*.ts LLM systems lessons with interview questions, playbook, key papers and coverage map
    interview-tracks.ts The theory-and-interview tracks shown in the sidebar, overview and progress
    build-project.ts Build project milestones and the verified project files
    database.ts     Schema and visible/additional grading fixtures
  lib/
    progress.ts     Adaptive scheduling, mastery, local progress, backup validation
    theory-progress.ts Theory question selection, mastery and review queue for either track
    python-progress.ts Exercise selection, mastery and review queue for either code track
    python/harness.py The in-browser pytest runner and thread-free AnyIO shim
    python.worker.ts Pyodide in an isolated worker; python-runner.ts handles lifecycle, extra packages and timeout
    sql-engine.ts   Real SQL execution and result comparison
    sql.worker.ts   WebAssembly engine in an isolated worker
    runner.ts       SQL worker lifecycle and timeout
    types.ts        Learning domain types
public/             PWA manifest and icons
scripts/            Icon renderer and build-injected service worker template
tests/              Core logic, real Python grading, and browser interaction tests
```

React + TypeScript + Vite. The production output is static and can be served from any HTTPS static host.

## Deploy to Vercel

The app runs independently of ChatGPT Sites. No API keys, server, or environment variables are required. The tracked `vercel.json` selects Vite, installs with `npm ci`, builds with `npm run build`, and serves `dist/`. It also makes the service worker revalidate so browsers can pick up app updates. Navigation uses URL hashes, so no SPA path rewrite is needed.

From this checkout, deploy with the Vercel CLI:

```sh
npx vercel login
npx vercel --prod
```

Choose the Vercel account/team, create or select the project, and use this directory as the project root. `.vercel/` stores the local project link and is ignored by Git. `.vercelignore` excludes the previous Sites metadata and local development artifacts from uploads.

For automatic deployments, push the app to GitHub and import `DarkoIOSG/Upskilling` at [Vercel New Project](https://vercel.com/new). Keep the root directory at the repository root; the checked-in configuration supplies the build settings. Vercel's [Vite deployment documentation](https://vercel.com/docs/frameworks/frontend/vite) describes the supported framework setup.

Before moving from the old URL, open **Settings → Export backup** in the old app. At the new Vercel URL, use **Settings → Import backup** to restore your progress. Progress is stored per browser and origin and does not transfer automatically. Use the stable production URL for daily learning and PWA installation.

The previous private Sites deployment identity remains in `.openai/hosting.json`; Vercel does not use it. Deploying to Vercel does not remove the old deployment or transfer its access restrictions.

## Extending the learning system

Add a concept and three independent exercises in `src/data/curriculum.ts`, plus its mini lesson in `src/data/lessons.ts`; the path, mastery map, and adaptive scheduler discover them automatically. Each mini lesson needs two tips, a common mistake, two understanding checks with explanations, and an official reference. Keep all question IDs stable because progress references them. A new technical field should have its own curriculum and execution/grading adapter.

For a future AI tutor, add a server-side API rather than placing provider credentials in the client. Keep executable SQL verification as the correctness authority; use the tutor to explain mistakes, generate validated variants, and ask diagnostic follow-up questions. Accounts and durable server-side progress are the next step for automatic mobile/web synchronization. Further SQL coverage can add query-plan labs, engine-specific exercises, gaps and islands, temporal analysis, and mock interview sessions with verbal reasoning.

Python exercises live in `src/data/python-basics.ts`, `python-apis.ts` and `python-testing.ts`. A code exercise needs a starter, a reference solution, visible tests and extra tests; a test-writing exercise needs the implementation, a reference test file and planted bugs written as small `mutate()` replacements. `npm test` runs every reference answer and starter through Pyodide, so a new exercise is only accepted when its solution passes, its starter fails and every planted bug is caught. Keep `py-` ids stable. Backend theory lessons use `lessonFactory('be', true)`, which rotates each question's options by a stable, id-based amount so the correct answer's position varies; write options in whatever order reads naturally. To move to a newer Pyodide release, change `PYODIDE_VERSION` in `src/lib/python-request.ts`; the service worker cache follows it.

Math exercises live in `src/data/math-linear.ts`, `math-probability.ts` and `math-optimization.ts` and use the same exercise format as Python; every math exercise loads NumPy through `MATH_PACKAGES`, and hidden tests can import `numerical_gradient` and `numerical_jacobian` from the read-only `numeric.py` in `math-support.ts`. `npm test` grades every math solution and starter in Pyodide with NumPy, and also checks a list of realistic wrong answers. Math theory lessons use `lessonFactory('mt', true)` and cite units from `src/data/math-theory-sources.ts`; PDF page numbers there were read from each PDF's outline or table of contents, and tests check that every unit is used and pages increase in reading order. Keep `math-` and `mt-` ids stable. If Pyodide moves to a new NumPy release, update `NUMPY_VERSION`; a test compares it with `pyodide-lock.json`.

Deep learning lessons live in `src/data/dl-theory-foundations.ts`, `dl-theory-regularization.ts` and `dl-theory-generalization.ts` and use `lessonFactory('dl', true)`, whose optional last argument adds interview questions as `[question, points, follow-up, follow-up answer]`. Interview ids (`dl-<lesson>-iq1`) are stored in backups, so keep them stable. Any theory track gains interview prep by adding interview questions to its lessons and passing `onInterview` to `TheoryTrack`.

LLM lessons live in `src/data/llm-theory-architecture.ts`, `llm-theory-training.ts` and `llm-theory-inference.ts` and use `lessonFactory('llm', true)`; their sources are in `llm-theory-sources.ts`. Keep `llm-` ids stable. Reinforcement learning lessons live in `src/data/rl-theory-foundations.ts`, `rl-theory-policy.ts` and `rl-theory-offpolicy.ts`, use `lessonFactory('rl', true)` and cite units from `rl-theory-sources.ts`; keep `rl-` ids stable. RLHF lessons live in `src/data/rlhf-theory-foundations.ts`, `rlhf-theory-optimization.ts` and `rlhf-theory-direct.ts`, use `lessonFactory('rlhf', true)` and cite units from `rlhf-theory-sources.ts`; keep `rlhf-` ids stable (they do not start with `rl-`). Reading labels should not repeat the source’s short name, because lessons show them as `short · label`. Write wrong options as plausible misconceptions of similar length to the correct one, so that the longest option is not a giveaway; the option rotation hides the position, not the length.

Evals lessons live in `src/data/evals-theory-design.ts`, `evals-theory-statistics.ts` and `evals-theory-data.ts` (`lessonFactory('evals', true)`), and systems lessons in `systems-theory-training.ts` and `systems-theory-serving.ts` (`lessonFactory('systems', true)`); keep `evals-` and `systems-` ids stable. To add another theory-and-interview track, define its config in `theory-tracks.ts`, add its id to `TheoryTrackConfig`, add one entry to `interview-tracks.ts` (which supplies its sidebar switch, three pages, overview card and progress card), and add its `-badge` and `-icon` colours in `styles.css`.

Database theory lessons are defined in `src/data/theory-design.ts` and `src/data/theory-systems.ts`, with their source units in `src/data/theory-sources.ts`. Keep the lesson and question ids stable because saved progress refers to them. Each lesson needs three distinct checks and separate simple, worked-example, and step-by-step explanations. Unit tests enforce chapter mapping and verify remediation, review intervals, and backup compatibility; desktop/mobile browser tests exercise every lesson, guided retries, shared backups, and offline theory practice.

## References

Evals and data track:

- [AI Engineering](https://huyenchip.com/books/) — Chip Huyen, O’Reilly, 2025 (paid). Public [table of contents](https://github.com/chiphuyen/aie-book/blob/main/ToC.md) and [chapter summaries](https://github.com/chiphuyen/aie-book/blob/main/chapter-summaries.md).
- Key papers: [MT-Bench](https://arxiv.org/abs/2306.05685), [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640), [The Leaderboard Illusion](https://arxiv.org/abs/2504.20879), [GSM1k](https://arxiv.org/abs/2405.00332), [Deduplicating Training Data](https://arxiv.org/abs/2107.06499), [FineWeb](https://arxiv.org/abs/2406.17557). Further papers are listed in the track’s library.

LLM systems track:

- [The Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook) — Hugging Face, 2025. Free online.
- Key papers: [ZeRO](https://arxiv.org/abs/1910.02054), [PyTorch FSDP](https://arxiv.org/abs/2304.11277), [Mixed Precision Training](https://arxiv.org/abs/1710.03740), [Megatron-LM scaling](https://arxiv.org/abs/2104.04473), [PagedAttention (vLLM)](https://arxiv.org/abs/2309.06180), [Sarathi-Serve](https://arxiv.org/abs/2403.02310), [DistServe](https://arxiv.org/abs/2401.09670). [vLLM documentation](https://docs.vllm.ai/en/latest/).

RLHF and post-training track:

- [Reinforcement Learning from Human Feedback](https://rlhfbook.com/) — Nathan Lambert, 2026. Free online under CC BY-NC-SA 4.0 and on [arXiv](https://arxiv.org/abs/2504.12501); [Manning print edition](https://www.manning.com/books/reinforcement-learning-from-human-feedback).
- Key papers: [InstructGPT](https://arxiv.org/abs/2203.02155), [Constitutional AI](https://arxiv.org/abs/2212.08073), [DPO](https://arxiv.org/abs/2305.18290), [LoRA](https://arxiv.org/abs/2106.09685), [QLoRA](https://arxiv.org/abs/2305.14314), [Tülu 3](https://arxiv.org/abs/2411.15124).
- Further papers on preference learning and instruction tuning ([Bradley–Terry](https://doi.org/10.2307/2334029), [Christiano et al.](https://arxiv.org/abs/1706.03741), [Ziegler et al.](https://arxiv.org/abs/1909.08593), [learning to summarize](https://arxiv.org/abs/2009.01325), [helpful and harmless assistant](https://arxiv.org/abs/2204.05862), [Llama 2](https://arxiv.org/abs/2307.09288), [FLAN](https://arxiv.org/abs/2109.01652), [Self-Instruct](https://arxiv.org/abs/2212.10560), [LIMA](https://arxiv.org/abs/2305.11206)); RL and direct alignment ([RLOO](https://arxiv.org/abs/2402.14740), [GRPO](https://arxiv.org/abs/2402.03300), [IPO](https://arxiv.org/abs/2310.12036), [KTO](https://arxiv.org/abs/2402.01306), [process reward models](https://arxiv.org/abs/2305.20050)); and reward hacking ([over-optimization](https://arxiv.org/abs/2210.10760), [length](https://arxiv.org/abs/2310.03716), [sycophancy](https://arxiv.org/abs/2310.13548), [reward hacking](https://arxiv.org/abs/2209.13085), [RewardBench](https://arxiv.org/abs/2403.13787)).
- Free extras: [RLHF book course and code](https://rlhfbook.com/course), [Illustrating RLHF](https://huggingface.co/blog/rlhf), [TRL](https://huggingface.co/docs/trl/index), [PEFT](https://huggingface.co/docs/peft/index).

Reinforcement learning track:

- [Reinforcement Learning: An Introduction, 2nd edition](http://incompleteideas.net/book/the-book-2nd.html) — Richard S. Sutton and Andrew G. Barto, MIT Press, 2018. [Free PDF](http://incompleteideas.net/book/RLbook2020.pdf) under CC BY-NC-ND 2.0.
- [Spinning Up in Deep RL](https://spinningup.openai.com/en/latest/) — Joshua Achiam, OpenAI, 2018. [Code](https://github.com/openai/spinningup) under MIT.
- Key papers: [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347) (Schulman et al., 2017), [High-Dimensional Continuous Control Using Generalized Advantage Estimation](https://arxiv.org/abs/1506.02438) (Schulman et al., 2015).
- Further papers on policy gradients and PPO ([REINFORCE](https://doi.org/10.1007/BF00992696), [policy gradient theorem](https://proceedings.neurips.cc/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html), [natural policy gradient](https://proceedings.neurips.cc/paper/2001/hash/4b86abe48d358ecf194c56c69108433e-Abstract.html), [TRPO](https://arxiv.org/abs/1502.05477), [A3C](https://arxiv.org/abs/1602.01783), [Implementation Matters](https://arxiv.org/abs/2005.12729), [What Matters in On-Policy RL](https://arxiv.org/abs/2006.05990), [The 37 Implementation Details of PPO](https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/), [InstructGPT](https://arxiv.org/abs/2203.02155), [DeepSeekMath/GRPO](https://arxiv.org/abs/2402.03300)); value-based and off-policy actor-critic methods ([DQN](https://arxiv.org/abs/1312.5602), [Double DQN](https://arxiv.org/abs/1509.06461), [DDPG](https://arxiv.org/abs/1509.02971), [TD3](https://arxiv.org/abs/1802.09477), [SAC](https://arxiv.org/abs/1801.01290)); and exploration ([pseudo-counts](https://arxiv.org/abs/1606.01868), [curiosity](https://arxiv.org/abs/1705.05363), [RND](https://arxiv.org/abs/1810.12894)).
- Free extras: [David Silver’s RL lectures](https://www.davidsilver.uk/teaching/), [CS 285 Deep RL](https://rail.eecs.berkeley.edu/deeprlcourse/), [Hugging Face Deep RL Course](https://huggingface.co/learn/deep-rl-course/unit0/introduction), [Lilian Weng’s Policy Gradient Algorithms](https://lilianweng.github.io/posts/2018-04-08-policy-gradient/).

Large language models track:

- [Build a Large Language Model (From Scratch)](https://www.manning.com/books/build-a-large-language-model-from-scratch) — Sebastian Raschka, Manning, 2024. Paid; [free code and bonus notebooks](https://github.com/rasbt/LLMs-from-scratch) under Apache 2.0.
- [Hands-On Large Language Models](https://www.llm-book.com/) — Jay Alammar and Maarten Grootendorst, O’Reilly, 2024. Paid; [free code](https://github.com/HandsOnLLM/Hands-On-Large-Language-Models) under Apache 2.0.
- Key papers: [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (Vaswani et al.), [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556) (Hoffmann et al., Chinchilla), [The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783) (Llama Team, Meta).
- Further papers on attention ([Bahdanau et al.](https://arxiv.org/abs/1409.0473), [FlashAttention](https://arxiv.org/abs/2205.14135), [GLU variants](https://arxiv.org/abs/2002.05202), [induction heads](https://arxiv.org/abs/2209.11895), [Michel et al.](https://arxiv.org/abs/1905.10650), [Longformer](https://arxiv.org/abs/2004.05150), [Kaplan et al.](https://arxiv.org/abs/2001.08361)); positions and context ([RoFormer](https://arxiv.org/abs/2104.09864), [ALiBi](https://arxiv.org/abs/2108.12409), [position interpolation](https://arxiv.org/abs/2306.15595), [YaRN](https://arxiv.org/abs/2309.00071), [Lost in the Middle](https://arxiv.org/abs/2307.03172)); tokenization and training ([BPE](https://arxiv.org/abs/1508.07909), [GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), [SentencePiece](https://arxiv.org/abs/1808.06226), [Petrov et al.](https://arxiv.org/abs/2305.15425), [Fishing for Magikarp](https://arxiv.org/abs/2405.05417), [weight tying](https://arxiv.org/abs/1608.05859), [BERT](https://arxiv.org/abs/1810.04805), [GPT-3](https://arxiv.org/abs/2005.14165), [InstructGPT](https://arxiv.org/abs/2203.02155), [DPO](https://arxiv.org/abs/2305.18290)); decoding and serving ([nucleus sampling](https://arxiv.org/abs/1904.09751), [top-k](https://arxiv.org/abs/1805.04833), [min-p](https://arxiv.org/abs/2407.01082), [guided generation](https://arxiv.org/abs/2307.09702), [multi-query attention](https://arxiv.org/abs/1911.02150), [GQA](https://arxiv.org/abs/2305.13245), [PagedAttention](https://arxiv.org/abs/2309.06180), [Pope et al.](https://arxiv.org/abs/2211.05102), [speculative decoding](https://arxiv.org/abs/2211.17192)); and log-probs and calibration ([Guo et al.](https://arxiv.org/abs/1706.04599), [Kadavath et al.](https://arxiv.org/abs/2207.05221), [GPT-4 technical report](https://arxiv.org/abs/2303.08774), [semantic uncertainty](https://arxiv.org/abs/2302.09664), [surface form competition](https://arxiv.org/abs/2104.08315)).
- Free extras: [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/), [The Illustrated GPT-2](https://jalammar.github.io/illustrated-gpt2/), [The Annotated Transformer](https://nlp.seas.harvard.edu/annotated-transformer/), and Andrej Karpathy’s videos [Let’s build GPT](https://www.youtube.com/watch?v=kCc8FmEb1nY) and [Let’s build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE).

Deep learning track:

- [Understanding Deep Learning](https://udlbook.github.io/udlbook/) — Simon J. D. Prince, MIT Press, 2023. [Free PDF](https://github.com/udlbook/udlbook/releases/download/v5.0.3/UnderstandingDeepLearning_02_09_26_C.pdf) under CC BY-NC-ND.
- [Deep Learning: Foundations and Concepts](https://www.bishopbook.com/) — Christopher M. Bishop and Hugh Bishop, Springer, 2024. Paid; [Springer edition](https://doi.org/10.1007/978-3-031-45468-4).
- [Deep Learning](https://www.deeplearningbook.org/) — Ian Goodfellow, Yoshua Bengio and Aaron Courville, MIT Press, 2016. Free online; reference only.
- Papers on initialization, residual networks, gradients and autodiff ([Glorot and Bengio](https://proceedings.mlr.press/v9/glorot10a.html), [He et al.](https://arxiv.org/abs/1502.01852), [ResNet](https://arxiv.org/abs/1512.03385), [Pascanu et al.](https://arxiv.org/abs/1211.5063), [Chen et al.](https://arxiv.org/abs/1604.06174), [Baydin et al.](https://arxiv.org/abs/1502.05767)); normalization ([batch norm](https://arxiv.org/abs/1502.03167), [layer norm](https://arxiv.org/abs/1607.06450), [Santurkar et al.](https://arxiv.org/abs/1805.11604), [Xiong et al.](https://arxiv.org/abs/2002.04745), [RMSNorm](https://arxiv.org/abs/1910.07467)); regularization and generalization ([dropout](https://jmlr.org/papers/v15/srivastava14a.html), [AdamW](https://arxiv.org/abs/1711.05101), [Zhang et al.](https://arxiv.org/abs/1611.03530), [Belkin et al.](https://arxiv.org/abs/1812.11118), [Nakkiran et al.](https://arxiv.org/abs/1912.02292), [Keskar et al.](https://arxiv.org/abs/1609.04836), [lottery tickets](https://arxiv.org/abs/1803.03635), [grokking](https://arxiv.org/abs/2201.02177)); and scaling laws ([Hestness et al.](https://arxiv.org/abs/1712.00409), [Kaplan et al.](https://arxiv.org/abs/2001.08361), [Chinchilla](https://arxiv.org/abs/2203.15556), [Muennighoff et al.](https://arxiv.org/abs/2305.16264), [Sardana et al.](https://arxiv.org/abs/2401.00448), [Wei et al.](https://arxiv.org/abs/2206.07682), [Schaeffer et al.](https://arxiv.org/abs/2304.15004)).

Math for machine learning track:

- [Mathematics for Machine Learning](https://mml-book.com/) — Marc Peter Deisenroth, A. Aldo Faisal and Cheng Soon Ong, Cambridge University Press, 2020. [Free PDF](https://mml-book.github.io/book/mml-book.pdf) for personal use; not for redistribution or derivative works.
- [Information Theory, Inference, and Learning Algorithms](https://www.inference.org.uk/itila/book.html) — David J. C. MacKay, Cambridge University Press, 2003. [PDF](https://www.inference.org.uk/itprnn/book.pdf) free to view on screen.
- Papers: [Adam](https://arxiv.org/abs/1412.6980) (Kingma and Ba), [Decoupled Weight Decay Regularization](https://arxiv.org/abs/1711.05101) (Loshchilov and Hutter), [An overview of gradient descent optimization algorithms](https://arxiv.org/abs/1609.04747) (Ruder).
- Guides: [The Matrix Calculus You Need for Deep Learning](https://explained.ai/matrix-calculus/) (Parr and Howard), [The Matrix Cookbook](https://www.math.uwaterloo.ca/~hwolkowi/matrixcookbook.pdf) (Petersen and Pedersen), [NumPy documentation](https://numpy.org/doc/stable/).
- Free next books: [Deep Learning](https://www.deeplearningbook.org/), [Probabilistic Machine Learning: An Introduction](https://probml.github.io/pml-book/book1.html), [Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/), [Linear Algebra Done Right](https://linear.axler.net/).

Python and backend track:

- [Think Python, 3rd Edition](https://allendowney.github.io/ThinkPython/) — Allen B. Downey, O’Reilly, 2024. Free online under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- [Architecture Patterns with Python](https://www.cosmicpython.com/book/preface.html) — Harry Percival and Bob Gregory, O’Reilly, 2020. The online edition is free under a Creative Commons CC BY-NC-ND license.
- [Pro Git, 2nd Edition](https://git-scm.com/book/en/v2) — Scott Chacon and Ben Straub, Apress, 2014. Free online under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).
- [The Twelve-Factor App](https://12factor.net/) — Adam Wiggins.
- Official guides: [FastAPI](https://fastapi.tiangolo.com/tutorial/), [Pydantic](https://pydantic.dev/docs/validation/latest/get-started/), [pytest](https://docs.pytest.org/en/stable/), [Python](https://docs.python.org/3/tutorial/), [Docker](https://docs.docker.com/learn/paths/get-started-with-docker-containers/), [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html), [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html).
- Optional paid books: [Fluent Python, 2nd Edition](https://www.fluentpython.com/), [Python Testing with pytest, 2nd Edition](https://pragprog.com/titles/bopytest2/python-testing-with-pytest-second-edition/), [Docker Deep Dive](https://leanpub.com/dockerdeepdive).
- [Pyodide](https://pyodide.org/en/stable/) runs CPython in the browser.

All lessons, examples and questions are original; the books are linked, not reproduced.

Database track:

- [Database Design, 2nd Edition](https://opentextbc.ca/dbdesign01/) — Adrienne Watt and Nelson Eng, BCcampus, 2014. CC BY 4.0 except where otherwise noted. The app adapts the topic structure with rewritten explanations and original examples/questions. [License](https://creativecommons.org/licenses/by/4.0/).
- [Architecture of a Database System](https://dsf.berkeley.edu/papers/fntdb07-architecture.pdf) — Joseph M. Hellerstein, Michael Stonebraker, and James Hamilton, 2007, DOI 10.1561/1900000002. Author-hosted free reading; copyright retained by the authors. The PDF is linked, not redistributed. [MIT course reading assignment](https://ocw.mit.edu/courses/6-830-database-systems-fall-2010/pages/readings/lec4/).
- [SQLite language reference](https://www.sqlite.org/lang.html)
- [SQLite window functions](https://www.sqlite.org/windowfunctions.html)
- [sql.js API](https://sql.js.org/documentation/)
- [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- [PostgreSQL write-ahead logging](https://www.postgresql.org/docs/current/wal-intro.html)
- [PostgreSQL replication solutions](https://www.postgresql.org/docs/current/different-replication-solutions.html)
