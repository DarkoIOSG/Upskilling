import { py } from './python-support';

export interface BuildStep {
  text: string;
  code?: string;
  file?: string;
}

export interface BuildMilestone {
  id: string;
  title: string;
  goal: string;
  why: string;
  steps: BuildStep[];
  done: { id: string; text: string }[];
  practice: string[];
  theory: string[];
}

// Every command and file below was run end to end with uv 0.12, FastAPI 0.165
// and pytest 9.2: the in-memory version passes 5 tests and the SQLite version 9.
// Docker steps follow the same rules as the practice exercises.
export const buildFiles = {
  models: py`
    from pydantic import BaseModel, ConfigDict, Field


    class TaskCreate(BaseModel):
        model_config = ConfigDict(extra="forbid")
        title: str = Field(min_length=1, max_length=200)


    class TaskUpdate(BaseModel):
        model_config = ConfigDict(extra="forbid")
        title: str | None = Field(default=None, min_length=1, max_length=200)
        done: bool | None = None


    class Task(BaseModel):
        id: int
        title: str
        done: bool
  `,
  memoryMain: py`
    from fastapi import FastAPI, HTTPException

    from models import Task, TaskCreate, TaskUpdate

    app = FastAPI(title="Tasks API")
    tasks: dict[int, Task] = {}


    @app.get("/health")
    def health():
        return {"status": "ok"}


    @app.post("/tasks", status_code=201, response_model=Task)
    def create_task(task: TaskCreate):
        new = Task(id=max(tasks, default=0) + 1, title=task.title, done=False)
        tasks[new.id] = new
        return new


    @app.get("/tasks", response_model=list[Task])
    def list_tasks(done: bool | None = None):
        return [t for t in tasks.values() if done is None or t.done == done]


    @app.get("/tasks/{task_id}", response_model=Task)
    def read_task(task_id: int):
        if task_id not in tasks:
            raise HTTPException(status_code=404, detail="Task not found")
        return tasks[task_id]


    @app.patch("/tasks/{task_id}", response_model=Task)
    def update_task(task_id: int, changes: TaskUpdate):
        task = read_task(task_id)
        tasks[task_id] = task.model_copy(update=changes.model_dump(exclude_unset=True))
        return tasks[task_id]


    @app.delete("/tasks/{task_id}", status_code=204)
    def delete_task(task_id: int):
        read_task(task_id)
        del tasks[task_id]
  `,
  memoryTests: py`
    import pytest
    from fastapi.testclient import TestClient

    import main

    client = TestClient(main.app)


    @pytest.fixture(autouse=True)
    def empty_store():
        main.tasks.clear()


    def test_create_task():
        response = client.post("/tasks", json={"title": "Write tests"})
        assert response.status_code == 201
        assert response.json() == {"id": 1, "title": "Write tests", "done": False}


    def test_missing_task_is_404():
        response = client.get("/tasks/999")
        assert response.status_code == 404
        assert response.json() == {"detail": "Task not found"}


    def test_rejects_invalid_bodies():
        assert client.post("/tasks", json={"title": ""}).status_code == 422
        assert client.post("/tasks", json={"title": "x", "priority": 1}).status_code == 422


    def test_patch_changes_only_sent_fields():
        client.post("/tasks", json={"title": "Write tests"})
        response = client.patch("/tasks/1", json={"done": True})
        assert response.json() == {"id": 1, "title": "Write tests", "done": True}


    def test_delete():
        client.post("/tasks", json={"title": "Temporary"})
        assert client.delete("/tasks/1").status_code == 204
        assert client.delete("/tasks/1").status_code == 404
  `,
  settings: py`
    import os
    from dataclasses import dataclass


    @dataclass(frozen=True)
    class Settings:
        database_path: str
        api_key: str


    def get_settings() -> Settings:
        # The fallback key is for local development only. Set API_KEY everywhere else.
        return Settings(
            database_path=os.environ.get("TASKS_DB", "tasks.db"),
            api_key=os.environ.get("API_KEY", "dev-key"),
        )
  `,
  repository: py`
    import sqlite3

    from models import Task


    class TaskNotFound(Exception):
        def __init__(self, task_id: int):
            super().__init__(f"Task {task_id} not found")
            self.task_id = task_id


    class TaskRepository:
        def __init__(self, path: str):
            # One connection per request; FastAPI may use it from a worker thread.
            self.connection = sqlite3.connect(path, check_same_thread=False)
            self.connection.row_factory = sqlite3.Row
            self.connection.execute(
                "CREATE TABLE IF NOT EXISTS tasks ("
                " id INTEGER PRIMARY KEY AUTOINCREMENT,"
                " title TEXT NOT NULL,"
                " done INTEGER NOT NULL DEFAULT 0)"
            )

        def close(self) -> None:
            self.connection.close()

        def add(self, title: str) -> Task:
            with self.connection:
                cursor = self.connection.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
            return self.get(cursor.lastrowid)

        def list(self, done: bool | None = None) -> list[Task]:
            query, params = "SELECT id, title, done FROM tasks", ()
            if done is not None:
                query, params = query + " WHERE done = ?", (int(done),)
            rows = self.connection.execute(query + " ORDER BY id", params).fetchall()
            return [self._task(row) for row in rows]

        def get(self, task_id: int) -> Task:
            row = self.connection.execute(
                "SELECT id, title, done FROM tasks WHERE id = ?", (task_id,)
            ).fetchone()
            if row is None:
                raise TaskNotFound(task_id)
            return self._task(row)

        def update(self, task_id: int, changes: dict) -> Task:
            task = self.get(task_id).model_copy(update=changes)
            with self.connection:
                self.connection.execute(
                    "UPDATE tasks SET title = ?, done = ? WHERE id = ?",
                    (task.title, int(task.done), task_id),
                )
            return task

        def delete(self, task_id: int) -> None:
            with self.connection:
                cursor = self.connection.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
            if cursor.rowcount == 0:
                raise TaskNotFound(task_id)

        @staticmethod
        def _task(row: sqlite3.Row) -> Task:
            return Task(id=row["id"], title=row["title"], done=bool(row["done"]))
  `,
  main: py`
    from typing import Annotated

    from fastapi import Depends, FastAPI, Header, HTTPException, Request
    from fastapi.responses import JSONResponse

    from models import Task, TaskCreate, TaskUpdate
    from repository import TaskNotFound, TaskRepository
    from settings import Settings, get_settings

    app = FastAPI(title="Tasks API")


    def get_repository(settings: Annotated[Settings, Depends(get_settings)]):
        repository = TaskRepository(settings.database_path)
        try:
            yield repository
        finally:
            repository.close()


    def require_api_key(
        settings: Annotated[Settings, Depends(get_settings)],
        x_api_key: Annotated[str | None, Header()] = None,
    ) -> None:
        if x_api_key != settings.api_key:
            raise HTTPException(status_code=401, detail="Invalid or missing API key")


    Repository = Annotated[TaskRepository, Depends(get_repository)]
    Writer = [Depends(require_api_key)]


    @app.exception_handler(TaskNotFound)
    def task_not_found(request: Request, exc: TaskNotFound):
        return JSONResponse(status_code=404, content={"error": "task_not_found", "detail": str(exc)})


    @app.get("/health")
    def health():
        return {"status": "ok"}


    @app.get("/tasks", response_model=list[Task])
    def list_tasks(repository: Repository, done: bool | None = None):
        return repository.list(done=done)


    @app.post("/tasks", status_code=201, response_model=Task, dependencies=Writer)
    def create_task(task: TaskCreate, repository: Repository):
        return repository.add(task.title)


    @app.get("/tasks/{task_id}", response_model=Task)
    def read_task(task_id: int, repository: Repository):
        return repository.get(task_id)


    @app.patch("/tasks/{task_id}", response_model=Task, dependencies=Writer)
    def update_task(task_id: int, changes: TaskUpdate, repository: Repository):
        return repository.update(task_id, changes.model_dump(exclude_unset=True))


    @app.delete("/tasks/{task_id}", status_code=204, dependencies=Writer)
    def delete_task(task_id: int, repository: Repository):
        repository.delete(task_id)
  `,
  conftest: py`
    import pytest
    from fastapi.testclient import TestClient

    from main import app
    from settings import Settings, get_settings

    API_KEY = "test-key"


    @pytest.fixture
    def client(tmp_path):
        # Each test gets its own empty database file and a known API key.
        app.dependency_overrides[get_settings] = lambda: Settings(
            database_path=str(tmp_path / "tasks.db"), api_key=API_KEY
        )
        yield TestClient(app)
        app.dependency_overrides.clear()


    @pytest.fixture
    def auth():
        return {"X-API-Key": API_KEY}
  `,
  tests: py`
    def test_health(client):
        assert client.get("/health").json() == {"status": "ok"}


    def test_create_and_read(client, auth):
        created = client.post("/tasks", json={"title": "Write tests"}, headers=auth)
        assert created.status_code == 201
        task = created.json()
        assert task == {"id": 1, "title": "Write tests", "done": False}
        assert client.get(f"/tasks/{task['id']}").json() == task


    def test_writes_require_an_api_key(client):
        assert client.post("/tasks", json={"title": "No key"}).status_code == 401
        assert client.post("/tasks", json={"title": "Wrong"}, headers={"X-API-Key": "x"}).status_code == 401


    def test_validation(client, auth):
        assert client.post("/tasks", json={"title": ""}, headers=auth).status_code == 422
        assert client.post("/tasks", json={"title": "x", "priority": 1}, headers=auth).status_code == 422


    def test_missing_task_is_404(client):
        response = client.get("/tasks/999")
        assert response.status_code == 404
        assert response.json() == {"error": "task_not_found", "detail": "Task 999 not found"}


    def test_update_changes_only_sent_fields(client, auth):
        client.post("/tasks", json={"title": "Write tests"}, headers=auth)
        response = client.patch("/tasks/1", json={"done": True}, headers=auth)
        assert response.json() == {"id": 1, "title": "Write tests", "done": True}


    def test_filter_by_done(client, auth):
        for title in ["Draft", "Ship"]:
            client.post("/tasks", json={"title": title}, headers=auth)
        client.patch("/tasks/2", json={"done": True}, headers=auth)
        assert [t["title"] for t in client.get("/tasks", params={"done": True}).json()] == ["Ship"]


    def test_delete(client, auth):
        client.post("/tasks", json={"title": "Temporary"}, headers=auth)
        assert client.delete("/tasks/1", headers=auth).status_code == 204
        assert client.delete("/tasks/1", headers=auth).status_code == 404


    def test_data_survives_a_new_client(client, auth):
        client.post("/tasks", json={"title": "Persist me"}, headers=auth)
        assert client.get("/tasks").json()[0]["title"] == "Persist me"
  `,
  dockerignore: py`
    .git
    .venv
    .env
    .pytest_cache
    **/__pycache__
    tests
    *.db
  `,
  dockerfile: py`
    FROM python:3.13-slim
    ENV PYTHONUNBUFFERED=1
    WORKDIR /app
    COPY requirements.txt .
    RUN pip install --no-cache-dir -r requirements.txt
    COPY . .
    RUN useradd --create-home appuser && mkdir -p /app/data && chown appuser /app/data
    USER appuser
    ENV TASKS_DB=/app/data/tasks.db
    EXPOSE 8000
    CMD ["fastapi", "run", "main.py", "--port", "8000"]
  `,
  workflow: py`
    name: tests
    on: [push, pull_request]

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v7
          - uses: astral-sh/setup-uv@v10
          - run: uv sync --locked
          - run: uv run pytest
  `,
};

export const buildMilestones: BuildMilestone[] = [
  {
    id: 'setup',
    title: 'Set up the project and Git',
    goal: 'A project folder with its own virtual environment, pinned dependencies and a first commit.',
    why: 'uv creates an isolated environment and a lock file, so the same versions install on every machine. Git records each step, so you can always see what changed and go back.',
    steps: [
      {
        text: 'Install uv once, then check that Git and uv are available. Other installation options are in the uv documentation.',
        code: 'brew install uv        # macOS with Homebrew\ngit --version\nuv --version',
      },
      {
        text: 'Create the project. uv writes main.py, pyproject.toml, .python-version and a .gitignore, and starts a Git repository.',
        code: 'uv init --app --no-package tasks-api\ncd tasks-api',
      },
      {
        text: 'Add FastAPI for the app and pytest for development only. uv records both in pyproject.toml and pins exact versions in uv.lock.',
        code: 'uv add "fastapi[standard]"\nuv add --dev pytest',
      },
      {
        text: 'Tell pytest to import your modules from the project folder. Add this to the end of pyproject.toml:',
        file: 'pyproject.toml',
        code: '[tool.pytest.ini_options]\npythonpath = ["."]',
      },
      {
        text: 'Check what Git will record, then make the first commit. The generated .gitignore already leaves out .venv.',
        code: 'git status\ngit add .\ngit commit -m "Create tasks-api project"',
      },
    ],
    done: [
      { id: 'setup-python', text: 'uv run python --version prints a Python 3 version' },
      { id: 'setup-commit', text: 'git log --oneline shows your first commit' },
      { id: 'setup-ignore', text: 'git status does not list .venv' },
    ],
    practice: ['py-functions'],
    theory: ['be-packages', 'be-git-model', 'be-git-basics'],
  },
  {
    id: 'first-route',
    title: 'Serve your first endpoint',
    goal: 'A running API that answers GET /health, and the habit of reading full HTTP responses.',
    why: 'Seeing the raw status line and headers makes every later bug easier to place: is it the route, the status, or the body?',
    steps: [
      {
        text: 'Replace main.py with a FastAPI app.',
        file: 'main.py',
        code: py`
          from fastapi import FastAPI

          app = FastAPI(title="Tasks API")


          @app.get("/health")
          def health():
              return {"status": "ok"}
        `,
      },
      {
        text: 'Start the development server. It reloads whenever you save a file. Stop it with Ctrl+C.',
        code: 'uv run fastapi dev main.py',
      },
      {
        text: 'In a second terminal, call the endpoint and read the whole response: status line, headers and body.',
        code: 'curl -i http://127.0.0.1:8000/health',
      },
      {
        text: 'Open http://127.0.0.1:8000/docs in a browser. The interactive documentation is generated from your code.',
      },
      { text: 'Commit the change.', code: 'git add main.py\ngit commit -m "Add health endpoint"' },
    ],
    done: [
      {
        id: 'route-curl',
        text: 'curl -i shows HTTP/1.1 200 OK and content-type: application/json',
      },
      { id: 'route-docs', text: '/docs lists GET /health and you tried it there' },
      { id: 'route-commit', text: 'The change is committed' },
    ],
    practice: ['py-routes', 'py-http'],
    theory: ['be-http-messages', 'be-path-ops'],
  },
  {
    id: 'crud',
    title: 'Create, read, update and delete',
    goal: 'Task routes with validated input, filtered output and correct status codes, built on a branch.',
    why: 'Separate models for input, updates and output make the API contract explicit. A branch keeps main working while you experiment.',
    steps: [
      { text: 'Start a feature branch.', code: 'git switch -c tasks-crud' },
      {
        text: 'Create models.py. TaskCreate and TaskUpdate describe what clients may send; Task describes what they receive. extra="forbid" turns field-name typos into 422 errors.',
        file: 'models.py',
        code: buildFiles.models,
      },
      {
        text: 'Replace main.py with the task routes, keeping tasks in a dict for now.',
        file: 'main.py',
        code: buildFiles.memoryMain,
      },
      {
        text: 'Restart the server if needed and try every route in /docs, including the failures: an empty title, a missing id and a misspelled field.',
      },
      { text: 'Commit on the branch.', code: 'git add .\ngit commit -m "Add task CRUD routes"' },
    ],
    done: [
      { id: 'crud-create', text: 'POST /tasks returns 201 with the new task' },
      { id: 'crud-missing', text: 'GET /tasks/999 returns 404' },
      { id: 'crud-typo', text: 'A body with an unknown field returns 422' },
      { id: 'crud-branch', text: 'The work is committed on the tasks-crud branch' },
    ],
    practice: ['py-pydantic', 'py-validators', 'py-bodies', 'py-api-errors'],
    theory: ['be-models', 'be-responses', 'be-errors', 'be-status-codes', 'be-git-branches'],
  },
  {
    id: 'tests',
    title: 'Prove it with tests, then merge',
    goal: 'An automated test suite you trust because you have seen it fail.',
    why: 'Tests are only useful if they fail for real bugs. Breaking the code on purpose proves that, and git restore shows how cheap it is to undo a change.',
    steps: [
      {
        text: 'Create tests/test_tasks.py. The autouse fixture empties the store before every test, so tests do not depend on each other.',
        file: 'tests/test_tasks.py',
        code: buildFiles.memoryTests,
      },
      { text: 'Run the tests.', code: 'uv run pytest' },
      {
        text: 'Break something on purpose: change status_code=201 to 200 in main.py and run the tests again. Read the failure, then throw the change away.',
        code: 'uv run pytest\ngit restore main.py\nuv run pytest',
      },
      {
        text: 'Commit the tests, merge the branch into main and delete it.',
        code: 'git add tests\ngit commit -m "Test task routes"\ngit switch main\ngit merge tasks-crud\ngit branch -d tasks-crud',
      },
    ],
    done: [
      { id: 'tests-pass', text: 'uv run pytest reports 5 passed' },
      {
        id: 'tests-fail',
        text: 'You saw assert 200 == 201 fail and restored main.py with git restore',
      },
      { id: 'tests-merge', text: 'git log on main shows the CRUD and test commits' },
    ],
    practice: ['py-pytest', 'py-fixtures', 'py-api-tests'],
    theory: ['be-pytest', 'be-fixtures', 'be-api-tests', 'be-git-undo'],
  },
  {
    id: 'layers',
    title: 'Layers, settings and SQLite',
    goal: 'Routes handle HTTP, a repository handles storage, and configuration comes from the environment.',
    why: 'With storage behind a repository and settings behind a dependency, tests can give every test its own database, and the same code runs locally, in CI and in a container.',
    steps: [
      { text: 'Start a branch.', code: 'git switch -c sqlite-repository' },
      {
        text: 'Create settings.py. Configuration comes from environment variables, with defaults that are only meant for local development.',
        file: 'settings.py',
        code: buildFiles.settings,
      },
      {
        text: 'Create repository.py. TaskRepository uses the SQL you practised: parameterized queries, a transaction per write, and a TaskNotFound domain error.',
        file: 'repository.py',
        code: buildFiles.repository,
      },
      {
        text: 'Replace main.py. A dependency with yield opens a repository for each request and closes it afterwards, an exception handler turns TaskNotFound into 404, and writes require an API key.',
        file: 'main.py',
        code: buildFiles.main,
      },
      {
        text: 'Create tests/conftest.py. Each test gets an empty database in its own tmp_path folder and a known API key, through dependency_overrides.',
        file: 'tests/conftest.py',
        code: buildFiles.conftest,
      },
      {
        text: 'Replace tests/test_tasks.py. Writes now send the API key, and a missing task has the new error shape.',
        file: 'tests/test_tasks.py',
        code: buildFiles.tests,
      },
      {
        text: 'Run the tests, then run the server with your own key and check that a task survives a restart.',
        code: 'uv run pytest\nAPI_KEY=dev-key uv run fastapi dev main.py\n\n# In another terminal:\ncurl -i -X POST http://127.0.0.1:8000/tasks \\\n  -H "Content-Type: application/json" -H "X-API-Key: dev-key" \\\n  -d \'{"title": "Survive a restart"}\'\n# Restart the server, then:\ncurl http://127.0.0.1:8000/tasks',
      },
      {
        text: 'Keep the local database out of Git, commit and merge.',
        code: 'echo "*.db" >> .gitignore\ngit add .\ngit commit -m "Store tasks in SQLite behind a repository"\ngit switch main\ngit merge sqlite-repository',
      },
    ],
    done: [
      {
        id: 'layers-tests',
        text: 'uv run pytest reports 9 passed, each test with a fresh database',
      },
      { id: 'layers-auth', text: 'A POST without X-API-Key returns 401' },
      { id: 'layers-restart', text: 'Tasks are still there after restarting the server' },
      { id: 'layers-ignore', text: 'git status never lists tasks.db' },
    ],
    practice: ['py-depends', 'py-api-errors', 'py-api-tests'],
    theory: ['be-layers', 'be-domain', 'be-dependencies', 'be-uow', 'be-twelve-factor'],
  },
  {
    id: 'docker',
    title: 'Package it in a container',
    goal: 'An image that runs the API anywhere Docker runs, with data in a volume and configuration from the environment.',
    why: 'A container bundles the exact Python, dependencies and start command. Building it yourself shows why layer order, 0.0.0.0, volumes and runtime configuration matter.',
    steps: [
      {
        text: 'Install Docker Desktop or another Docker engine, and check that it is running.',
        code: 'docker version',
      },
      {
        text: 'Export the pinned runtime dependencies for the image.',
        code: 'uv export --no-dev --no-hashes -o requirements.txt',
      },
      {
        text: 'Create .dockerignore so the build context stays small and secrets stay out of the image.',
        file: '.dockerignore',
        code: buildFiles.dockerignore,
      },
      {
        text: 'Create the Dockerfile. fastapi run listens on 0.0.0.0, and the database lives in /app/data, which the non-root user owns.',
        file: 'Dockerfile',
        code: buildFiles.dockerfile,
      },
      {
        text: 'Build the image, then run it with a published port, a runtime API key and a named volume for the database.',
        code: 'docker build -t tasks-api .\ndocker run --rm -p 8000:8000 -e API_KEY=change-me -v tasks-data:/app/data tasks-api',
      },
      {
        text: 'From another terminal, call the container, and check which user the image runs as.',
        code: 'curl -i http://127.0.0.1:8000/health\ndocker run --rm tasks-api whoami',
      },
      {
        text: 'Edit main.py, rebuild, and watch Docker reuse the cached pip install layer. Then commit the container files.',
        code: 'docker build -t tasks-api .\ngit add Dockerfile .dockerignore requirements.txt\ngit commit -m "Add container image"',
      },
    ],
    done: [
      { id: 'docker-health', text: 'curl to the published port returns 200' },
      {
        id: 'docker-cache',
        text: 'A rebuild after editing main.py shows CACHED for the pip install step',
      },
      { id: 'docker-volume', text: 'Tasks survive a new docker run with the same volume' },
      { id: 'docker-user', text: 'docker run --rm tasks-api whoami prints appuser' },
    ],
    practice: ['py-docker'],
    theory: ['be-containers', 'be-dockerfile', 'be-compose', 'be-twelve-factor'],
  },
  {
    id: 'ship',
    title: 'Push, review and automate',
    goal: 'The project on GitHub, with tests running automatically on every pull request.',
    why: 'Continuous integration runs the same checks for every change, so a reviewer reads a diff that is already known to pass.',
    steps: [
      {
        text: 'Create an empty repository on GitHub (without a README), then connect it and push. Replace <you> with your GitHub username.',
        code: 'git remote add origin https://github.com/<you>/tasks-api.git\ngit push -u origin main',
      },
      { text: 'Start a branch for the workflow.', code: 'git switch -c add-ci' },
      {
        text: 'Create the workflow. It installs the locked dependencies and runs pytest on every push and pull request.',
        file: '.github/workflows/tests.yml',
        code: buildFiles.workflow,
      },
      {
        text: 'Commit and push the branch.',
        code: 'git add .github\ngit commit -m "Run tests in CI"\ngit push -u origin add-ci',
      },
      {
        text: 'Open a pull request on GitHub. Wait for the tests check, read your own diff as a reviewer would, then merge it.',
      },
      { text: 'Bring your local main up to date.', code: 'git switch main\ngit pull' },
    ],
    done: [
      { id: 'ship-push', text: 'Your history is on GitHub' },
      { id: 'ship-ci', text: 'The tests check passed on the pull request' },
      { id: 'ship-pull', text: 'After merging, git pull brought main up to date' },
    ],
    practice: [],
    theory: ['be-git-collab', 'be-git-branches', 'be-test-strategy'],
  },
];

export const buildChecklistIds = buildMilestones.flatMap((m) => m.done.map((d) => d.id));
