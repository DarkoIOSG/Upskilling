import type { PyLessons } from '../lib/python-types';
import { balanceOptions } from '../lib/theory-types';

// Learning aids shown beside each Python concept. They do not affect mastery.
const authored: PyLessons = {
  'py-functions': {
    mentalModel:
      'A function is a promise: given these inputs, I hand back this value. Write the promise as the signature first, then make the body keep it.',
    tips: [
      'Use return for anything code needs to use; reserve print for debugging or command-line output.',
      'Use None as the default for optional lists or dicts, then create a new one inside the function.',
    ],
    pitfall:
      'A function without return gives back None. Code that prints the right answer can still fail every test that reads the result.',
    checks: [
      {
        prompt: 'What does a Python function return if it never reaches a return statement?',
        options: ['An empty string', 'None', 'The last printed value'],
        answer: 1,
        explanation:
          'Falling off the end of a function returns None. Printed text goes to the screen and is not a return value.',
      },
      {
        prompt: 'Why is def add(item, items=[]) risky?',
        options: [
          'The same list is reused by every call that omits items',
          'Lists cannot be default values',
          'It makes the function slower',
        ],
        answer: 0,
        explanation:
          'Defaults are evaluated once when the function is defined, so every call without items appends to one shared list.',
      },
    ],
    reference: {
      title: 'Python tutorial: defining functions',
      url: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions',
    },
  },
  'py-collections': {
    mentalModel:
      'Ask which question must be fast. "Is this id known?" wants a dict or set. "What came first?" wants a list.',
    tips: [
      'dict.get(key, default) and dict.setdefault(key, value) remove most "is the key there yet" branches.',
      'sorted(items, key=lambda x: (-x.score, x.name)) sorts by several fields in one pass.',
    ],
    pitfall:
      'A dict comprehension silently keeps the last value for a repeated key. Decide what duplicates should mean before reshaping data.',
    checks: [
      {
        prompt: 'Which structure gives the fastest "have we seen this email?" check?',
        options: ['A list of emails', 'A set of emails', 'A string of comma-separated emails'],
        answer: 1,
        explanation:
          'Sets and dict keys use hashing, so membership checks take about the same time however many items there are. A list is searched item by item.',
      },
      {
        prompt: 'What does sorted(scores.items(), key=lambda kv: -kv[1]) produce?',
        options: [
          'Pairs ordered from highest to lowest score',
          'The dict sorted in place',
          'Only the keys, alphabetically',
        ],
        answer: 0,
        explanation:
          'items() yields (key, value) pairs; negating the value sorts high to low. sorted returns a new list and never changes the dict.',
      },
    ],
    reference: {
      title: 'Python tutorial: data structures',
      url: 'https://docs.python.org/3/tutorial/datastructures.html',
    },
  },
  'py-exceptions': {
    mentalModel:
      'An exception is a message to whoever can deal with the problem. Raise it where you detect the problem; catch it where you can do something about it.',
    tips: [
      'Catch the narrowest exception type that describes the situation you can recover from.',
      'raise NewError(...) from None replaces an internal error with a clearer one; from exc keeps the original as the cause.',
    ],
    pitfall:
      'except Exception: return None turns real bugs into silent wrong answers. Narrow it, or let the error propagate.',
    checks: [
      {
        prompt: 'When does the else block of try/except/else run?',
        options: [
          'Always',
          'Only when the try block raised nothing',
          'Only after an exception was caught',
        ],
        answer: 1,
        explanation:
          'else runs when the try block finished without raising. finally is the block that always runs.',
      },
      {
        prompt: 'Why define class NotFoundError(Exception) instead of raising ValueError?',
        options: [
          'Custom exceptions run faster',
          'Callers can handle "not found" specifically without catching unrelated errors',
          'ValueError cannot carry a message',
        ],
        answer: 1,
        explanation:
          'A dedicated type lets an API layer map it to 404, while other ValueErrors still surface as bugs or validation problems.',
      },
    ],
    reference: {
      title: 'Python tutorial: errors and exceptions',
      url: 'https://docs.python.org/3/tutorial/errors.html',
    },
  },
  'py-classes': {
    mentalModel:
      'A class guards an invariant: a rule that is always true for its objects. Check the rule when the object is born, and every method can rely on it.',
    tips: [
      'Prefer @dataclass for data-holding classes; it writes __init__, __repr__ and __eq__ for you.',
      'Set per-object state in __init__ (self.items = {}); class attributes are shared by all instances.',
    ],
    pitfall:
      'A mutable class attribute such as items = {} is shared by every instance, so one cart sees another cart’s items.',
    checks: [
      {
        prompt: 'What does @dataclass(frozen=True) add?',
        options: [
          'Assigning to a field after creation raises an error',
          'The class can no longer have methods',
          'Fields are validated against their type hints',
        ],
        answer: 0,
        explanation:
          'Frozen instances reject attribute assignment. Dataclasses do not check type hints at runtime; Pydantic does.',
      },
      {
        prompt: 'Where should a dataclass reject end < start?',
        options: ['In every method that uses the range', 'In __post_init__', 'In __repr__'],
        answer: 1,
        explanation:
          '__post_init__ runs right after the generated __init__, so an invalid object is never created.',
      },
    ],
    reference: {
      title: 'Python docs: dataclasses',
      url: 'https://docs.python.org/3/library/dataclasses.html',
    },
  },
  'py-json': {
    mentalModel:
      'JSON is an envelope of text. Opening it (json.loads) and checking the contents are two separate steps.',
    tips: [
      'Convert dates with .isoformat() and parse them back with date.fromisoformat().',
      'Store money as integer cents or a decimal string; JSON numbers often become floats.',
    ],
    pitfall:
      'json.loads("[1, 2]") succeeds but returns a list. Reading data["title"] then fails far from where the bad input arrived.',
    checks: [
      {
        prompt: 'What does json.dumps({"due": date(2026, 1, 31)}) do without a default handler?',
        options: ['Writes "2026-01-31"', 'Raises TypeError', 'Writes null'],
        answer: 1,
        explanation:
          'The json module only knows dict, list, str, numbers, bool and None. Other types need explicit conversion.',
      },
      {
        prompt: 'Which Python value does the JSON literal null become?',
        options: ['0', '"null"', 'None'],
        answer: 2,
        explanation: 'null maps to None, true and false map to True and False.',
      },
    ],
    reference: {
      title: 'Python docs: json',
      url: 'https://docs.python.org/3/library/json.html',
    },
  },
  'py-http': {
    mentalModel:
      'Every API call is a letter and a reply: a method and address, some headers, maybe a body, then a status, headers and maybe a body back.',
    tips: [
      'Use urllib.parse to split and decode URLs; hand-split strings miss percent-encoding.',
      'http.HTTPStatus names every standard code: HTTPStatus.NOT_FOUND == 404 and .phrase == "Not Found".',
    ],
    pitfall:
      'Measuring Content-Length with len() on text counts characters. Any non-ASCII character makes the header wrong.',
    checks: [
      {
        prompt: 'Which statement about HTTP header names is true?',
        options: ['They are case-sensitive', 'They are case-insensitive', 'They must be uppercase'],
        answer: 1,
        explanation:
          'Content-Type and content-type are the same header. HTTP/2 even requires lowercase names on the wire.',
      },
      {
        prompt: 'A response has status 204. What should its body contain?',
        options: ['An empty JSON object', 'Nothing', 'The deleted resource'],
        answer: 1,
        explanation: '204 No Content means success with no body at all.',
      },
    ],
    reference: {
      title: 'MDN: HTTP messages',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages',
    },
  },
  'py-pydantic': {
    mentalModel:
      'A model is a customs desk: data comes in, gets checked against the declared rules, and either enters as a typed object or is turned back with a list of reasons.',
    tips: [
      'Use Model.model_validate(data) for dicts from JSON and model_dump() to get plain data back out.',
      'ValidationError.errors() gives structured problems with loc, msg and type: ideal for forms and APIs.',
    ],
    pitfall:
      'Lax mode converts "42" to 42 and "true" to True. That is convenient for query strings but may hide client bugs where exact types matter.',
    checks: [
      {
        prompt: 'An int field receives "7" in the default mode. What happens?',
        options: ['It becomes 7', 'ValidationError', 'It stays the string "7"'],
        answer: 0,
        explanation:
          'Pydantic’s default lax mode converts compatible values. Use strict=True to require a real int.',
      },
      {
        prompt: 'What does Field(ge=13) mean?',
        options: ['Greater than 13', 'Greater than or equal to 13', 'Exactly 13 characters'],
        answer: 1,
        explanation:
          'ge is "greater than or equal". gt is strictly greater, le and lt are the upper bounds.',
      },
    ],
    reference: {
      title: 'Pydantic: models',
      url: 'https://pydantic.dev/docs/validation/latest/concepts/models/',
    },
  },
  'py-validators': {
    mentalModel:
      'Validation is a pipeline: before-validators clean raw input, types and constraints check it, after-validators apply business rules, and model validators compare fields.',
    tips: [
      'Raise ValueError inside a validator; Pydantic wraps it into a ValidationError with the field location.',
      'Use extra="forbid" on request models so a misspelled field is an error, not silently ignored.',
    ],
    pitfall:
      'Normalizing in an after-validator runs too late for min_length: "  Ab  " passes a length check of 3 before it is stripped to "ab".',
    checks: [
      {
        prompt: 'Which validator fits "check_out must be after check_in"?',
        options: [
          'A field_validator on check_out',
          'A model_validator(mode="after")',
          'A Field(gt=...) constraint',
        ],
        answer: 1,
        explanation:
          'An after model validator runs once every field is parsed, so it can safely compare both dates.',
      },
      {
        prompt: 'What does strict=True on an int field reject?',
        options: ['Negative numbers', 'The string "100"', 'The integer 100'],
        answer: 1,
        explanation: 'Strict mode turns off conversion: only a real int is accepted.',
      },
    ],
    reference: {
      title: 'Pydantic: validators',
      url: 'https://pydantic.dev/docs/validation/latest/concepts/validators/',
    },
  },
  'py-routes': {
    mentalModel:
      'Read a route signature as a form the client fills in: path pieces, query options and their types. FastAPI checks the form before your function sees it.',
    tips: [
      'Run the app locally and open /docs: the interactive page is generated from your type hints.',
      'Use Annotated[int, Query(ge=1, le=100)] to keep the type and its limits together.',
    ],
    pitfall:
      'A parameter without a default is required. Forgetting a default for an optional filter makes every request without it fail with 422.',
    checks: [
      {
        prompt:
          'In @app.get("/items/{item_id}") with def read(item_id: int), what does GET /items/abc return?',
        options: ['500 Internal Server Error', '404 Not Found', '422 with a validation error'],
        answer: 2,
        explanation:
          'The path matched, but "abc" is not an int, so FastAPI rejects it with 422 before calling the function.',
      },
      {
        prompt: 'Where does FastAPI read def list_items(limit: int = 10) from?',
        options: ['The query string, as ?limit=', 'The JSON body', 'A header'],
        answer: 0,
        explanation:
          'Simple types that are not part of the path are query parameters. Pydantic models are read from the body.',
      },
    ],
    reference: {
      title: 'FastAPI: query parameters',
      url: 'https://fastapi.tiangolo.com/tutorial/query-params/',
    },
  },
  'py-bodies': {
    mentalModel:
      'Use one model for what clients may send and another for what they may see. The gap between them is your safety margin.',
    tips: [
      'Name models by direction, such as UserCreate, UserUpdate and UserOut, so it is obvious which fields belong where.',
      'For PATCH, give every field a default of None and apply model_dump(exclude_unset=True).',
    ],
    pitfall:
      'Returning a database record directly can leak fields such as password_hash. A response_model removes anything it does not declare.',
    checks: [
      {
        prompt:
          'A route returns a dict with id, email and password_hash and declares response_model=UserOut(id, email). What does the client receive?',
        options: ['All three fields', 'Only id and email', 'A 500 error'],
        answer: 1,
        explanation: 'FastAPI validates and filters the return value through the response model.',
      },
      {
        prompt: 'Which status code fits a successful POST that creates a resource?',
        options: ['200 OK', '201 Created', '204 No Content'],
        answer: 1,
        explanation:
          '201 tells the client something new now exists. Set status_code=201 on the route.',
      },
    ],
    reference: {
      title: 'FastAPI: response model',
      url: 'https://fastapi.tiangolo.com/tutorial/response-model/',
    },
  },
  'py-api-errors': {
    mentalModel:
      'Business code says what went wrong in business terms; the API edge translates it into HTTP once, the same way for every route.',
    tips: [
      'Return a consistent error shape, such as {"error": code, "detail": message}, so clients can branch on error instead of parsing text.',
      'Do not expose stack traces or internal ids in error responses; log them on the server instead.',
    ],
    pitfall:
      'Answering 200 with {"error": "not found"} breaks clients, caches and monitoring that all trust the status code.',
    checks: [
      {
        prompt: 'A client registers a username that already exists. Which status fits best?',
        options: ['400 Bad Request', '409 Conflict', '500 Internal Server Error'],
        answer: 1,
        explanation:
          'The request is well formed but conflicts with current state. 409 says exactly that.',
      },
      {
        prompt: 'What does raise HTTPException(status_code=404, detail="Todo not found") send?',
        options: [
          'Status 404 with {"detail": "Todo not found"}',
          'Status 200 with {"error": 404}',
          'Status 500 with a traceback',
        ],
        answer: 0,
        explanation:
          'FastAPI turns HTTPException into a response with that status and a detail body.',
      },
    ],
    reference: {
      title: 'FastAPI: handling errors',
      url: 'https://fastapi.tiangolo.com/tutorial/handling-errors/',
    },
  },
  'py-depends': {
    mentalModel:
      'Dependencies are the route’s ingredients list. FastAPI fetches each ingredient before cooking, and a test can swap any ingredient for a stand-in.',
    tips: [
      'Wrap a common dependency in a type alias such as CurrentUser = Annotated[User, Depends(current_user)].',
      'Use a dependency with yield for resources that need cleanup, such as a database session.',
    ],
    pitfall:
      'Calling datetime.now() or creating a database client inside a route hides it from tests. Ask for it with Depends instead.',
    checks: [
      {
        prompt: 'A request has no credentials for a protected route. Which status is correct?',
        options: ['401 Unauthorized', '403 Forbidden', '404 Not Found'],
        answer: 0,
        explanation:
          '401 means the client is not authenticated. 403 means authenticated but not allowed.',
      },
      {
        prompt: 'How does a test replace get_db with a fake?',
        options: [
          'Edit the route function',
          'app.dependency_overrides[get_db] = fake_get_db',
          'Set an environment variable',
        ],
        answer: 1,
        explanation: 'FastAPI calls the override wherever the original dependency was declared.',
      },
    ],
    reference: {
      title: 'FastAPI: dependencies',
      url: 'https://fastapi.tiangolo.com/tutorial/dependencies/',
    },
  },
  'py-pytest': {
    mentalModel:
      'A good test is a tripwire. It should stay quiet while the code is right and fire the moment a plausible bug appears.',
    tips: [
      'For each limit, test the last valid value and the first invalid one.',
      'Name tests after behavior, such as test_rejects_negative_age, so a failure explains itself.',
    ],
    pitfall:
      'Testing only one easy, happy input lets boundary and error-handling bugs through. Those are the most common bugs.',
    checks: [
      {
        prompt: 'Which function will pytest collect as a test by default?',
        options: ['def check_total():', 'def test_total():', 'def total_test():'],
        answer: 1,
        explanation:
          'By default pytest collects functions whose names start with test_ in files named test_*.py.',
      },
      {
        prompt: 'A rule allows 3–20 characters. Which inputs best test the upper limit?',
        options: ['10 and 15 characters', '20 and 21 characters', '1 and 100 characters'],
        answer: 1,
        explanation:
          'The last valid and first invalid values reveal off-by-one mistakes such as < instead of <=.',
      },
    ],
    reference: {
      title: 'pytest: get started',
      url: 'https://docs.pytest.org/en/stable/getting-started.html',
    },
  },
  'py-fixtures': {
    mentalModel:
      'Fixtures answer "what does this test need?", parametrize answers "for which cases?". Keep each test body about one behavior.',
    tips: [
      'Put fixtures shared by several test files in conftest.py; pytest finds them automatically.',
      'Use monkeypatch.setenv and monkeypatch.delenv instead of editing os.environ, so changes are undone after the test.',
    ],
    pitfall:
      'Sharing one mutable object between tests at module level makes test order matter. A fixture gives each test a fresh copy.',
    checks: [
      {
        prompt: 'How often does a function-scoped fixture run?',
        options: ['Once per test that uses it', 'Once per file', 'Once per session'],
        answer: 0,
        explanation: 'The default scope is function, so every test gets a fresh value.',
      },
      {
        prompt: 'What runs the code after yield in a fixture?',
        options: ['Nothing; it is ignored', 'pytest, after the test finishes', 'The next test'],
        answer: 1,
        explanation: 'Code after yield is teardown, and it runs even when the test fails.',
      },
    ],
    reference: {
      title: 'pytest: how to use fixtures',
      url: 'https://docs.pytest.org/en/stable/how-to/fixtures.html',
    },
  },
  'py-api-tests': {
    mentalModel:
      'Test the API the way a client experiences it: send a request, read the status, then the body. Implementation details stay out of the test.',
    tips: [
      'Write one test per behavior, such as test_missing_todo_is_404, rather than one long test of the whole API.',
      'Clear app.dependency_overrides after each test, for example in an autouse fixture.',
    ],
    pitfall:
      'Checking only response.json() misses wrong status codes. A 200 with the right body can still be the wrong answer.',
    checks: [
      {
        prompt: 'What does TestClient need to run your app?',
        options: ['A running uvicorn server', 'Only the app object', 'A Docker container'],
        answer: 1,
        explanation:
          'TestClient calls the ASGI app directly in memory. No port or server is involved.',
      },
      {
        prompt: 'Why reset in-memory data between API tests?',
        options: [
          'To make tests independent of the order they run in',
          'Because TestClient requires it',
          'To speed up pytest',
        ],
        answer: 0,
        explanation:
          'Leftover data from one test can make another pass or fail for the wrong reason.',
      },
    ],
    reference: {
      title: 'FastAPI: testing',
      url: 'https://fastapi.tiangolo.com/tutorial/testing/',
    },
  },
  'py-docker': {
    mentalModel:
      'An image is a stack of cached snapshots. Put what changes rarely at the bottom and what changes often at the top.',
    tips: [
      'docker run -p 8000:8000 publishes container port 8000; EXPOSE only documents it.',
      'Pass configuration with docker run -e NAME=value or --env-file .env; never bake secrets into the image.',
    ],
    pitfall:
      'A server that binds 127.0.0.1 inside a container only accepts connections from inside that container, so the published port appears dead.',
    checks: [
      {
        prompt: 'You edit main.py and rebuild. Which order skips reinstalling dependencies?',
        options: [
          'COPY . . then RUN pip install -r requirements.txt',
          'COPY requirements.txt . then RUN pip install, then COPY . .',
          'The order does not matter',
        ],
        answer: 1,
        explanation:
          'The install layer only depends on requirements.txt, so its cache survives code changes.',
      },
      {
        prompt: 'Why prefer CMD ["uvicorn", ...] over CMD uvicorn ...?',
        options: [
          'The exec form runs the server directly, so it receives stop signals',
          'The shell form cannot pass arguments',
          'The exec form builds faster',
        ],
        answer: 0,
        explanation:
          'The shell form starts /bin/sh, which may not forward SIGTERM, so shutdowns are slow and unclean.',
      },
    ],
    reference: {
      title: 'Docker: building best practices',
      url: 'https://docs.docker.com/build/building/best-practices/',
    },
  },
};

// Vary where the correct option appears; see balanceOptions.
export const pyLessons: PyLessons = Object.fromEntries(
  Object.entries(authored).map(([id, lesson]) => [
    id,
    {
      ...lesson,
      checks: [
        balanceOptions(`${id}-check-1`, lesson.checks[0]),
        balanceOptions(`${id}-check-2`, lesson.checks[1]),
      ],
    },
  ]),
);
