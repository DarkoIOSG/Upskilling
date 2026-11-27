import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Four free books carry the concepts; official guides track the current tools.
// Every URL was checked when this track was written (November 2026).
export const backendBooks: TheoryBook[] = [
  {
    id: 'thinkpython',
    kind: 'book',
    title: 'Think Python, 3rd Edition',
    authors: 'Allen B. Downey · O’Reilly · 2024',
    url: 'https://allendowney.github.io/ThinkPython/',
    description:
      'A clear, exercise-driven introduction to programming in Python, updated for modern Python. All 19 chapters are mapped to the Python foundations lessons.',
    license:
      'Free online under CC BY-NC-SA 4.0. The app links to the book and uses original explanations and examples.',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    licenseLabel: 'License details',
    short: 'Think Python',
    linkLabel: 'Read Think Python free',
  },
  {
    id: 'cosmic',
    kind: 'book',
    title: 'Architecture Patterns with Python',
    authors: 'Harry Percival and Bob Gregory · O’Reilly · 2020',
    url: 'https://www.cosmicpython.com/book/preface.html',
    description:
      'How to structure Python backends so business logic stays testable: domain models, repositories, a service layer, units of work and dependency injection. Part I, Chapter 13 and the project, infrastructure and validation appendices are mapped. Part II (event-driven architecture) is a next step after this track.',
    license:
      'The online edition is free under a Creative Commons CC BY-NC-ND license. The book’s examples use Flask; the ideas carry over to FastAPI.',
    licenseUrl: 'https://www.cosmicpython.com/book/preface.html#_license',
    licenseLabel: 'License note',
    short: 'Architecture Patterns',
    linkLabel: 'Read the free online edition',
  },
  {
    id: 'progit',
    kind: 'book',
    title: 'Pro Git, 2nd Edition',
    authors: 'Scott Chacon and Ben Straub · Apress · 2014',
    url: 'https://git-scm.com/book/en/v2',
    description:
      'The reference book for Git, hosted on the official Git site. Chapters on basics, branching, collaboration and GitHub, plus the key Git Tools and internals sections, are mapped. Server setup, customization and other version-control systems are optional.',
    license: 'Free online under CC BY-NC-SA 3.0.',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
    licenseLabel: 'License details',
    short: 'Pro Git',
    linkLabel: 'Read Pro Git free',
  },
  {
    id: 'twelve',
    kind: 'book',
    title: 'The Twelve-Factor App',
    authors: 'Adam Wiggins · last updated 2017',
    url: 'https://12factor.net/',
    description:
      'A short, influential guide to building services that deploy cleanly: configuration in the environment, stateless processes, logs as streams and more. All twelve factors are mapped.',
    license: 'Free to read online. Linked, not reproduced.',
    licenseUrl: 'https://12factor.net/',
    licenseLabel: 'Read online',
    short: 'Twelve-Factor App',
    linkLabel: 'Read the twelve factors',
  },
  {
    id: 'fastapi',
    kind: 'guide',
    title: 'FastAPI documentation',
    authors: 'Sebastián Ramírez and contributors',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    description:
      'The official tutorial is the best way to learn FastAPI, written by its author and kept current. Pages for routes, bodies, responses, errors, dependencies, testing, settings and deployment are mapped.',
    license: 'Part of the MIT-licensed FastAPI project.',
    licenseUrl: 'https://github.com/fastapi/fastapi/blob/master/LICENSE',
    licenseLabel: 'FastAPI license',
    short: 'FastAPI docs',
    linkLabel: 'Open the FastAPI tutorial',
  },
  {
    id: 'pydantic',
    kind: 'guide',
    title: 'Pydantic documentation',
    authors: 'Pydantic team',
    url: 'https://pydantic.dev/docs/validation/latest/get-started/',
    description:
      'The concepts guide for Pydantic 2: models, fields, validators, serialization and validation errors.',
    license: 'Official documentation, linked.',
    licenseUrl: 'https://pydantic.dev/docs/validation/latest/get-started/',
    licenseLabel: 'Pydantic docs',
    short: 'Pydantic docs',
    linkLabel: 'Open the Pydantic docs',
  },
  {
    id: 'pytest',
    kind: 'guide',
    title: 'pytest documentation',
    authors: 'pytest-dev',
    url: 'https://docs.pytest.org/en/stable/',
    description:
      'Official how-to guides for assertions, fixtures, parametrization, monkeypatch and project layout.',
    license: 'Official documentation, linked.',
    licenseUrl: 'https://docs.pytest.org/en/stable/',
    licenseLabel: 'pytest docs',
    short: 'pytest docs',
    linkLabel: 'Open the pytest docs',
  },
  {
    id: 'http',
    kind: 'guide',
    title: 'MDN HTTP guides and IETF RFCs',
    authors: 'Mozilla contributors · IETF',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    description:
      'MDN explains HTTP for learners; the RFCs are the specifications: RFC 9110 for HTTP semantics, RFC 8259 for JSON and RFC 9457 for API error bodies.',
    license: 'MDN content is CC BY-SA 2.5; RFCs are published by the IETF. Linked, not reproduced.',
    licenseUrl:
      'https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Attrib_copyright_license',
    licenseLabel: 'MDN license',
    short: 'HTTP references',
    linkLabel: 'Open the MDN HTTP guide',
  },
  {
    id: 'python',
    kind: 'guide',
    title: 'Python documentation',
    authors: 'Python Software Foundation',
    url: 'https://docs.python.org/3/tutorial/',
    description:
      'The official tutorial and library reference for exceptions, modules, virtual environments, json, dataclasses and typing.',
    license: 'Official documentation, linked.',
    licenseUrl: 'https://docs.python.org/3/license.html',
    licenseLabel: 'Python docs license',
    short: 'Python docs',
    linkLabel: 'Open the Python tutorial',
  },
  {
    id: 'docker',
    kind: 'guide',
    title: 'Docker documentation',
    authors: 'Docker',
    url: 'https://docs.docker.com/learn/paths/get-started-with-docker-containers/',
    description:
      'Docker’s own learning path for containers, Dockerfiles, layers, volumes and Compose, plus the building best practices and build context references.',
    license: 'Official documentation, linked.',
    licenseUrl: 'https://docs.docker.com/learn/paths/get-started-with-docker-containers/',
    licenseLabel: 'Docker docs',
    short: 'Docker docs',
    linkLabel: 'Open the Docker learning path',
  },
];

const thinkPython = [
  'Programming as a way of thinking',
  'Variables and statements',
  'Functions',
  'Functions and interfaces',
  'Conditionals and recursion',
  'Return values',
  'Iteration and search',
  'Strings and regular expressions',
  'Lists',
  'Dictionaries',
  'Tuples',
  'Text analysis and generation',
  'Files and databases',
  'Classes and functions',
  'Classes and methods',
  'Classes and objects',
  'Inheritance',
  'Python extras',
  'Final thoughts',
];

const cosmic: [string, string, string][] = [
  ['intro', 'Introduction · Why do our designs go wrong?', 'introduction'],
  ['1', 'Chapter 1 · Domain modeling', 'chapter_01_domain_model'],
  ['2', 'Chapter 2 · Repository pattern', 'chapter_02_repository'],
  ['3', 'Chapter 3 · On coupling and abstractions', 'chapter_03_abstractions'],
  ['4', 'Chapter 4 · Our first use case: API and service layer', 'chapter_04_service_layer'],
  ['5', 'Chapter 5 · TDD in high gear and low gear', 'chapter_05_high_gear_low_gear'],
  ['6', 'Chapter 6 · Unit of work pattern', 'chapter_06_uow'],
  ['7', 'Chapter 7 · Aggregates and consistency boundaries', 'chapter_07_aggregate'],
  ['13', 'Chapter 13 · Dependency injection and bootstrapping', 'chapter_13_dependency_injection'],
  ['epilogue', 'Epilogue · How to get there from here', 'epilogue_1_how_to_get_there_from_here'],
  ['B', 'Appendix B · A template project structure', 'appendix_project_structure'],
  ['C', 'Appendix C · Swapping out the infrastructure', 'appendix_csvs'],
  ['E', 'Appendix E · Validation', 'appendix_validation'],
];

const proGit: [string, string, string][] = [
  ['1', 'Chapter 1 · Getting started', 'Getting-Started-About-Version-Control'],
  ['2', 'Chapter 2 · Git basics', 'Git-Basics-Getting-a-Git-Repository'],
  ['2.4', 'Section 2.4 · Undoing things', 'Git-Basics-Undoing-Things'],
  ['3', 'Chapter 3 · Git branching', 'Git-Branching-Branches-in-a-Nutshell'],
  ['3.6', 'Section 3.6 · Rebasing', 'Git-Branching-Rebasing'],
  ['5', 'Chapter 5 · Distributed Git', 'Distributed-Git-Distributed-Workflows'],
  ['6.2', 'Section 6.2 · Contributing to a project on GitHub', 'GitHub-Contributing-to-a-Project'],
  ['7.3', 'Section 7.3 · Stashing and cleaning', 'Git-Tools-Stashing-and-Cleaning'],
  ['7.6', 'Section 7.6 · Rewriting history', 'Git-Tools-Rewriting-History'],
  ['7.7', 'Section 7.7 · Reset demystified', 'Git-Tools-Reset-Demystified'],
  ['10.2', 'Section 10.2 · Git objects', 'Git-Internals-Git-Objects'],
];

const twelve: [string, string, string][] = [
  ['I', 'Codebase', 'codebase'],
  ['II', 'Dependencies', 'dependencies'],
  ['III', 'Config', 'config'],
  ['IV', 'Backing services', 'backing-services'],
  ['V', 'Build, release, run', 'build-release-run'],
  ['VI', 'Processes', 'processes'],
  ['VII', 'Port binding', 'port-binding'],
  ['VIII', 'Concurrency', 'concurrency'],
  ['IX', 'Disposability', 'disposability'],
  ['X', 'Dev/prod parity', 'dev-prod-parity'],
  ['XI', 'Logs', 'logs'],
  ['XII', 'Admin processes', 'admin-processes'],
];

const fastapi: [string, string, string][] = [
  ['python-types', 'Python types intro', 'python-types/'],
  ['async', 'Concurrency and async / await', 'async/'],
  ['virtual-environments', 'Virtual environments', 'virtual-environments/'],
  ['first-steps', 'Tutorial · First steps', 'tutorial/first-steps/'],
  ['path-params', 'Tutorial · Path parameters', 'tutorial/path-params/'],
  ['query-params', 'Tutorial · Query parameters', 'tutorial/query-params/'],
  [
    'query-params-str-validations',
    'Tutorial · Query parameter validations',
    'tutorial/query-params-str-validations/',
  ],
  ['body', 'Tutorial · Request body', 'tutorial/body/'],
  ['body-fields', 'Tutorial · Body fields', 'tutorial/body-fields/'],
  ['response-model', 'Tutorial · Response model', 'tutorial/response-model/'],
  ['response-status-code', 'Tutorial · Response status code', 'tutorial/response-status-code/'],
  ['handling-errors', 'Tutorial · Handling errors', 'tutorial/handling-errors/'],
  ['body-updates', 'Tutorial · Body updates', 'tutorial/body-updates/'],
  ['dependencies', 'Tutorial · Dependencies', 'tutorial/dependencies/'],
  ['security', 'Tutorial · Security', 'tutorial/security/'],
  ['bigger-applications', 'Tutorial · Bigger applications', 'tutorial/bigger-applications/'],
  ['testing', 'Tutorial · Testing', 'tutorial/testing/'],
  [
    'testing-dependencies',
    'Advanced · Testing dependencies with overrides',
    'advanced/testing-dependencies/',
  ],
  ['settings', 'Advanced · Settings and environment variables', 'advanced/settings/'],
  ['deployment-concepts', 'Deployment · Concepts', 'deployment/concepts/'],
  ['deployment-docker', 'Deployment · FastAPI in containers', 'deployment/docker/'],
];

const pydantic: [string, string, string][] = [
  ['models', 'Concepts · Models', 'concepts/models/'],
  ['fields', 'Concepts · Fields', 'concepts/fields/'],
  ['validators', 'Concepts · Validators', 'concepts/validators/'],
  ['serialization', 'Concepts · Serialization', 'concepts/serialization/'],
  ['validation-errors', 'Errors · Validation errors', 'errors/validation_errors/'],
];

const pytest: [string, string, string][] = [
  ['getting-started', 'Get started', 'getting-started.html'],
  ['assert', 'How to write assertions', 'how-to/assert.html'],
  ['fixtures', 'How to use fixtures', 'how-to/fixtures.html'],
  ['parametrize', 'How to parametrize tests', 'how-to/parametrize.html'],
  ['monkeypatch', 'How to monkeypatch the environment', 'how-to/monkeypatch.html'],
  ['goodpractices', 'Good integration practices', 'explanation/goodpractices.html'],
];

const mdn = 'https://developer.mozilla.org/en-US/docs/';
const rfc = 'https://www.rfc-editor.org/rfc/';
const http: [string, string, string][] = [
  ['mdn-overview', 'MDN · Overview of HTTP', `${mdn}Web/HTTP/Guides/Overview`],
  ['mdn-messages', 'MDN · HTTP messages', `${mdn}Web/HTTP/Guides/Messages`],
  ['mdn-methods', 'MDN · Request methods', `${mdn}Web/HTTP/Reference/Methods`],
  ['mdn-idempotent', 'MDN · Idempotent', `${mdn}Glossary/Idempotent`],
  ['mdn-status', 'MDN · Response status codes', `${mdn}Web/HTTP/Reference/Status`],
  ['mdn-headers', 'MDN · HTTP headers', `${mdn}Web/HTTP/Reference/Headers`],
  ['mdn-caching', 'MDN · HTTP caching', `${mdn}Web/HTTP/Guides/Caching`],
  ['mdn-auth', 'MDN · HTTP authentication', `${mdn}Web/HTTP/Guides/Authentication`],
  ['mdn-cors', 'MDN · Cross-origin resource sharing', `${mdn}Web/HTTP/Guides/CORS`],
  ['mdn-json', 'MDN · Working with JSON', `${mdn}Learn_web_development/Core/Scripting/JSON`],
  [
    'rfc9110-methods',
    'RFC 9110 · Methods, safety and idempotency',
    `${rfc}rfc9110.html#name-methods`,
  ],
  ['rfc9110-status', 'RFC 9110 · Status codes', `${rfc}rfc9110.html#name-status-codes`],
  ['rfc8259', 'RFC 8259 · The JSON data interchange format', `${rfc}rfc8259.html`],
  ['rfc9457', 'RFC 9457 · Problem details for HTTP APIs', `${rfc}rfc9457.html`],
];

const python: [string, string, string][] = [
  ['tutorial-errors', 'Tutorial 8 · Errors and exceptions', 'tutorial/errors.html'],
  ['tutorial-modules', 'Tutorial 6 · Modules', 'tutorial/modules.html'],
  ['tutorial-venv', 'Tutorial 12 · Virtual environments and packages', 'tutorial/venv.html'],
  ['library-json', 'Library · json', 'library/json.html'],
  ['library-dataclasses', 'Library · dataclasses', 'library/dataclasses.html'],
  ['library-typing', 'Library · typing', 'library/typing.html'],
];

const dockerLearn = 'https://docs.docker.com/learn/content/';
const docker: [string, string, string][] = [
  ['what-is-a-container', 'Learn · What is a container?', `${dockerLearn}what-is-a-container/`],
  [
    'run-your-first-container',
    'Learn · Run your first container',
    `${dockerLearn}run-your-first-container/`,
  ],
  [
    'write-your-first-dockerfile',
    'Learn · Write your first Dockerfile',
    `${dockerLearn}write-your-first-dockerfile/`,
  ],
  [
    'layers-cache',
    'Learn · Image layers and the build cache',
    `${dockerLearn}how-image-layers-and-the-build-cache-work/`,
  ],
  [
    'multi-stage',
    'Learn · Multi-stage builds',
    `${dockerLearn}shrink-your-image-with-multi-stage-builds/`,
  ],
  [
    'volumes',
    'Learn · Volumes and bind mounts',
    `${dockerLearn}keep-data-with-volumes-and-bind-mounts/`,
  ],
  [
    'compose',
    'Learn · Multi-container apps with Compose',
    `${dockerLearn}run-a-multi-container-app-with-compose/`,
  ],
  [
    'share-image',
    'Learn · Share your image on Docker Hub',
    `${dockerLearn}share-your-image-on-docker-hub/`,
  ],
  [
    'best-practices',
    'Build · Building best practices',
    'https://docs.docker.com/build/building/best-practices/',
  ],
  [
    'build-context',
    'Build · Build context and .dockerignore',
    'https://docs.docker.com/build/concepts/context/',
  ],
];

const units = (book: string, rows: [string, string, string][], base = '') =>
  rows.map(([id, label, path]): TheoryReading => ({
    id: `${book}:${id}`,
    book,
    label,
    url: base + path,
  }));

export const backendReadings: TheoryReading[] = [
  ...thinkPython.map((title, i): TheoryReading => ({
    id: `thinkpython:${i + 1}`,
    book: 'thinkpython',
    label: `Chapter ${i + 1} · ${title}`,
    url: `https://allendowney.github.io/ThinkPython/chap${String(i + 1).padStart(2, '0')}.html`,
  })),
  ...units(
    'cosmic',
    cosmic.map(([id, label, page]) => [id, label, `${page}.html`]),
    'https://www.cosmicpython.com/book/',
  ),
  ...units('progit', proGit, 'https://git-scm.com/book/en/v2/'),
  ...units(
    'twelve',
    twelve.map(([id, label, page]) => [id, `Factor ${id} · ${label}`, page]),
    'https://12factor.net/',
  ),
  ...units('fastapi', fastapi, 'https://fastapi.tiangolo.com/'),
  ...units('pydantic', pydantic, 'https://pydantic.dev/docs/validation/latest/'),
  ...units('pytest', pytest, 'https://docs.pytest.org/en/stable/'),
  ...units('http', http),
  ...units('python', python, 'https://docs.python.org/3/'),
  ...units('docker', docker),
];

export const backendFurtherReading = [
  {
    title: 'Fluent Python, 2nd Edition',
    authors: 'Luciano Ramalho · O’Reilly · 2022',
    url: 'https://www.fluentpython.com/',
    why: 'The best next book once the basics are comfortable: data model, typing, iterators, concurrency and idiomatic design.',
  },
  {
    title: 'Python Testing with pytest, 2nd Edition',
    authors: 'Brian Okken · Pragmatic Bookshelf · 2022',
    url: 'https://pragprog.com/titles/bopytest2/python-testing-with-pytest-second-edition/',
    why: 'A focused, practical book on fixtures, parametrization, plugins and testing strategy with pytest.',
  },
  {
    title: 'Docker Deep Dive',
    authors: 'Nigel Poulton · updated yearly',
    url: 'https://leanpub.com/dockerdeepdive',
    why: 'A beginner-friendly book on images, containers, networking, volumes and Compose, kept current with Docker releases.',
  },
];
