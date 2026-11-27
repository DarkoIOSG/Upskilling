import type { PyQuestion } from '../lib/python-types';
import { apiConftest, py } from './python-support';

const api = { filename: 'main.py', exports: ['app'], support: { 'conftest.py': apiConftest } };

// FastAPI exercises. Tests use the client fixture from conftest.py, which
// imports a fresh copy of main.py for every test.
export const apiQuestions: PyQuestion[] = [
  {
    type: 'code',
    id: 'py-routes-1',
    topic: 'py-routes',
    title: 'Your first endpoints',
    prompt:
      'Create a FastAPI app with GET /health returning {"status": "ok"} and GET /greet/{name} returning {"message": "Hello, <name>!"}.',
    ...api,
    starter: py`
      from fastapi import FastAPI

      app = FastAPI()


      @app.get("/health")
      def health():
          ...
    `,
    solution: py`
      from fastapi import FastAPI

      app = FastAPI()


      @app.get("/health")
      def health():
          return {"status": "ok"}


      @app.get("/greet/{name}")
      def greet(name: str):
          return {"message": f"Hello, {name}!"}
    `,
    visible: {
      'test_examples.py': py`
        def test_health(client):
            """GET /health returns ok"""
            response = client.get("/health")
            assert response.status_code == 200
            assert response.json() == {"status": "ok"}


        def test_greet(client):
            """GET /greet/{name} uses the path value"""
            assert client.get("/greet/Ada").json() == {"message": "Hello, Ada!"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_json_content_type(client):
            """Responds with JSON"""
            assert client.get("/health").headers["content-type"] == "application/json"


        def test_decoded_path(client):
            """Decodes spaces in the path"""
            assert client.get("/greet/Grace%20Hopper").json() == {"message": "Hello, Grace Hopper!"}


        def test_wrong_method(client):
            """POST /health is not allowed"""
            assert client.post("/health").status_code == 405
      `,
    },
    hint: 'A path parameter appears in the route as {name} and as a function parameter with the same name. Return a dict; FastAPI turns it into JSON.',
    explanation:
      'The decorator ties a method and path to a function. Path values arrive already decoded, and FastAPI answers 405 Method Not Allowed for a known path with an unsupported method.',
  },
  {
    type: 'code',
    id: 'py-routes-2',
    topic: 'py-routes',
    title: 'Typed parameters',
    prompt:
      'Create GET /convert/{value}, where value is a float and the required query parameter unit is either "c_to_f" or "f_to_c". Return {"input": value, "unit": unit, "result": ...} with the result rounded to 1 decimal place. Invalid values should get FastAPI\'s automatic 422.',
    ...api,
    starter: py`
      from typing import Literal

      from fastapi import FastAPI

      app = FastAPI()
    `,
    solution: py`
      from typing import Literal

      from fastapi import FastAPI

      app = FastAPI()


      @app.get("/convert/{value}")
      def convert(value: float, unit: Literal["c_to_f", "f_to_c"]):
          if unit == "c_to_f":
              result = value * 9 / 5 + 32
          else:
              result = (value - 32) * 5 / 9
          return {"input": value, "unit": unit, "result": round(result, 1)}
    `,
    visible: {
      'test_examples.py': py`
        def test_celsius_to_fahrenheit(client):
            """Converts 100 °C to 212 °F"""
            response = client.get("/convert/100", params={"unit": "c_to_f"})
            assert response.status_code == 200
            assert response.json() == {"input": 100.0, "unit": "c_to_f", "result": 212.0}


        def test_unit_is_required(client):
            """A missing unit is a validation error"""
            assert client.get("/convert/100").status_code == 422
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest


        @pytest.mark.parametrize(
            "value, unit, result",
            [("212", "f_to_c", 100.0), ("-40", "c_to_f", -40.0), ("36.6", "c_to_f", 97.9)],
        )
        def test_conversions(client, value, unit, result):
            """Converts in both directions and rounds"""
            assert client.get(f"/convert/{value}", params={"unit": unit}).json()["result"] == result


        @pytest.mark.parametrize("path", ["/convert/abc?unit=c_to_f", "/convert/10?unit=kelvin"])
        def test_invalid_input(client, path):
            """Rejects a non-number and an unknown unit"""
            assert client.get(path).status_code == 422
      `,
    },
    hint: 'A parameter that is not in the path is read from the query string. With no default value it is required. Literal["c_to_f", "f_to_c"] allows only those two strings.',
    explanation:
      'Type hints do the input work: float converts "36.6" and rejects "abc", Literal rejects unknown units, and a parameter without a default is required. All of these produce a 422 with details, before your function runs.',
  },
  {
    type: 'code',
    id: 'py-routes-3',
    topic: 'py-routes',
    title: 'Paginate a list',
    prompt:
      'Create GET /items that returns {"items": [...], "total": 50, "limit": ..., "offset": ...} from the ITEMS list. limit defaults to 10 and must be 1–20; offset defaults to 0 and cannot be negative. An offset past the end returns an empty list.',
    ...api,
    starter: py`
      from typing import Annotated

      from fastapi import FastAPI, Query

      app = FastAPI()
      ITEMS = [f"item-{number}" for number in range(1, 51)]
    `,
    solution: py`
      from typing import Annotated

      from fastapi import FastAPI, Query

      app = FastAPI()
      ITEMS = [f"item-{number}" for number in range(1, 51)]


      @app.get("/items")
      def list_items(
          limit: Annotated[int, Query(ge=1, le=20)] = 10,
          offset: Annotated[int, Query(ge=0)] = 0,
      ):
          return {
              "items": ITEMS[offset : offset + limit],
              "total": len(ITEMS),
              "limit": limit,
              "offset": offset,
          }
    `,
    visible: {
      'test_examples.py': py`
        def test_first_page(client):
            """Returns the first 10 items by default"""
            body = client.get("/items").json()
            assert body["items"] == [f"item-{n}" for n in range(1, 11)]
            assert (body["total"], body["limit"], body["offset"]) == (50, 10, 0)


        def test_offset(client):
            """Skips offset items and returns limit items"""
            body = client.get("/items", params={"limit": 5, "offset": 10}).json()
            assert body["items"] == ["item-11", "item-12", "item-13", "item-14", "item-15"]
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest


        @pytest.mark.parametrize("params", [{"limit": 0}, {"limit": 21}, {"offset": -1}, {"limit": "ten"}])
        def test_rejects_out_of_range(client, params):
            """Rejects limits outside 1–20 and negative offsets"""
            assert client.get("/items", params=params).status_code == 422


        def test_last_page(client):
            """Returns the remaining items near the end"""
            assert client.get("/items", params={"offset": 48}).json()["items"] == ["item-49", "item-50"]


        def test_past_the_end(client):
            """Returns an empty page past the end"""
            response = client.get("/items", params={"offset": 100})
            assert response.status_code == 200
            assert response.json()["items"] == []
      `,
    },
    hint: 'Annotated[int, Query(ge=1, le=20)] = 10 declares a constrained query parameter with a default. Slicing past the end of a list returns [].',
    explanation:
      'Query constraints reject bad paging before your code runs, which protects the server from huge pages. Returning total, limit and offset lets clients build the next request.',
  },
  {
    type: 'code',
    id: 'py-bodies-1',
    topic: 'py-bodies',
    title: 'Create a todo',
    prompt:
      'Create POST /todos that accepts {"title": ...} (1–100 characters) and responds 201 with {"id": ..., "title": ..., "done": false}. Ids start at 1. Also create GET /todos that lists the todos. Store them in the todos list.',
    ...api,
    starter: py`
      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      todos: list[dict] = []


      class TodoCreate(BaseModel):
          title: str
    `,
    solution: py`
      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      todos: list[dict] = []


      class TodoCreate(BaseModel):
          title: str = Field(min_length=1, max_length=100)


      @app.post("/todos", status_code=201)
      def create_todo(todo: TodoCreate):
          item = {"id": len(todos) + 1, "title": todo.title, "done": False}
          todos.append(item)
          return item


      @app.get("/todos")
      def list_todos():
          return todos
    `,
    visible: {
      'test_examples.py': py`
        def test_create(client):
            """Creates a todo with 201 Created"""
            response = client.post("/todos", json={"title": "Write tests"})
            assert response.status_code == 201
            assert response.json() == {"id": 1, "title": "Write tests", "done": False}


        def test_list(client):
            """Lists created todos"""
            client.post("/todos", json={"title": "Write tests"})
            assert client.get("/todos").json() == [{"id": 1, "title": "Write tests", "done": False}]
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest


        @pytest.mark.parametrize("body", [{"title": ""}, {}, {"title": "x" * 101}, {"title": None}])
        def test_invalid_body(client, body):
            """Rejects empty, missing, too long and null titles"""
            assert client.post("/todos", json=body).status_code == 422


        def test_ids_increase(client):
            """Gives each todo the next id"""
            client.post("/todos", json={"title": "First"})
            assert client.post("/todos", json={"title": "Second"}).json()["id"] == 2


        def test_client_cannot_set_done(client):
            """New todos always start not done"""
            assert client.post("/todos", json={"title": "Sneaky", "done": True}).json()["done"] is False
      `,
    },
    hint: 'A parameter typed as a Pydantic model is read from the JSON body. Add status_code=201 to the decorator.',
    explanation:
      'The body model validates input before your function runs, and only declared fields are used, so a client cannot set done on creation. 201 Created tells clients a new resource exists.',
  },
  {
    type: 'code',
    id: 'py-bodies-2',
    topic: 'py-bodies',
    title: 'Never return the password',
    prompt:
      'Create POST /users that accepts username (at least 3 characters) and password (at least 8). Store a password_hash, never the plain password, and respond 201 with only {"id", "username"}. GET /users lists users with the same safe fields.',
    ...api,
    starter: py`
      import hashlib

      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      users: list[dict] = []


      class UserIn(BaseModel):
          username: str = Field(min_length=3)
          password: str = Field(min_length=8)


      @app.post("/users", status_code=201)
      def create_user(user: UserIn):
          record = {"id": len(users) + 1, **user.model_dump()}
          users.append(record)
          return record
    `,
    solution: py`
      import hashlib

      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      users: list[dict] = []


      class UserIn(BaseModel):
          username: str = Field(min_length=3)
          password: str = Field(min_length=8)


      class UserOut(BaseModel):
          id: int
          username: str


      @app.post("/users", status_code=201, response_model=UserOut)
      def create_user(user: UserIn):
          record = {
              "id": len(users) + 1,
              "username": user.username,
              # Illustration only: real apps use a slow password hash such as argon2.
              "password_hash": hashlib.sha256(user.password.encode()).hexdigest(),
          }
          users.append(record)
          return record


      @app.get("/users", response_model=list[UserOut])
      def list_users():
          return users
    `,
    visible: {
      'test_examples.py': py`
        def test_create_hides_password(client):
            """Responds with only id and username"""
            response = client.post("/users", json={"username": "ada", "password": "correct-horse"})
            assert response.status_code == 201
            assert response.json() == {"id": 1, "username": "ada"}


        def test_short_password(client):
            """Rejects a password under 8 characters"""
            assert client.post("/users", json={"username": "ada", "password": "short"}).status_code == 422
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_list_is_safe(client):
            """GET /users never includes password fields"""
            client.post("/users", json={"username": "ada", "password": "correct-horse"})
            assert client.get("/users").json() == [{"id": 1, "username": "ada"}]


        def test_plain_password_not_stored(client, app_module):
            """Stores a hash, never the plain password"""
            client.post("/users", json={"username": "ada", "password": "correct-horse"})
            assert app_module.users and "correct-horse" not in str(app_module.users)
      `,
    },
    hint: 'Declare a UserOut model with only safe fields and pass response_model=UserOut to the decorator. FastAPI filters the return value through it. Use list[UserOut] for the list.',
    explanation:
      'response_model filters output even when the returned dict has extra keys, so a hash cannot leak by accident. sha256 is used here only to keep the exercise small; real systems use a slow, salted password hash such as argon2 or bcrypt.',
  },
  {
    type: 'code',
    id: 'py-bodies-3',
    topic: 'py-bodies',
    title: 'Partial updates',
    prompt:
      'Create PATCH /todos/{todo_id} that accepts an optional title (at least 1 character) and an optional done flag. Change only the fields the client sends, and return the updated todo.',
    ...api,
    starter: py`
      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      todos = {1: {"id": 1, "title": "Write tests", "done": False}}
    `,
    solution: py`
      from fastapi import FastAPI
      from pydantic import BaseModel, Field

      app = FastAPI()
      todos = {1: {"id": 1, "title": "Write tests", "done": False}}


      class TodoUpdate(BaseModel):
          title: str | None = Field(default=None, min_length=1)
          done: bool | None = None


      @app.patch("/todos/{todo_id}")
      def update_todo(todo_id: int, changes: TodoUpdate):
          todo = todos[todo_id]
          todo.update(changes.model_dump(exclude_unset=True))
          return todo
    `,
    visible: {
      'test_examples.py': py`
        def test_mark_done(client):
            """Changes done and keeps the title"""
            response = client.patch("/todos/1", json={"done": True})
            assert response.status_code == 200
            assert response.json() == {"id": 1, "title": "Write tests", "done": True}
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_rename_keeps_done(client):
            """Changes the title and leaves done as it was"""
            assert client.patch("/todos/1", json={"title": "Ship it"}).json() == {
                "id": 1,
                "title": "Ship it",
                "done": False,
            }


        def test_empty_patch(client):
            """An empty body changes nothing"""
            assert client.patch("/todos/1", json={}).json() == {"id": 1, "title": "Write tests", "done": False}


        def test_invalid_values(client):
            """Validates the fields that are sent"""
            assert client.patch("/todos/1", json={"title": ""}).status_code == 422
            assert client.patch("/todos/1", json={"done": "maybe"}).status_code == 422
      `,
    },
    hint: 'Give every field a default of None, then use changes.model_dump(exclude_unset=True): it includes only the fields present in the request.',
    explanation:
      'PATCH means "change what I send". exclude_unset distinguishes a field the client omitted from one it sent, so an update to title does not overwrite done with None.',
  },
  {
    type: 'code',
    id: 'py-api-errors-1',
    topic: 'py-api-errors',
    title: 'Not found means 404',
    prompt:
      'Create GET /todos/{todo_id}, which returns the todo or 404 with {"detail": "Todo not found"}, and DELETE /todos/{todo_id}, which removes it with 204 No Content or answers 404 for a missing id.',
    ...api,
    starter: py`
      from fastapi import FastAPI, HTTPException

      app = FastAPI()
      todos = {
          1: {"id": 1, "title": "Learn HTTP", "done": True},
          2: {"id": 2, "title": "Write tests", "done": False},
      }


      @app.get("/todos/{todo_id}")
      def read_todo(todo_id: int):
          return todos.get(todo_id)
    `,
    solution: py`
      from fastapi import FastAPI, HTTPException

      app = FastAPI()
      todos = {
          1: {"id": 1, "title": "Learn HTTP", "done": True},
          2: {"id": 2, "title": "Write tests", "done": False},
      }


      @app.get("/todos/{todo_id}")
      def read_todo(todo_id: int):
          if todo_id not in todos:
              raise HTTPException(status_code=404, detail="Todo not found")
          return todos[todo_id]


      @app.delete("/todos/{todo_id}", status_code=204)
      def delete_todo(todo_id: int):
          if todos.pop(todo_id, None) is None:
              raise HTTPException(status_code=404, detail="Todo not found")
    `,
    visible: {
      'test_examples.py': py`
        def test_read(client):
            """Returns an existing todo"""
            assert client.get("/todos/1").json()["title"] == "Learn HTTP"


        def test_missing(client):
            """Returns 404 for an unknown id"""
            response = client.get("/todos/99")
            assert response.status_code == 404
            assert response.json() == {"detail": "Todo not found"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_delete(client):
            """Deletes with 204 and an empty body"""
            response = client.delete("/todos/2")
            assert response.status_code == 204
            assert response.content == b""
            assert client.get("/todos/2").status_code == 404


        def test_delete_missing(client):
            """Deleting an unknown id is a 404"""
            assert client.delete("/todos/99").status_code == 404


        def test_delete_twice(client):
            """The second delete of the same id is a 404"""
            client.delete("/todos/1")
            assert client.delete("/todos/1").status_code == 404
      `,
    },
    hint: 'raise HTTPException(status_code=404, detail="Todo not found") stops the request. For DELETE, add status_code=204 and return nothing.',
    explanation:
      'Returning null with 200 tells clients the request succeeded. Raising HTTPException sends the right status with a consistent {"detail": ...} body, and 204 signals success with no body to read.',
  },
  {
    type: 'code',
    id: 'py-api-errors-2',
    topic: 'py-api-errors',
    title: 'Duplicates are conflicts',
    prompt:
      'Create POST /users that accepts {"username": ...} (at least 3 characters) and responds 201 with {"id", "username"}. If the username is already taken, ignoring case, respond 409 with {"detail": "Username already taken"} and store nothing.',
    ...api,
    starter: py`
      from fastapi import FastAPI, HTTPException
      from pydantic import BaseModel, Field

      app = FastAPI()
      users: list[dict] = []


      class UserIn(BaseModel):
          username: str = Field(min_length=3)
    `,
    solution: py`
      from fastapi import FastAPI, HTTPException
      from pydantic import BaseModel, Field

      app = FastAPI()
      users: list[dict] = []


      class UserIn(BaseModel):
          username: str = Field(min_length=3)


      @app.post("/users", status_code=201)
      def create_user(user: UserIn):
          if any(u["username"].lower() == user.username.lower() for u in users):
              raise HTTPException(status_code=409, detail="Username already taken")
          record = {"id": len(users) + 1, "username": user.username}
          users.append(record)
          return record
    `,
    visible: {
      'test_examples.py': py`
        def test_create(client):
            """Creates a user"""
            response = client.post("/users", json={"username": "ada"})
            assert response.status_code == 201
            assert response.json() == {"id": 1, "username": "ada"}


        def test_duplicate(client):
            """A duplicate username is a 409 conflict"""
            client.post("/users", json={"username": "ada"})
            response = client.post("/users", json={"username": "ada"})
            assert response.status_code == 409
            assert response.json() == {"detail": "Username already taken"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_ignores_case(client):
            """Treats Ada and ada as the same username"""
            client.post("/users", json={"username": "ada"})
            assert client.post("/users", json={"username": "Ada"}).status_code == 409


        def test_conflict_stores_nothing(client):
            """A rejected request does not use up an id"""
            client.post("/users", json={"username": "ada"})
            client.post("/users", json={"username": "ADA"})
            assert client.post("/users", json={"username": "bob"}).json() == {"id": 2, "username": "bob"}


        def test_validation_still_applies(client):
            """Short usernames are still a 422"""
            assert client.post("/users", json={"username": "al"}).status_code == 422
      `,
    },
    hint: 'Check for an existing username before creating the record, comparing .lower() values, and raise HTTPException(status_code=409, ...).',
    explanation:
      '409 Conflict means the request is valid on its own but clashes with current state. 422 would wrongly suggest the input itself is malformed. Checking before writing keeps a failed request free of side effects.',
  },
  {
    type: 'code',
    id: 'py-api-errors-3',
    topic: 'py-api-errors',
    title: 'Translate domain errors',
    prompt:
      'Create POST /orders that accepts {"sku", "quantity"} (quantity at least 1), calls inventory.reserve(sku, quantity) and responds 201 with {"sku", "quantity", "remaining"}. Register exception handlers: UnknownProduct → 404 {"error": "unknown_product", "detail": str(exc)} and OutOfStock → 409 {"error": "out_of_stock", "detail": str(exc)}.',
    ...api,
    support: {
      'conftest.py': apiConftest,
      'inventory.py': py`
        """The domain layer: business rules with no HTTP details."""


        class UnknownProduct(Exception):
            def __init__(self, sku: str):
                super().__init__(f"No product with SKU {sku}")
                self.sku = sku


        class OutOfStock(Exception):
            def __init__(self, sku: str, available: int):
                super().__init__(f"Only {available} left")
                self.sku = sku
                self.available = available


        STOCK = {"MUG": 3, "CAP": 0}


        def reserve(sku: str, quantity: int) -> int:
            """Reserve stock and return how many are left."""
            if sku not in STOCK:
                raise UnknownProduct(sku)
            if quantity > STOCK[sku]:
                raise OutOfStock(sku, STOCK[sku])
            STOCK[sku] -= quantity
            return STOCK[sku]
      `,
    },
    starter: py`
      from fastapi import FastAPI, Request
      from fastapi.responses import JSONResponse
      from pydantic import BaseModel, Field

      import inventory

      app = FastAPI()


      class OrderIn(BaseModel):
          sku: str
          quantity: int = Field(ge=1)
    `,
    solution: py`
      from fastapi import FastAPI, Request
      from fastapi.responses import JSONResponse
      from pydantic import BaseModel, Field

      import inventory

      app = FastAPI()


      class OrderIn(BaseModel):
          sku: str
          quantity: int = Field(ge=1)


      @app.exception_handler(inventory.UnknownProduct)
      def unknown_product(request: Request, exc: inventory.UnknownProduct):
          return JSONResponse(status_code=404, content={"error": "unknown_product", "detail": str(exc)})


      @app.exception_handler(inventory.OutOfStock)
      def out_of_stock(request: Request, exc: inventory.OutOfStock):
          return JSONResponse(status_code=409, content={"error": "out_of_stock", "detail": str(exc)})


      @app.post("/orders", status_code=201)
      def place_order(order: OrderIn):
          remaining = inventory.reserve(order.sku, order.quantity)
          return {"sku": order.sku, "quantity": order.quantity, "remaining": remaining}
    `,
    visible: {
      'test_examples.py': py`
        def test_order(client):
            """Reserves stock and reports what is left"""
            response = client.post("/orders", json={"sku": "MUG", "quantity": 2})
            assert response.status_code == 201
            assert response.json() == {"sku": "MUG", "quantity": 2, "remaining": 1}


        def test_unknown_product(client):
            """Turns UnknownProduct into a 404"""
            response = client.post("/orders", json={"sku": "HAT", "quantity": 1})
            assert response.status_code == 404
            assert response.json() == {"error": "unknown_product", "detail": "No product with SKU HAT"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_out_of_stock(client):
            """Turns OutOfStock into a 409"""
            response = client.post("/orders", json={"sku": "CAP", "quantity": 1})
            assert response.status_code == 409
            assert response.json() == {"error": "out_of_stock", "detail": "Only 0 left"}


        def test_stock_runs_out(client):
            """A second order sees the reduced stock"""
            client.post("/orders", json={"sku": "MUG", "quantity": 2})
            assert client.post("/orders", json={"sku": "MUG", "quantity": 2}).json() == {
                "error": "out_of_stock",
                "detail": "Only 1 left",
            }


        def test_quantity_validation(client):
            """Quantity below 1 is a 422"""
            assert client.post("/orders", json={"sku": "MUG", "quantity": 0}).status_code == 422
      `,
    },
    hint: 'Decorate a function with @app.exception_handler(inventory.OutOfStock); it receives (request, exc) and returns a JSONResponse(status_code=..., content=...).',
    explanation:
      'The inventory module knows nothing about HTTP, so it can be reused from a CLI or a worker. The API translates each domain error once, giving every route the same error shape without repeating try/except.',
  },
  {
    type: 'code',
    id: 'py-depends-1',
    topic: 'py-depends',
    title: 'Shared pagination',
    prompt:
      'Write a pagination dependency that reads limit (1–50, default 10) and offset (≥ 0, default 0) from the query string and returns {"limit": ..., "offset": ...}. Use it with Depends in both GET /books and GET /authors, which return the matching slice of their list.',
    ...api,
    exports: ['app', 'pagination'],
    starter: py`
      from typing import Annotated

      from fastapi import Depends, FastAPI, Query

      app = FastAPI()
      BOOKS = [f"book-{n}" for n in range(1, 31)]
      AUTHORS = [f"author-{n}" for n in range(1, 13)]


      def pagination():
          ...
    `,
    solution: py`
      from typing import Annotated

      from fastapi import Depends, FastAPI, Query

      app = FastAPI()
      BOOKS = [f"book-{n}" for n in range(1, 31)]
      AUTHORS = [f"author-{n}" for n in range(1, 13)]


      def pagination(
          limit: Annotated[int, Query(ge=1, le=50)] = 10,
          offset: Annotated[int, Query(ge=0)] = 0,
      ) -> dict:
          return {"limit": limit, "offset": offset}


      Page = Annotated[dict, Depends(pagination)]


      @app.get("/books")
      def list_books(page: Page):
          start = page["offset"]
          return BOOKS[start : start + page["limit"]]


      @app.get("/authors")
      def list_authors(page: Page):
          start = page["offset"]
          return AUTHORS[start : start + page["limit"]]
    `,
    visible: {
      'test_examples.py': py`
        def test_books_default_page(client):
            """GET /books returns 10 books by default"""
            assert client.get("/books").json() == [f"book-{n}" for n in range(1, 11)]


        def test_authors_page(client):
            """GET /authors uses limit and offset"""
            assert client.get("/authors", params={"limit": 5, "offset": 10}).json() == ["author-11", "author-12"]
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest


        @pytest.mark.parametrize("path", ["/books?limit=51", "/authors?offset=-1"])
        def test_validation_on_both_routes(client, path):
            """Both routes validate paging"""
            assert client.get(path).status_code == 422


        def test_routes_use_the_dependency(app_module, client):
            """Both routes get their paging from the pagination dependency"""
            app_module.app.dependency_overrides[app_module.pagination] = lambda: {"limit": 2, "offset": 1}
            assert client.get("/books").json() == ["book-2", "book-3"]
            assert client.get("/authors").json() == ["author-2", "author-3"]
      `,
    },
    hint: 'Move the Query parameters into pagination(), then give each route a parameter such as page: Annotated[dict, Depends(pagination)].',
    explanation:
      'A dependency declares its own parameters, so the validation rules live once and every route that depends on it gets them. Because routes ask for pagination instead of reading the query directly, a test can override it.',
  },
  {
    type: 'code',
    id: 'py-depends-2',
    topic: 'py-depends',
    title: 'Who are you, and may you?',
    prompt:
      'Write current_user, a dependency that reads the X-API-Key header and returns the matching user from API_KEYS, or raises 401 when the key is missing or unknown. Write require_admin, which depends on current_user and raises 403 for non-admins. GET /reports needs any user; DELETE /reports/{report_id} needs an admin and returns 204.',
    ...api,
    starter: py`
      from typing import Annotated

      from fastapi import Depends, FastAPI, Header, HTTPException

      app = FastAPI()
      API_KEYS = {
          "key-ada": {"user": "ada", "role": "admin"},
          "key-bob": {"user": "bob", "role": "viewer"},
      }
      REPORTS = {1: "Q1 revenue", 2: "Q2 revenue"}
    `,
    solution: py`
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
    `,
    visible: {
      'test_examples.py': py`
        def test_missing_key(client):
            """No key is 401 Unauthorized"""
            assert client.get("/reports").status_code == 401


        def test_viewer_can_read(client):
            """A valid key can read reports"""
            response = client.get("/reports", headers={"X-API-Key": "key-bob"})
            assert response.status_code == 200
            assert response.json()["user"] == "bob"
      `,
    },
    hidden: {
      'test_extra.py': py`
        def test_unknown_key(client):
            """An unknown key is also 401"""
            assert client.get("/reports", headers={"X-API-Key": "guess"}).status_code == 401


        def test_viewer_cannot_delete(client):
            """A valid non-admin gets 403 Forbidden"""
            assert client.delete("/reports/1", headers={"X-API-Key": "key-bob"}).status_code == 403


        def test_admin_can_delete(client):
            """An admin deletes with 204"""
            assert client.delete("/reports/1", headers={"X-API-Key": "key-ada"}).status_code == 204
            assert client.get("/reports", headers={"X-API-Key": "key-ada"}).json()["reports"] == ["Q2 revenue"]


        def test_delete_requires_a_key(client):
            """Deleting without a key is 401, not 403"""
            assert client.delete("/reports/1").status_code == 401
      `,
    },
    hint: 'A parameter x_api_key: Annotated[str | None, Header()] = None reads the X-API-Key header. require_admin can itself take user: Annotated[dict, Depends(current_user)].',
    explanation:
      '401 means "we do not know who you are"; 403 means "we know, and the answer is no". Chaining require_admin on current_user means the admin check never runs for anonymous requests, which correctly stay 401.',
  },
  {
    type: 'code',
    id: 'py-depends-3',
    topic: 'py-depends',
    title: 'Inject the clock',
    prompt:
      'Create GET /greeting that returns {"greeting": "Good morning"} before 12:00, "Good afternoon" before 18:00, and "Good evening" otherwise. Get the current time through a get_clock dependency, not by calling datetime.now() in the route, so tests can override it.',
    ...api,
    exports: ['app', 'get_clock'],
    starter: py`
      from datetime import datetime
      from typing import Annotated

      from fastapi import Depends, FastAPI

      app = FastAPI()


      def get_clock() -> datetime:
          return datetime.now()
    `,
    solution: py`
      from datetime import datetime
      from typing import Annotated

      from fastapi import Depends, FastAPI

      app = FastAPI()


      def get_clock() -> datetime:
          return datetime.now()


      @app.get("/greeting")
      def greeting(now: Annotated[datetime, Depends(get_clock)]):
          if now.hour < 12:
              text = "Good morning"
          elif now.hour < 18:
              text = "Good afternoon"
          else:
              text = "Good evening"
          return {"greeting": text}
    `,
    visible: {
      'test_examples.py': py`
        from datetime import datetime


        def test_morning(app_module, client):
            """Says Good morning at 9:00"""
            app_module.app.dependency_overrides[app_module.get_clock] = lambda: datetime(2026, 1, 1, 9)
            assert client.get("/greeting").json() == {"greeting": "Good morning"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        from datetime import datetime

        import pytest


        @pytest.mark.parametrize(
            "hour, minute, expected",
            [(11, 59, "Good morning"), (12, 0, "Good afternoon"), (17, 59, "Good afternoon"), (18, 0, "Good evening"), (23, 30, "Good evening")],
        )
        def test_boundaries(app_module, client, hour, minute, expected):
            """Switches greeting exactly at 12:00 and 18:00"""
            app_module.app.dependency_overrides[app_module.get_clock] = lambda: datetime(2026, 1, 1, hour, minute)
            assert client.get("/greeting").json() == {"greeting": expected}
      `,
    },
    hint: 'Add a parameter now: Annotated[datetime, Depends(get_clock)] to the route and read now.hour.',
    explanation:
      'Time, randomness and external services make tests flaky. Asking for them through a dependency gives one seam where tests can substitute a fixed value with app.dependency_overrides.',
  },
];
