import type { PyQuestion } from '../lib/python-types';
import { apiConftest, dockerConftest, py } from './python-support';

const usernames = py`
  def is_valid_username(name: str) -> bool:
      """3 to 20 characters: lowercase letters, digits or underscores."""
      if not 3 <= len(name) <= 20:
          return False
      return all(ch.islower() or ch.isdigit() or ch == "_" for ch in name)
`;

const ages = py`
  def parse_age(text: str) -> int:
      """Return a whole-number age from 0 to 150, or raise ValueError."""
      try:
          age = int(text)
      except ValueError:
          raise ValueError(f"age must be a whole number, got {text!r}") from None
      if not 0 <= age <= 150:
          raise ValueError("age must be between 0 and 150")
      return age
`;

const pricing = py`
  def apply_discount(price_cents: int, percent: int) -> int:
      """Return the discounted price in cents, rounded down to a whole cent.

      percent must be from 0 to 100, otherwise ValueError is raised.
      """
      if not 0 <= percent <= 100:
          raise ValueError("percent must be between 0 and 100")
      return price_cents * (100 - percent) // 100
`;

const statusClass = py`
  def status_class(code: int) -> str:
      """Name the class of an HTTP status code from 100 to 599; raise ValueError otherwise."""
      if not 100 <= code <= 599:
          raise ValueError(f"{code} is not an HTTP status code")
      names = {1: "informational", 2: "success", 3: "redirection", 4: "client error", 5: "server error"}
      return names[code // 100]
`;

const cart = py`
  class Cart:
      """add() increases quantity for a repeated sku; remove() raises KeyError if missing."""

      def __init__(self) -> None:
          self.items: dict[str, list[int]] = {}

      def add(self, sku: str, price_cents: int, quantity: int = 1) -> None:
          if quantity < 1:
              raise ValueError("quantity must be at least 1")
          if sku in self.items:
              self.items[sku][1] += quantity
          else:
              self.items[sku] = [price_cents, quantity]

      def remove(self, sku: str) -> None:
          del self.items[sku]

      def total(self) -> int:
          return sum(price * quantity for price, quantity in self.items.values())

      def count(self) -> int:
          """The number of items, counting quantities."""
          return sum(quantity for _, quantity in self.items.values())
`;

const config = py`
  import os


  def database_url() -> str:
      """Read DATABASE_URL, falling back to a local SQLite file."""
      return os.environ.get("DATABASE_URL", "sqlite:///./dev.db")


  def debug_enabled() -> bool:
      """DEBUG is on for "1", "true" or "yes" in any letter case; anything else is off."""
      return os.environ.get("DEBUG", "").strip().lower() in {"1", "true", "yes"}
`;

const todoApi = py`
  from fastapi import FastAPI, HTTPException
  from pydantic import BaseModel, Field

  app = FastAPI()
  todos: dict[int, dict] = {}


  class TodoCreate(BaseModel):
      title: str = Field(min_length=1)


  @app.post("/todos", status_code=201)
  def create_todo(todo: TodoCreate):
      item = {"id": len(todos) + 1, "title": todo.title, "done": False}
      todos[item["id"]] = item
      return item


  @app.get("/todos/{todo_id}")
  def read_todo(todo_id: int):
      if todo_id not in todos:
          raise HTTPException(status_code=404, detail="Todo not found")
      return todos[todo_id]
`;

const reportsApi = py`
  from typing import Annotated

  from fastapi import Depends, FastAPI, Header, HTTPException

  app = FastAPI()
  API_KEYS = {
      "key-ada": {"user": "ada", "role": "admin"},
      "key-bob": {"user": "bob", "role": "viewer"},
  }
  REPORTS = {1: "Q1 revenue", 2: "Q2 revenue"}


  def current_user(x_api_key: Annotated[str | None, Header()] = None) -> dict:
      user = API_KEYS.get(x_api_key) if x_api_key else None
      if user is None:
          raise HTTPException(status_code=401, detail="Invalid or missing API key")
      return user


  def require_admin(user: Annotated[dict, Depends(current_user)]) -> dict:
      if user["role"] != "admin":
          raise HTTPException(status_code=403, detail="Admins only")
      return user


  @app.get("/reports")
  def list_reports(user: Annotated[dict, Depends(current_user)]):
      return {"user": user["user"], "reports": list(REPORTS.values())}


  @app.delete("/reports/{report_id}", status_code=204)
  def delete_report(report_id: int, user: Annotated[dict, Depends(require_admin)]):
      REPORTS.pop(report_id, None)
`;

const greetingApi = py`
  from datetime import datetime
  from typing import Annotated

  from fastapi import Depends, FastAPI

  app = FastAPI()


  def get_clock() -> datetime:
      return datetime.now()


  @app.get("/greeting")
  def greeting(now: Annotated[datetime, Depends(get_clock)]):
      """Good morning before 12:00, Good afternoon before 18:00, then Good evening."""
      if now.hour < 12:
          text = "Good morning"
      elif now.hour < 18:
          text = "Good afternoon"
      else:
          text = "Good evening"
      return {"greeting": text}
`;

// Planted bugs are small text substitutions of the real implementation, so
// each one stays a believable mistake. The tests check every replacement applies.
export function mutate(source: string, from: string, to: string): string {
  if (!source.includes(from)) throw new Error(`Mutation target not found: ${from}`);
  return source.replace(from, to);
}

const dockerSupport = { 'conftest.py': dockerConftest };

export const testingQuestions: PyQuestion[] = [
  {
    type: 'tests',
    id: 'py-pytest-1',
    topic: 'py-pytest',
    title: 'Test a username rule',
    prompt:
      'Write tests for is_valid_username in usernames.py. Your tests must pass on the real code and fail on three planted bugs. Think about the boundaries and the characters that are not allowed.',
    implementation: { 'usernames.py': usernames },
    mutants: [
      {
        description: 'accepts 2-character names',
        files: { 'usernames.py': mutate(usernames, '3 <= len(name)', '2 <= len(name)') },
      },
      {
        description: 'rejects names of exactly 20 characters',
        files: { 'usernames.py': mutate(usernames, 'len(name) <= 20', 'len(name) < 20') },
      },
      {
        description: 'accepts uppercase letters',
        files: { 'usernames.py': mutate(usernames, 'ch.islower()', 'ch.isalpha()') },
      },
    ],
    starter: py`
      from usernames import is_valid_username


      def test_accepts_a_simple_name():
          assert is_valid_username("ada")


      # Add tests for the shortest and longest allowed names, the first invalid
      # length on each side, and characters that are not allowed.
    `,
    solution: py`
      from usernames import is_valid_username


      def test_accepts_simple_name():
          assert is_valid_username("ada_99")


      def test_length_boundaries():
          assert not is_valid_username("ab")
          assert is_valid_username("abc")
          assert is_valid_username("a" * 20)
          assert not is_valid_username("a" * 21)


      def test_rejects_uppercase_and_symbols():
          assert not is_valid_username("Ada")
          assert not is_valid_username("ada-dev")
    `,
    hint: 'Test the values on each side of a limit: 2 and 3 characters, 20 and 21. One uppercase letter checks the character rule.',
    explanation:
      'Off-by-one bugs only show up at the exact boundary, so a test with "ada" alone cannot tell 2 <= len from 3 <= len. Pairing the last valid and first invalid value pins each limit down.',
  },
  {
    type: 'tests',
    id: 'py-pytest-2',
    topic: 'py-pytest',
    title: 'Test that errors are raised',
    prompt:
      'Write tests for parse_age in ages.py. Use pytest.raises to check the failures. Your tests must catch three planted bugs.',
    implementation: { 'ages.py': ages },
    requires: [{ name: 'raises', message: 'Use pytest.raises to check a ValueError.' }],
    mutants: [
      {
        description: 'returns -1 for text instead of raising',
        files: {
          'ages.py': mutate(
            ages,
            'raise ValueError(f"age must be a whole number, got {text!r}") from None',
            'return -1',
          ),
        },
      },
      {
        description: 'accepts negative ages',
        files: { 'ages.py': mutate(ages, 'if not 0 <= age <= 150:', 'if age > 150:') },
      },
      {
        description: 'rejects the maximum age of 150',
        files: { 'ages.py': mutate(ages, 'age <= 150', 'age < 150') },
      },
    ],
    starter: py`
      import pytest
      from ages import parse_age


      def test_parses_a_number():
          assert parse_age("42") == 42
    `,
    solution: py`
      import pytest
      from ages import parse_age


      def test_parses_whole_numbers():
          assert parse_age("42") == 42


      def test_accepts_boundaries():
          assert parse_age("0") == 0
          assert parse_age("150") == 150


      @pytest.mark.parametrize("text", ["abc", "-1", "151"])
      def test_rejects_invalid(text):
          with pytest.raises(ValueError):
              parse_age(text)
    `,
    hint: 'with pytest.raises(ValueError): parse_age("abc") passes only if the call raises. Also test 150 and -1 directly.',
    explanation:
      'A bug that returns -1 instead of raising passes any test that only checks valid input. pytest.raises turns "this must fail" into an assertion, and the boundaries catch the range mistakes.',
  },
  {
    type: 'tests',
    id: 'py-pytest-3',
    topic: 'py-pytest',
    title: 'Test a discount',
    prompt:
      'Write tests for apply_discount in pricing.py. Read its docstring carefully: the result is rounded down, and percent must be 0–100. Catch three planted bugs.',
    implementation: { 'pricing.py': pricing },
    mutants: [
      {
        description: 'rounds to the nearest cent instead of down',
        files: {
          'pricing.py': mutate(
            pricing,
            'price_cents * (100 - percent) // 100',
            'round(price_cents * (100 - percent) / 100)',
          ),
        },
      },
      {
        description: 'allows discounts above 100%',
        files: { 'pricing.py': mutate(pricing, 'if not 0 <= percent <= 100:', 'if percent < 0:') },
      },
      {
        description: 'rejects a 0% discount',
        files: { 'pricing.py': mutate(pricing, '0 <= percent', '0 < percent') },
      },
    ],
    starter: py`
      import pytest
      from pricing import apply_discount


      def test_ten_percent():
          assert apply_discount(2000, 10) == 1800
    `,
    solution: py`
      import pytest
      from pricing import apply_discount


      def test_ten_percent():
          assert apply_discount(2000, 10) == 1800


      def test_rounds_down_to_whole_cents():
          assert apply_discount(199, 50) == 99


      def test_zero_and_full_discount():
          assert apply_discount(500, 0) == 500
          assert apply_discount(500, 100) == 0


      def test_rejects_more_than_100_percent():
          with pytest.raises(ValueError):
              apply_discount(500, 101)
    `,
    hint: 'Rounding only matters when the exact result has a fraction: try a price where the discount leaves half a cent, such as 199 at 50%. Then test 0%, 100% and 101%.',
    explanation:
      'Round numbers hide rounding bugs: 2000 at 10% is exact under both rules. 199 at 50% is 99.5, which separates rounding down (99) from rounding to nearest (100).',
  },
  {
    type: 'tests',
    id: 'py-fixtures-1',
    topic: 'py-fixtures',
    title: 'One test, many cases',
    prompt:
      'Write a parametrized test for status_class in http_status.py with @pytest.mark.parametrize. Cover every class and the edges between them, plus codes that are not HTTP status codes. Catch three planted bugs.',
    implementation: { 'http_status.py': statusClass },
    requires: [{ name: 'parametrize', message: 'Use @pytest.mark.parametrize for the cases.' }],
    mutants: [
      {
        description: 'calls 299 a redirection',
        files: {
          'http_status.py': mutate(
            statusClass,
            'return names[code // 100]',
            'return "redirection" if code == 299 else names[code // 100]',
          ),
        },
      },
      {
        description: 'does not reject 600 with ValueError',
        files: { 'http_status.py': mutate(statusClass, 'code <= 599', 'code <= 600') },
      },
      {
        description: 'rejects 100',
        files: { 'http_status.py': mutate(statusClass, '100 <= code', '100 < code') },
      },
    ],
    starter: py`
      import pytest
      from http_status import status_class


      def test_success():
          assert status_class(200) == "success"
    `,
    solution: py`
      import pytest
      from http_status import status_class


      @pytest.mark.parametrize(
          "code, expected",
          [
              (100, "informational"),
              (200, "success"),
              (299, "success"),
              (301, "redirection"),
              (404, "client error"),
              (500, "server error"),
              (599, "server error"),
          ],
      )
      def test_status_class(code, expected):
          assert status_class(code) == expected


      @pytest.mark.parametrize("code", [99, 600])
      def test_rejects_non_http_codes(code):
          with pytest.raises(ValueError):
              status_class(code)
    `,
    hint: '@pytest.mark.parametrize("code, expected", [(200, "success"), ...]) runs the test once per pair. Include the first and last code of a range, such as 100, 299 and 599.',
    explanation:
      'A table of cases makes the boundaries visible at a glance, and pytest reports each case separately. 299, 100 and 600 are exactly where range bugs hide.',
  },
  {
    type: 'tests',
    id: 'py-fixtures-2',
    topic: 'py-fixtures',
    title: 'Share setup with a fixture',
    prompt:
      'Write a @pytest.fixture that returns a Cart with a few items, and use it in tests for total(), count(), adding the same sku again, and removing a missing sku. Catch three planted bugs in cart.py.',
    implementation: { 'cart.py': cart },
    requires: [{ name: 'fixture', message: 'Create the cart in a @pytest.fixture.' }],
    mutants: [
      {
        description: 'count() counts products instead of items',
        files: {
          'cart.py': mutate(
            cart,
            'return sum(quantity for _, quantity in self.items.values())',
            'return len(self.items)',
          ),
        },
      },
      {
        description: 'adding a sku again replaces its quantity',
        files: {
          'cart.py': mutate(
            cart,
            'self.items[sku][1] += quantity',
            'self.items[sku][1] = quantity',
          ),
        },
      },
      {
        description: 'remove() silently ignores unknown products',
        files: { 'cart.py': mutate(cart, 'del self.items[sku]', 'self.items.pop(sku, None)') },
      },
    ],
    starter: py`
      import pytest
      from cart import Cart


      def test_total():
          cart = Cart()
          cart.add("MUG", 1200, quantity=2)
          cart.add("CAP", 800)
          assert cart.total() == 3200
    `,
    solution: py`
      import pytest
      from cart import Cart


      @pytest.fixture
      def cart():
          cart = Cart()
          cart.add("MUG", 1200, quantity=2)
          cart.add("CAP", 800)
          return cart


      def test_total(cart):
          assert cart.total() == 3200


      def test_count_is_items_not_products(cart):
          assert cart.count() == 3


      def test_adding_again_increases_quantity(cart):
          cart.add("MUG", 1200)
          assert cart.count() == 4
          assert cart.total() == 4400


      def test_remove_unknown_raises(cart):
          with pytest.raises(KeyError):
              cart.remove("HAT")
    `,
    hint: 'A fixture is a function decorated with @pytest.fixture. Name it cart and list cart as a test parameter. Each test receives a fresh cart.',
    explanation:
      'The fixture builds the same starting state for every test, so each test only shows the behavior it checks. pytest creates a new cart per test, so one test adding items cannot break another.',
  },
  {
    type: 'tests',
    id: 'py-fixtures-3',
    topic: 'py-fixtures',
    title: 'Control the environment',
    prompt:
      'Write tests for config.py using the built-in monkeypatch fixture to set and remove environment variables. Read both docstrings. Catch four planted bugs.',
    implementation: { 'config.py': config },
    requires: [
      {
        name: 'monkeypatch',
        message: 'Use the monkeypatch fixture to change environment variables.',
      },
    ],
    mutants: [
      {
        description: 'ignores DATABASE_URL',
        files: {
          'config.py': mutate(
            config,
            'return os.environ.get("DATABASE_URL", "sqlite:///./dev.db")',
            'return "sqlite:///./dev.db"',
          ),
        },
      },
      {
        description: 'falls back to a different file',
        files: { 'config.py': mutate(config, '"sqlite:///./dev.db")', '"sqlite:///./test.db")') },
      },
      {
        description: 'only accepts lowercase values for DEBUG',
        files: { 'config.py': mutate(config, '.strip().lower()', '.strip()') },
      },
      {
        description: 'treats any non-empty DEBUG as on',
        files: {
          'config.py': mutate(
            config,
            'return os.environ.get("DEBUG", "").strip().lower() in {"1", "true", "yes"}',
            'return bool(os.environ.get("DEBUG", "").strip())',
          ),
        },
      },
    ],
    starter: py`
      import pytest
      from config import database_url, debug_enabled


      def test_reads_database_url(monkeypatch):
          monkeypatch.setenv("DATABASE_URL", "postgresql://db/app")
          assert database_url() == "postgresql://db/app"
    `,
    solution: py`
      import pytest
      from config import database_url, debug_enabled


      def test_reads_database_url(monkeypatch):
          monkeypatch.setenv("DATABASE_URL", "postgresql://db/app")
          assert database_url() == "postgresql://db/app"


      def test_falls_back_to_sqlite(monkeypatch):
          monkeypatch.delenv("DATABASE_URL", raising=False)
          assert database_url() == "sqlite:///./dev.db"


      @pytest.mark.parametrize(
          "value, expected",
          [("1", True), ("TRUE", True), ("yes", True), ("0", False), ("off", False)],
      )
      def test_debug_flag(monkeypatch, value, expected):
          monkeypatch.setenv("DEBUG", value)
          assert debug_enabled() is expected
    `,
    hint: 'monkeypatch.setenv(name, value) and monkeypatch.delenv(name, raising=False) last only for one test. Check both a value that should turn DEBUG on in capitals and one that should keep it off.',
    explanation:
      'Configuration bugs hide in defaults and in values nobody tried. monkeypatch restores the environment after each test, so tests stay independent of the machine they run on.',
  },
  {
    type: 'tests',
    id: 'py-api-tests-1',
    topic: 'py-api-tests',
    title: 'Test a todo API',
    prompt:
      'Write tests for the todo API in main.py. The client fixture sends requests to a fresh copy of the app. Check status codes and bodies for creating, reading a missing todo, and invalid input. Catch three planted bugs.',
    support: { 'conftest.py': apiConftest },
    implementation: { 'main.py': todoApi },
    mutants: [
      {
        description: 'answers 200 instead of 201 when creating',
        files: {
          'main.py': mutate(todoApi, '@app.post("/todos", status_code=201)', '@app.post("/todos")'),
        },
      },
      {
        description: 'returns 200 with null for a missing todo',
        files: {
          'main.py': mutate(
            todoApi,
            '    if todo_id not in todos:\n        raise HTTPException(status_code=404, detail="Todo not found")\n    return todos[todo_id]',
            '    return todos.get(todo_id)',
          ),
        },
      },
      {
        description: 'accepts an empty title',
        files: { 'main.py': mutate(todoApi, 'title: str = Field(min_length=1)', 'title: str') },
      },
    ],
    starter: py`
      def test_create(client):
          response = client.post("/todos", json={"title": "Ship it"})
          assert response.json()["title"] == "Ship it"
    `,
    solution: py`
      def test_create_returns_201(client):
          response = client.post("/todos", json={"title": "Ship it"})
          assert response.status_code == 201
          assert response.json() == {"id": 1, "title": "Ship it", "done": False}


      def test_read_missing_is_404(client):
          response = client.get("/todos/999")
          assert response.status_code == 404
          assert response.json() == {"detail": "Todo not found"}


      def test_empty_title_is_rejected(client):
          assert client.post("/todos", json={"title": ""}).status_code == 422
    `,
    hint: 'Assert response.status_code in every test. The starter checks the body but would pass with any status.',
    explanation:
      'Clients branch on the status code, so a test that only reads the JSON misses wrong codes. Unhappy paths, such as a missing id or an empty title, are where APIs most often break.',
  },
  {
    type: 'tests',
    id: 'py-api-tests-2',
    topic: 'py-api-tests',
    title: 'Test authentication',
    prompt:
      'Write tests for the reports API in main.py. key-ada is an admin and key-bob a viewer. Check missing and unknown keys (401), a viewer deleting (403), and allowed requests. Catch three planted bugs.',
    support: { 'conftest.py': apiConftest },
    implementation: { 'main.py': reportsApi },
    mutants: [
      {
        description: 'answers 403 when the key is missing',
        files: {
          'main.py': mutate(
            reportsApi,
            '    user = API_KEYS.get(x_api_key) if x_api_key else None\n    if user is None:',
            '    if not x_api_key:\n        raise HTTPException(status_code=403, detail="Forbidden")\n    user = API_KEYS.get(x_api_key)\n    if user is None:',
          ),
        },
      },
      {
        description: 'lets viewers delete reports',
        files: {
          'main.py': mutate(
            reportsApi,
            'if user["role"] != "admin":',
            'if user["role"] not in {"admin", "viewer"}:',
          ),
        },
      },
      {
        description: 'treats any unknown key as a viewer',
        files: {
          'main.py': mutate(
            reportsApi,
            'user = API_KEYS.get(x_api_key) if x_api_key else None',
            'user = API_KEYS.get(x_api_key, {"user": "guest", "role": "viewer"}) if x_api_key else None',
          ),
        },
      },
    ],
    starter: py`
      ADA = {"X-API-Key": "key-ada"}
      BOB = {"X-API-Key": "key-bob"}


      def test_viewer_can_read(client):
          assert client.get("/reports", headers=BOB).status_code == 200
    `,
    solution: py`
      ADA = {"X-API-Key": "key-ada"}
      BOB = {"X-API-Key": "key-bob"}


      def test_missing_key_is_401(client):
          assert client.get("/reports").status_code == 401


      def test_unknown_key_is_401(client):
          assert client.get("/reports", headers={"X-API-Key": "nope"}).status_code == 401


      def test_viewer_can_read(client):
          assert client.get("/reports", headers=BOB).status_code == 200


      def test_viewer_cannot_delete(client):
          assert client.delete("/reports/1", headers=BOB).status_code == 403


      def test_admin_can_delete(client):
          assert client.delete("/reports/1", headers=ADA).status_code == 204
    `,
    hint: 'Send headers={"X-API-Key": ...} with each request. Test no key, a made-up key, the viewer and the admin, for both reading and deleting.',
    explanation:
      'Security rules need negative tests: every "who may not" case deserves its own assertion. Distinguishing 401 from 403 also tells a client whether to log in again or to stop trying.',
  },
  {
    type: 'tests',
    id: 'py-api-tests-3',
    topic: 'py-api-tests',
    title: 'Override a dependency',
    prompt:
      'Write tests for GET /greeting in main.py. Use app.dependency_overrides[get_clock] to fix the time, create your own TestClient, and clear the overrides after each test. Catch three planted bugs.',
    implementation: { 'main.py': greetingApi },
    requires: [
      { name: 'dependency_overrides', message: 'Replace get_clock with app.dependency_overrides.' },
    ],
    mutants: [
      {
        description: 'still says Good morning at 12:00',
        files: { 'main.py': mutate(greetingApi, 'if now.hour < 12:', 'if now.hour <= 12:') },
      },
      {
        description: 'still says Good afternoon at 18:00',
        files: { 'main.py': mutate(greetingApi, 'elif now.hour < 18:', 'elif now.hour <= 18:') },
      },
      {
        description: 'ignores the clock and always says Good morning',
        files: {
          'main.py': mutate(
            greetingApi,
            'return {"greeting": text}',
            'return {"greeting": "Good morning"}',
          ),
        },
      },
    ],
    starter: py`
      from datetime import datetime

      import pytest
      from fastapi.testclient import TestClient
      from main import app, get_clock

      client = TestClient(app)


      @pytest.fixture(autouse=True)
      def clear_overrides():
          yield
          app.dependency_overrides.clear()


      def test_morning():
          app.dependency_overrides[get_clock] = lambda: datetime(2026, 1, 1, 9)
          assert client.get("/greeting").json() == {"greeting": "Good morning"}
    `,
    solution: py`
      from datetime import datetime

      import pytest
      from fastapi.testclient import TestClient
      from main import app, get_clock

      client = TestClient(app)


      @pytest.fixture(autouse=True)
      def clear_overrides():
          yield
          app.dependency_overrides.clear()


      @pytest.mark.parametrize(
          "hour, minute, expected",
          [
              (9, 0, "Good morning"),
              (11, 59, "Good morning"),
              (12, 0, "Good afternoon"),
              (17, 59, "Good afternoon"),
              (18, 0, "Good evening"),
          ],
      )
      def test_greeting_by_time(hour, minute, expected):
          app.dependency_overrides[get_clock] = lambda: datetime(2026, 1, 1, hour, minute)
          assert client.get("/greeting").json() == {"greeting": expected}
    `,
    hint: 'The boundaries are 12:00 and 18:00. Set the override to datetime(2026, 1, 1, 12, 0) and datetime(2026, 1, 1, 18, 0), then check the minute before each one too.',
    explanation:
      'Overriding the clock makes time a test input. The autouse fixture runs around every test and clears overrides afterwards, so a fixed time cannot leak into the next test.',
  },
  {
    type: 'code',
    id: 'py-docker-1',
    topic: 'py-docker',
    title: 'Write a Dockerfile',
    prompt:
      'Write a Dockerfile for a FastAPI app in main.py with dependencies in requirements.txt. Start from a python:3.x-slim image, work in /app, install the requirements before copying the rest of the code so the install layer is cached, and start uvicorn or fastapi run in JSON exec form, listening on 0.0.0.0.',
    filename: 'Dockerfile',
    exports: [],
    ruleChecked: true,
    support: dockerSupport,
    starter: py`
      # Build an image for main.py. Dependencies are listed in requirements.txt.
      FROM python:3.13-slim

    `,
    solution: py`
      FROM python:3.13-slim
      WORKDIR /app
      COPY requirements.txt .
      RUN pip install --no-cache-dir -r requirements.txt
      COPY . .
      CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
    `,
    visible: {
      'test_examples.py': py`
        import re

        from conftest import exec_form


        def test_slim_python_base(instructions):
            """Starts FROM a slim Python 3 image"""
            name, args = instructions[0]
            assert name == "FROM" and re.match(r"python:3\.\d+-slim", args)


        def test_workdir(instructions):
            """Works inside /app"""
            assert ("WORKDIR", "/app") in instructions


        def test_cmd_exec_form(instructions):
            """Uses a JSON exec-form CMD"""
            cmds = [args for name, args in instructions if name == "CMD"]
            assert cmds and exec_form(cmds[-1]) is not None
      `,
    },
    hidden: {
      'test_extra.py': py`
        from conftest import exec_form, listens_on_all_interfaces


        def positions(instructions, test):
            return [i for i, (name, args) in enumerate(instructions) if test(name, args)]


        def test_requirements_installed_before_code(instructions):
            """Copies and installs requirements.txt before copying the code"""
            copy_reqs = positions(instructions, lambda n, a: n == "COPY" and a.split()[0] == "requirements.txt")
            install = positions(instructions, lambda n, a: n == "RUN" and "pip install" in a and "-r requirements.txt" in a)
            copy_all = positions(instructions, lambda n, a: n == "COPY" and a.split()[0] in {".", "./"})
            assert copy_reqs and install and copy_all
            assert copy_reqs[0] < install[0] < copy_all[0]


        def test_no_pip_cache(instructions):
            """Skips the pip download cache to keep the image small"""
            assert any("--no-cache-dir" in a for n, a in instructions if n == "RUN" and "pip install" in a)


        def test_listens_publicly(instructions):
            """The server binds 0.0.0.0 so the published port can reach it"""
            argv = exec_form([a for n, a in instructions if n == "CMD"][-1])
            assert argv and listens_on_all_interfaces(argv)
      `,
    },
    hint: 'Order the layers from least to most often changed: FROM, WORKDIR, COPY requirements.txt ., RUN pip install --no-cache-dir -r requirements.txt, COPY . ., then CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"].',
    explanation:
      'Docker reuses a cached layer until one of its inputs changes. Copying only requirements.txt first means editing main.py reuses the slow install layer. 127.0.0.1 inside a container is unreachable from outside, so the server must bind 0.0.0.0.',
  },
  {
    type: 'code',
    id: 'py-docker-2',
    topic: 'py-docker',
    title: 'Keep the build context clean',
    prompt:
      'Write a .dockerignore that leaves out .git, .venv, .env, .pytest_cache and every __pycache__ folder, at any depth. Keep the app code, requirements.txt and .env.example (it documents settings without secrets).',
    filename: '.dockerignore',
    exports: [],
    ruleChecked: true,
    support: dockerSupport,
    starter: py`
      # One pattern per line. Paths are relative to the build context.
      .git
    `,
    solution: py`
      .git
      .venv
      .env
      .pytest_cache
      **/__pycache__
    `,
    visible: {
      'test_examples.py': py`
        def test_excludes_tooling(ignored):
            """Leaves out Git history and the virtual environment"""
            assert ignored(".git/HEAD")
            assert ignored(".venv/bin/python")


        def test_keeps_the_app(ignored):
            """Keeps the code and requirements"""
            assert not ignored("main.py")
            assert not ignored("requirements.txt")
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_excludes_secrets(ignored):
            """Leaves out .env"""
            assert ignored(".env")


        def test_keeps_env_example(ignored):
            """Keeps .env.example"""
            assert not ignored(".env.example")


        def test_excludes_caches_at_any_depth(ignored):
            """Leaves out __pycache__ folders anywhere, not only at the top"""
            assert ignored("__pycache__/main.cpython-313.pyc")
            assert ignored("app/routes/__pycache__/todos.cpython-313.pyc")
            assert ignored(".pytest_cache/v/cache/nodeids")


        def test_keeps_nested_code(ignored):
            """Keeps code inside folders"""
            assert not ignored("app/routes/todos.py")
      `,
    },
    hint: 'In .dockerignore, a plain name such as __pycache__ only matches at the top of the context. Prefix **/ to match at any depth. .env* would also hide .env.example.',
    explanation:
      'Everything not ignored is sent to the builder and can end up in an image, including secrets. Unlike .gitignore, .dockerignore patterns are anchored to the context root, so nested caches need **/.',
  },
  {
    type: 'code',
    id: 'py-docker-3',
    topic: 'py-docker',
    title: 'Ready for production',
    prompt:
      'Improve this Dockerfile: set PYTHONUNBUFFERED=1 so logs appear immediately, create a non-root user and switch to it before CMD, document port 8000 with EXPOSE, and remove the secret baked into the image. Configuration belongs in environment variables given at run time.',
    filename: 'Dockerfile',
    exports: [],
    ruleChecked: true,
    support: dockerSupport,
    starter: py`
      FROM python:3.13-slim
      WORKDIR /app
      ENV SECRET_KEY=change-me
      COPY requirements.txt .
      RUN pip install --no-cache-dir -r requirements.txt
      COPY . .
      CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
    `,
    solution: py`
      FROM python:3.13-slim
      ENV PYTHONUNBUFFERED=1
      WORKDIR /app
      COPY requirements.txt .
      RUN pip install --no-cache-dir -r requirements.txt
      COPY . .
      RUN useradd --create-home appuser
      USER appuser
      EXPOSE 8000
      CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
    `,
    visible: {
      'test_examples.py': py`
        import re


        def test_unbuffered_logs(instructions):
            """Sets PYTHONUNBUFFERED=1"""
            env = " ".join(a for n, a in instructions if n == "ENV")
            assert re.search(r"PYTHONUNBUFFERED(=|\s+)1\b", env)


        def test_non_root_user_before_cmd(instructions):
            """Switches to a non-root USER before CMD"""
            names = [n for n, _ in instructions]
            users = [i for i, (n, a) in enumerate(instructions) if n == "USER" and a.split(":")[0] not in {"root", "0"}]
            assert users and "CMD" in names and users[-1] < names.index("CMD")
      `,
    },
    hidden: {
      'test_extra.py': py`
        import re

        from conftest import exec_form, listens_on_all_interfaces

        SECRET_NAME = re.compile(r"(SECRET|PASSWORD|TOKEN|API_KEY|PRIVATE_KEY)", re.I)


        def test_no_secrets_in_image(instructions):
            """Does not bake secrets into ENV or ARG"""
            for name, args in instructions:
                if name in {"ENV", "ARG"}:
                    assert not SECRET_NAME.search(args), f"{name} {args}"


        def test_does_not_copy_env_file(instructions):
            """Does not COPY a .env file"""
            assert not any(n in {"COPY", "ADD"} and ".env" in a.split()[:-1] for n, a in instructions)


        def test_exposes_port(instructions):
            """Documents port 8000"""
            assert any(n == "EXPOSE" and "8000" in a.split() for n, a in instructions)


        def test_user_exists(instructions):
            """Creates the named user, or uses a numeric id"""
            user = [a for n, a in instructions if n == "USER"][-1].split(":")[0]
            created = any(n == "RUN" and re.search(r"\b(useradd|adduser)\b", a) and user in a for n, a in instructions)
            assert user.isdigit() or created


        def test_still_serves_publicly(instructions):
            """Keeps an exec-form CMD that binds 0.0.0.0"""
            argv = exec_form([a for n, a in instructions if n == "CMD"][-1])
            assert argv and listens_on_all_interfaces(argv)
      `,
    },
    hint: 'Add ENV PYTHONUNBUFFERED=1, RUN useradd --create-home appuser, USER appuser and EXPOSE 8000, and delete the SECRET_KEY line. Pass secrets at run time with docker run -e or --env-file.',
    explanation:
      'Anyone who can pull an image can read its ENV values and layers, so secrets must come from the runtime environment. A non-root user limits the damage of a compromised process, and unbuffered output makes container logs appear in real time.',
  },
];
