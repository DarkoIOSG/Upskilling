import type { PyLevel, PyQuestion, PyTopic } from '../lib/python-types';
import { apiQuestions } from './python-apis';
import { basicsQuestions } from './python-basics';
import { testingQuestions } from './python-testing';

const topic = (
  id: string,
  title: string,
  level: PyLevel,
  description: string,
  lesson: string,
  example: string,
  takeaway: string,
): PyTopic => ({ id, title, level, description, lesson, example, takeaway });

export const pyLevels: PyLevel[] = [
  'Python basics',
  'Data and HTTP',
  'Building APIs',
  'Testing and delivery',
];

export const pyLevelIntro: Record<PyLevel, string> = {
  'Python basics': 'Functions, data structures, errors and classes you will use every day.',
  'Data and HTTP': 'What travels over the wire, and how to trust it.',
  'Building APIs': 'Real FastAPI routes, bodies, errors and dependencies.',
  'Testing and delivery': 'Prove it works, then package it to run anywhere.',
};

export const pyTopics: PyTopic[] = [
  topic(
    'py-functions',
    'Functions that return values',
    'Python basics',
    'def, parameters, defaults & return',
    'A function packages a step you can name, test and reuse. Parameters receive values; return sends a result back to the caller. print only displays text for a person, and a caller cannot use printed output. Type hints document what goes in and comes out, but Python does not enforce them at runtime. Default values keep common calls short. Never use a mutable default such as [] because one list is shared by every call.',
    'def greeting(name: str, punctuation: str = "!") -> str:\n    clean = name.strip()\n    return f"Hello, {clean}{punctuation}"\n\nmessage = greeting("  Ada ")   # "Hello, Ada!"',
    'Return values for code. Print only for people.',
  ),
  topic(
    'py-collections',
    'Lists, dicts and comprehensions',
    'Python basics',
    'Count, group & reshape data',
    'Lists keep order, dictionaries map keys to values with fast lookup, and sets keep unique items. A comprehension builds a new list or dict from an iterable in one readable expression. dict.get(key, default) avoids a KeyError when a key may be missing. sorted() returns a new list and accepts key= for custom ordering; a tuple key sorts by several fields at once.',
    'orders = [{"id": 1, "status": "paid"}, {"id": 2, "status": "open"}]\nby_id = {o["id"]: o for o in orders}\npaid = [o["id"] for o in orders if o["status"] == "paid"]\ncounts = {}\nfor o in orders:\n    counts[o["status"]] = counts.get(o["status"], 0) + 1',
    'Choose the structure by the question you must answer quickly.',
  ),
  topic(
    'py-exceptions',
    'Raise and handle errors',
    'Python basics',
    'raise, try/except & custom errors',
    'An exception stops normal flow and travels up the call stack until something handles it. Raise a specific exception when a function cannot do its job, with a message that explains why. Catch only the exceptions you can handle, close to where you can do something useful. else runs when no exception occurred; finally always runs. Custom exception classes let callers tell your domain failures, such as NotFoundError, apart from programming bugs.',
    'class NotFoundError(Exception):\n    pass\n\ndef find(items: dict, key: str):\n    try:\n        return items[key]\n    except KeyError:\n        raise NotFoundError(f"{key} not found") from None',
    'Fail loudly with a specific error. Catch narrowly.',
  ),
  topic(
    'py-classes',
    'Classes and dataclasses',
    'Python basics',
    'Objects, methods & invariants',
    'A class bundles data with the operations that keep it valid. __init__ sets up a new instance, and methods receive that instance as self. The @dataclass decorator writes __init__, __repr__ and __eq__ for classes that mainly hold data. Use __post_init__ to reject invalid values when the object is created, so the rest of the code can trust it. frozen=True makes instances immutable, which suits values such as money or date ranges.',
    'from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Money:\n    cents: int\n    currency: str = "EUR"\n\n    def __post_init__(self):\n        if self.cents < 0:\n            raise ValueError("amount cannot be negative")',
    'Validate once at creation. Trust the object afterwards.',
  ),
  topic(
    'py-json',
    'JSON in and out',
    'Data and HTTP',
    'Serialize, parse & check the shape',
    'JSON is text with six kinds of value: object, array, string, number, true/false and null. json.loads turns JSON text into dicts, lists, str, int or float, bool and None; json.dumps does the reverse. JSON has no date, Decimal or set type, so convert them explicitly, for example dates to ISO 8601 strings. Invalid text raises json.JSONDecodeError, a kind of ValueError. Valid JSON is not automatically the shape you expect: check that you received an object before reading keys.',
    'import json\nfrom datetime import date\n\npayload = {"id": 7, "due": date(2026, 1, 31).isoformat()}\ntext = json.dumps(payload)    # \'{"id": 7, "due": "2026-01-31"}\'\ndata = json.loads(text)\nassert data["due"] == "2026-01-31"',
    'Parse, then check the shape. JSON text is not yet trusted data.',
  ),
  topic(
    'py-http',
    'HTTP messages',
    'Data and HTTP',
    'Request lines, headers & responses by hand',
    'HTTP is a text protocol of requests and responses. A request has a method, a target such as /items?limit=5, headers and an optional body. A response has a status code with a reason phrase, headers and an optional body. Header names are case-insensitive. Status codes are grouped: 2xx success, 3xx redirection, 4xx client errors and 5xx server errors. Content-Length counts bytes, not characters. Frameworks parse all this for you, but knowing the shape makes debugging far easier.',
    'from urllib.parse import parse_qsl, urlsplit\n\nline = "GET /items?limit=5 HTTP/1.1"\nmethod, target, version = line.split(" ")\nurl = urlsplit(target)\nprint(method, url.path, dict(parse_qsl(url.query)))\n# GET /items {\'limit\': \'5\'}',
    'Know the message, and the framework stops being magic.',
  ),
  topic(
    'py-pydantic',
    'Validate with Pydantic',
    'Data and HTTP',
    'Models, types & constraints',
    'A Pydantic model declares the shape of data with type hints. Creating a model validates input: values are checked, and compatible values are converted, so "42" becomes 42 for an int field in the default lax mode. Field() adds constraints such as min_length, max_length, ge (greater than or equal) and pattern. Models can contain other models. Invalid input raises ValidationError, which lists every problem with its location. model_dump() returns plain Python data ready for JSON.',
    'from pydantic import BaseModel, Field, ValidationError\n\nclass Signup(BaseModel):\n    username: str = Field(min_length=3, max_length=20)\n    age: int = Field(ge=13)\n\nSignup(username="ada", age="36").age   # 36\ntry:\n    Signup(username="x", age=5)\nexcept ValidationError as e:\n    print([err["loc"] for err in e.errors()])\n# [(\'username\',), (\'age\',)]',
    'Declare the shape once. Let the model reject the rest.',
  ),
  topic(
    'py-validators',
    'Custom validation rules',
    'Data and HTTP',
    'Validators, cross-field rules & strictness',
    'Types and constraints cover most rules; validators cover the rest. A field_validator runs for one field and can normalize a value, such as trimming and lowercasing it, or raise ValueError to reject it. mode="before" runs on the raw input before type checks; the default "after" mode receives the validated value. A model_validator(mode="after") sees the whole model, so it fits rules that compare fields. ConfigDict(extra="forbid") rejects unexpected keys, and strict=True turns off type conversion.',
    'from pydantic import BaseModel, ConfigDict, field_validator\n\nclass Invite(BaseModel):\n    model_config = ConfigDict(extra="forbid")\n    email: str\n\n    @field_validator("email")\n    @classmethod\n    def normalize(cls, value: str) -> str:\n        value = value.strip().lower()\n        if "@" not in value:\n            raise ValueError("email must contain @")\n        return value',
    'Normalize at the edge, then reject what is still wrong.',
  ),
  topic(
    'py-routes',
    'Routes and parameters',
    'Building APIs',
    'Path operations, path & query parameters',
    'A FastAPI app maps an HTTP method and path to a Python function, called a path operation. Values in the path, such as /items/{item_id}, become function parameters, and their type hints convert and validate them: a non-numeric id for an int parameter gets 422 automatically. Parameters that are not in the path are read from the query string, and a parameter without a default is required. Query(ge=1, le=100) adds limits. Return a dict or list, and FastAPI sends JSON.',
    'from typing import Annotated\nfrom fastapi import FastAPI, Query\n\napp = FastAPI()\n\n@app.get("/items/{item_id}")\ndef read_item(item_id: int, verbose: bool = False):\n    return {"id": item_id, "verbose": verbose}\n\n@app.get("/items")\ndef list_items(limit: Annotated[int, Query(ge=1, le=100)] = 10):\n    return {"limit": limit}',
    'Type hints are your input contract and your documentation.',
  ),
  topic(
    'py-bodies',
    'Bodies and response models',
    'Building APIs',
    'POST bodies, response_model & PATCH',
    'A parameter typed as a Pydantic model is read from the JSON request body, validated and passed in as an object; invalid bodies get a 422 listing each problem. Set status_code=201 on a route that creates something. A response_model filters and documents the output: fields that are not in it are dropped, which keeps secrets such as password hashes out of responses. For partial updates, model_dump(exclude_unset=True) returns only the fields the client actually sent.',
    'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\nclass UserIn(BaseModel):\n    email: str\n    password: str\n\nclass UserOut(BaseModel):\n    id: int\n    email: str\n\napp = FastAPI()\n\n@app.post("/users", status_code=201, response_model=UserOut)\ndef create_user(user: UserIn):\n    return {"id": 1, **user.model_dump()}   # password is filtered out',
    'Validate what comes in. Filter what goes out.',
  ),
  topic(
    'py-api-errors',
    'Errors with the right status',
    'Building APIs',
    'HTTPException, 404, 409 & exception handlers',
    'Errors are part of your API contract. Raise HTTPException(status_code=404, detail="Todo not found") when a resource does not exist; FastAPI sends {"detail": "Todo not found"} with that status. Use 409 Conflict when a valid request clashes with current state, such as a duplicate username. Keep business code free of HTTP by raising your own exceptions, then translate them once with @app.exception_handler. Never answer 200 with an error message inside: clients, caches and monitoring all read the status first.',
    'from fastapi import FastAPI, Request\nfrom fastapi.responses import JSONResponse\n\nclass OutOfStock(Exception):\n    pass\n\napp = FastAPI()\n\n@app.exception_handler(OutOfStock)\ndef out_of_stock(request: Request, exc: OutOfStock):\n    return JSONResponse(status_code=409, content={"error": "out_of_stock"})',
    'The status code is the first thing every client reads.',
  ),
  topic(
    'py-depends',
    'Dependencies',
    'Building APIs',
    'Depends, headers, auth & overrides',
    'A dependency is a function FastAPI calls before your route, passing its result in through Depends(). Use dependencies for what many routes need: the current user, a database session, paging settings. A dependency can raise HTTPException to stop a request early, which makes it the natural home for authentication (401) and permission (403) checks. Dependencies can depend on other dependencies. Because routes ask for them instead of creating them, tests can swap them with app.dependency_overrides.',
    'from typing import Annotated\nfrom fastapi import Depends, FastAPI, Header, HTTPException\n\napp = FastAPI()\n\ndef current_user(x_api_key: Annotated[str | None, Header()] = None) -> str:\n    if x_api_key != "secret":\n        raise HTTPException(status_code=401, detail="Not authenticated")\n    return "ada"\n\n@app.get("/me")\ndef me(user: Annotated[str, Depends(current_user)]):\n    return {"user": user}',
    'Ask for what a route needs instead of building it inside.',
  ),
  topic(
    'py-pytest',
    'Write tests with pytest',
    'Testing and delivery',
    'assert, pytest.raises & boundaries',
    'A pytest test is a function whose name starts with test_ and that uses plain assert statements. When an assertion fails, pytest shows the values on both sides. Structure a test as arrange, act, assert, and name it after the behavior it checks. Good tests cover the normal case, the boundaries, and the failures. with pytest.raises(ValueError): checks that bad input is rejected. In this track your tests are run against hidden buggy versions of the code: a test that passes for broken code gives false confidence.',
    'import pytest\nfrom pricing import apply_discount\n\ndef test_ten_percent_off():\n    assert apply_discount(200, 10) == 180\n\ndef test_rejects_discount_over_100():\n    with pytest.raises(ValueError):\n        apply_discount(200, 150)',
    'Test the boundaries. Bugs live at the edges.',
  ),
  topic(
    'py-fixtures',
    'Fixtures and parametrize',
    'Testing and delivery',
    'Reusable setup, case tables & monkeypatch',
    'A fixture provides setup by name: a function decorated with @pytest.fixture returns a value, and every test that lists it as a parameter receives a fresh one. Code after yield in a fixture runs as cleanup. @pytest.mark.parametrize runs one test body for many input and expected pairs, reporting each case separately. Built-in fixtures help too: monkeypatch changes environment variables or attributes for one test only, and tmp_path gives each test its own folder.',
    'import pytest\nfrom cart import Cart\n\n@pytest.fixture\ndef cart():\n    cart = Cart()\n    cart.add("MUG", 1200, quantity=2)\n    return cart\n\n@pytest.mark.parametrize("sku, price, total", [("CAP", 800, 3200), ("PEN", 150, 2550)])\ndef test_total(cart, sku, price, total):\n    cart.add(sku, price)\n    assert cart.total() == total',
    'One fixture for the setup, one table for the cases.',
  ),
  topic(
    'py-api-tests',
    'Test an API',
    'Testing and delivery',
    'TestClient, unhappy paths & overrides',
    'TestClient sends real HTTP requests to your FastAPI app in memory, with no server running. Assert on the status code first, then the JSON body, then any important headers. Test the unhappy paths as carefully as the happy one: missing resources, invalid input and missing credentials. Keep tests independent, for example with a fixture that gives each test a fresh app. Replace slow or unpredictable dependencies, such as the clock or an external service, with app.dependency_overrides.',
    'from fastapi.testclient import TestClient\nfrom main import app\n\nclient = TestClient(app)\n\ndef test_create_todo():\n    response = client.post("/todos", json={"title": "Ship it"})\n    assert response.status_code == 201\n    assert response.json()["title"] == "Ship it"\n\ndef test_missing_todo_is_404():\n    assert client.get("/todos/999").status_code == 404',
    'Status first, body second, and always the unhappy path.',
  ),
  topic(
    'py-docker',
    'Containerize the API',
    'Testing and delivery',
    'Dockerfile, .dockerignore & runtime config',
    "A Dockerfile is a recipe for an image. Each instruction adds a layer, and Docker reuses cached layers until an input changes, so copy and install requirements.txt before the rest of your code. Inside a container the server must listen on 0.0.0.0, not 127.0.0.1, or a published port cannot reach it. Use the JSON exec form for CMD so the server receives stop signals. A .dockerignore keeps the build small and secrets such as .env out. Run as a non-root user and pass configuration at run time. These exercises are checked against Docker's rules; the browser cannot build images, so build one for real in the project tab.",
    'FROM python:3.13-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["fastapi", "run", "main.py", "--port", "8000"]',
    'Order for the cache, bind 0.0.0.0, keep secrets out.',
  ),
];

export const pyTopicById = Object.fromEntries(pyTopics.map((t) => [t.id, t]));
export const pyQuestions: PyQuestion[] = [...basicsQuestions, ...apiQuestions, ...testingQuestions];
export const pyQuestionById = Object.fromEntries(pyQuestions.map((q) => [q.id, q]));
