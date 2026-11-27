import type { PyQuestion } from '../lib/python-types';
import { py } from './python-support';

// Python fundamentals, data formats, HTTP messages and validation.
// Each question id is stable because saved progress refers to it.
export const basicsQuestions: PyQuestion[] = [
  {
    type: 'code',
    id: 'py-functions-1',
    topic: 'py-functions',
    title: 'Say hello',
    prompt:
      'Write greeting(name) that returns "Hello, <name>!". Remove spaces around the name. If the name is empty or only spaces, return "Hello, world!".',
    filename: 'solution.py',
    exports: ['greeting'],
    starter: py`
      def greeting(name: str) -> str:
          # Return the message. Printing it is not enough: tests read the return value.
          ...
    `,
    solution: py`
      def greeting(name: str) -> str:
          clean = name.strip()
          return f"Hello, {clean or 'world'}!"
    `,
    visible: {
      'test_examples.py': py`
        from solution import greeting


        def test_greets_by_name():
            """Uses the name in the message"""
            assert greeting("Ada") == "Hello, Ada!"


        def test_empty_name():
            """Falls back to world for an empty name"""
            assert greeting("") == "Hello, world!"
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import greeting


        def test_strips_spaces():
            """Removes spaces around the name"""
            assert greeting("  Grace  ") == "Hello, Grace!"


        def test_only_spaces():
            """Treats a name made only of spaces as empty"""
            assert greeting("   ") == "Hello, world!"


        def test_returns_instead_of_printing(capsys):
            """Returns the message without printing it"""
            assert greeting("Linus") == "Hello, Linus!"
            assert capsys.readouterr().out == ""
      `,
    },
    hint: 'Call .strip() first. An empty string is falsy, so `clean or "world"` picks the fallback.',
    explanation:
      'strip() removes surrounding whitespace, and an empty string is falsy, so one expression handles the normal and fallback cases. Returning the string lets callers, templates and tests use it.',
  },
  {
    type: 'code',
    id: 'py-functions-2',
    topic: 'py-functions',
    title: 'A default argument',
    prompt:
      'Write price_with_tax(price, rate=0.2) that returns the price including tax, rounded to 2 decimal places. rate is a fraction, so 0.2 means 20%, and it defaults to 0.2 when the caller leaves it out.',
    filename: 'solution.py',
    exports: ['price_with_tax'],
    starter: py`
      def price_with_tax(price: float, rate: float = ...) -> float:
          ...
    `,
    solution: py`
      def price_with_tax(price: float, rate: float = 0.2) -> float:
          return round(price * (1 + rate), 2)
    `,
    visible: {
      'test_examples.py': py`
        from solution import price_with_tax


        def test_uses_the_default_rate():
            """Applies 20% when no rate is given"""
            assert price_with_tax(100) == 120


        def test_custom_rate():
            """Uses the rate the caller passes"""
            assert price_with_tax(50, 0.1) == 55
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import price_with_tax


        def test_rounds_to_cents():
            """Rounds the result to two decimal places"""
            assert price_with_tax(19.99) == 23.99


        def test_zero_rate():
            """A zero rate leaves the price unchanged"""
            assert price_with_tax(42.5, 0) == 42.5


        def test_keyword_argument():
            """Accepts the rate as a keyword argument"""
            assert price_with_tax(80, rate=0.25) == 100
      `,
    },
    hint: 'Multiply by (1 + rate), then pass the result to round(value, 2). Put the default in the signature: rate: float = 0.2.',
    explanation:
      'A default value makes the common call short while still allowing a different rate. round(value, 2) keeps two decimal places. For real money, store integer cents or use Decimal to avoid float rounding surprises.',
  },
  {
    type: 'code',
    id: 'py-functions-3',
    topic: 'py-functions',
    title: 'URL-friendly slugs',
    prompt:
      'Write slugify(title) that returns a URL slug: lowercase, with words joined by single hyphens. Treat every run of characters other than a–z and 0–9 as a separator. "Hello, World!" becomes "hello-world". An empty title gives "".',
    filename: 'solution.py',
    exports: ['slugify'],
    starter: py`
      import re


      def slugify(title: str) -> str:
          ...
    `,
    solution: py`
      import re


      def slugify(title: str) -> str:
          words = re.findall(r"[a-z0-9]+", title.lower())
          return "-".join(words)
    `,
    visible: {
      'test_examples.py': py`
        from solution import slugify


        def test_punctuation_and_case():
            """Lowercases and drops punctuation"""
            assert slugify("Hello, World!") == "hello-world"


        def test_keeps_digits():
            """Keeps digits"""
            assert slugify("FastAPI 101") == "fastapi-101"
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import slugify


        def test_collapses_separators():
            """Collapses repeated spaces and trims the ends"""
            assert slugify("  Many   spaces  ") == "many-spaces"


        def test_symbols_between_words():
            """Treats symbols as separators"""
            assert slugify("Python & FastAPI: a guide") == "python-fastapi-a-guide"


        def test_existing_slug():
            """Leaves an existing slug unchanged"""
            assert slugify("already-a-slug") == "already-a-slug"


        def test_empty_title():
            """Returns an empty slug for an empty title"""
            assert slugify("") == ""
      `,
    },
    hint: 'Lowercase first, then re.findall(r"[a-z0-9]+", text) returns the words. "-".join(words) puts single hyphens between them.',
    explanation:
      'Finding the runs you want to keep is simpler than removing everything else. findall returns only the words, so leading, trailing and repeated separators disappear without special cases.',
  },
  {
    type: 'code',
    id: 'py-collections-1',
    topic: 'py-collections',
    title: 'Count status classes',
    prompt:
      'Write count_status_classes(codes) that counts HTTP status codes by class, such as "2xx" or "4xx". Return a dict that only contains classes that appear. [200, 201, 404] gives {"2xx": 2, "4xx": 1}.',
    filename: 'solution.py',
    exports: ['count_status_classes'],
    starter: py`
      def count_status_classes(codes: list[int]) -> dict[str, int]:
          counts: dict[str, int] = {}
          ...
          return counts
    `,
    solution: py`
      def count_status_classes(codes: list[int]) -> dict[str, int]:
          counts: dict[str, int] = {}
          for code in codes:
              key = f"{code // 100}xx"
              counts[key] = counts.get(key, 0) + 1
          return counts
    `,
    visible: {
      'test_examples.py': py`
        from solution import count_status_classes


        def test_mixed_codes():
            """Groups codes by their first digit"""
            assert count_status_classes([200, 201, 404, 500, 204]) == {"2xx": 3, "4xx": 1, "5xx": 1}


        def test_no_codes():
            """Returns an empty dict for no codes"""
            assert count_status_classes([]) == {}
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import count_status_classes


        def test_redirects():
            """Counts 3xx codes"""
            assert count_status_classes([301, 302, 304]) == {"3xx": 3}


        def test_no_zero_counts():
            """Leaves out classes that do not appear"""
            assert count_status_classes([418]) == {"4xx": 1}
      `,
    },
    hint: 'code // 100 gives the first digit. counts.get(key, 0) + 1 adds one whether or not the key exists yet.',
    explanation:
      'Integer division groups 200–299 under 2. dict.get with a default avoids a KeyError for the first code in each class, and only seen classes are created. collections.Counter would also work.',
  },
  {
    type: 'code',
    id: 'py-collections-2',
    topic: 'py-collections',
    title: 'Index records by id',
    prompt:
      'Write index_by_id(users) that turns a list of user dicts into a dict keyed by each user\'s "id". If an id appears more than once, keep the first user with that id.',
    filename: 'solution.py',
    exports: ['index_by_id'],
    starter: py`
      def index_by_id(users: list[dict]) -> dict[int, dict]:
          ...
    `,
    solution: py`
      def index_by_id(users: list[dict]) -> dict[int, dict]:
          index: dict[int, dict] = {}
          for user in users:
              index.setdefault(user["id"], user)
          return index
    `,
    visible: {
      'test_examples.py': py`
        from solution import index_by_id


        def test_keys_by_id():
            """Uses each id as the key"""
            ada = {"id": 1, "name": "Ada"}
            bob = {"id": 2, "name": "Bob"}
            assert index_by_id([ada, bob]) == {1: ada, 2: bob}


        def test_empty_list():
            """Returns an empty dict for no users"""
            assert index_by_id([]) == {}
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import index_by_id


        def test_keeps_first_duplicate():
            """Keeps the first user when an id repeats"""
            first = {"id": 7, "name": "First"}
            second = {"id": 7, "name": "Second"}
            assert index_by_id([first, second]) == {7: first}


        def test_does_not_change_input():
            """Leaves the input list unchanged"""
            users = [{"id": 3, "name": "Cy"}]
            index_by_id(users)
            assert users == [{"id": 3, "name": "Cy"}]
      `,
    },
    hint: 'A dict comprehension keeps the last duplicate. Loop instead and only store an id the first time, for example with index.setdefault(id, user).',
    explanation:
      'Later assignments overwrite earlier ones, so {u["id"]: u for u in users} keeps the last duplicate. setdefault stores a value only when the key is missing, which keeps the first.',
  },
  {
    type: 'code',
    id: 'py-collections-3',
    topic: 'py-collections',
    title: 'A fair leaderboard',
    prompt:
      'Write top_scores(scores, n) that returns the n best (name, score) pairs as a list, highest score first. Break ties alphabetically by name. If n is larger than the number of players, return them all.',
    filename: 'solution.py',
    exports: ['top_scores'],
    starter: py`
      def top_scores(scores: dict[str, int], n: int) -> list[tuple[str, int]]:
          ...
    `,
    solution: py`
      def top_scores(scores: dict[str, int], n: int) -> list[tuple[str, int]]:
          ranked = sorted(scores.items(), key=lambda item: (-item[1], item[0]))
          return ranked[:n]
    `,
    visible: {
      'test_examples.py': py`
        from solution import top_scores


        def test_highest_first():
            """Orders by score, highest first"""
            assert top_scores({"ada": 90, "bob": 75, "cy": 95}, 2) == [("cy", 95), ("ada", 90)]
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import top_scores


        def test_ties_by_name():
            """Breaks score ties alphabetically"""
            assert top_scores({"bo": 80, "al": 80, "cy": 70}, 2) == [("al", 80), ("bo", 80)]


        def test_n_larger_than_players():
            """Returns everyone when n is larger than the list"""
            assert top_scores({"ada": 1, "bob": 2}, 10) == [("bob", 2), ("ada", 1)]


        def test_zero():
            """Returns an empty list when n is 0"""
            assert top_scores({"ada": 1}, 0) == []
      `,
    },
    hint: 'sorted(..., key=...) can sort by a tuple. Negate the score so higher scores come first while names still sort A to Z.',
    explanation:
      'A tuple key compares the first element, then the next on ties. (-score, name) sorts scores descending and names ascending in one pass. Slicing beyond the end of a list is safe.',
  },
  {
    type: 'code',
    id: 'py-exceptions-1',
    topic: 'py-exceptions',
    title: 'Reject a bad age',
    prompt:
      'Write parse_age(text) that returns the age as an int. Raise ValueError if the text is not a whole number, or if the age is outside 0 to 150 inclusive.',
    filename: 'solution.py',
    exports: ['parse_age'],
    starter: py`
      def parse_age(text: str) -> int:
          ...
    `,
    solution: py`
      def parse_age(text: str) -> int:
          try:
              age = int(text)
          except ValueError:
              raise ValueError(f"age must be a whole number, got {text!r}") from None
          if not 0 <= age <= 150:
              raise ValueError("age must be between 0 and 150")
          return age
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import parse_age


        def test_valid_age():
            """Converts a numeric string"""
            assert parse_age("42") == 42


        def test_not_a_number():
            """Rejects text that is not a number"""
            with pytest.raises(ValueError):
                parse_age("abc")
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import parse_age


        def test_surrounding_spaces():
            """Accepts spaces around the number"""
            assert parse_age(" 7 ") == 7


        def test_boundaries():
            """Accepts 0 and 150"""
            assert parse_age("0") == 0
            assert parse_age("150") == 150


        @pytest.mark.parametrize("text", ["-1", "151", "4.5", ""])
        def test_rejects_out_of_range_and_decimals(text):
            """Rejects negative, too large, decimal and empty values"""
            with pytest.raises(ValueError):
                parse_age(text)
      `,
    },
    hint: 'int("abc") already raises ValueError. After converting, check the range with 0 <= age <= 150 and raise ValueError yourself.',
    explanation:
      'Converting with int() handles whitespace and rejects decimals. The range check covers values that are numbers but not valid ages. raise ... from None keeps the message about the age instead of the internal conversion error.',
  },
  {
    type: 'code',
    id: 'py-exceptions-2',
    topic: 'py-exceptions',
    title: 'Your own error type',
    prompt:
      'Create an exception class NotFoundError. Then write get_user(users, user_id) that returns the name for user_id from the users dict, or raises NotFoundError with a message that includes the id.',
    filename: 'solution.py',
    exports: ['NotFoundError', 'get_user'],
    starter: py`
      class NotFoundError(...):
          ...


      def get_user(users: dict[int, str], user_id: int) -> str:
          ...
    `,
    solution: py`
      class NotFoundError(Exception):
          """Raised when a requested record does not exist."""


      def get_user(users: dict[int, str], user_id: int) -> str:
          if user_id not in users:
              raise NotFoundError(f"user {user_id} not found")
          return users[user_id]
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import NotFoundError, get_user


        def test_returns_name():
            """Returns the user's name"""
            assert get_user({1: "Ada"}, 1) == "Ada"


        def test_missing_user():
            """Raises NotFoundError for an unknown id"""
            with pytest.raises(NotFoundError):
                get_user({1: "Ada"}, 2)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import NotFoundError, get_user


        def test_is_an_exception():
            """NotFoundError is an Exception subclass"""
            assert issubclass(NotFoundError, Exception)


        def test_message_includes_id():
            """The message names the missing id"""
            with pytest.raises(NotFoundError, match="42"):
                get_user({}, 42)
      `,
    },
    hint: 'class NotFoundError(Exception): with a docstring or pass is a complete exception class. Check `user_id not in users` before reading it.',
    explanation:
      'A custom exception lets callers handle "not found" deliberately, for example by turning it into an HTTP 404, without catching unrelated KeyErrors from bugs elsewhere.',
  },
  {
    type: 'code',
    id: 'py-exceptions-3',
    topic: 'py-exceptions',
    title: 'Catch only what you expect',
    prompt:
      'Write safe_ratio(done, total) that returns done / total rounded to 2 decimal places, or None when total is 0. Do not hide other mistakes: passing a string should still raise TypeError.',
    filename: 'solution.py',
    exports: ['safe_ratio'],
    starter: py`
      def safe_ratio(done: int, total: int) -> float | None:
          ...
    `,
    solution: py`
      def safe_ratio(done: int, total: int) -> float | None:
          try:
              return round(done / total, 2)
          except ZeroDivisionError:
              return None
    `,
    visible: {
      'test_examples.py': py`
        from solution import safe_ratio


        def test_ratio():
            """Divides done by total"""
            assert safe_ratio(1, 4) == 0.25


        def test_zero_total():
            """Returns None when total is zero"""
            assert safe_ratio(3, 0) is None
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import safe_ratio


        def test_rounds():
            """Rounds to two decimal places"""
            assert safe_ratio(2, 3) == 0.67


        def test_zero_done():
            """Returns 0.0 when nothing is done"""
            assert safe_ratio(0, 5) == 0.0


        def test_type_errors_still_raise():
            """Does not swallow a TypeError"""
            with pytest.raises(TypeError):
                safe_ratio("3", 4)
      `,
    },
    hint: 'Use except ZeroDivisionError: rather than a bare except or except Exception, so other errors keep travelling up.',
    explanation:
      'A narrow except handles the one case with a sensible fallback. A bare except would turn a programming mistake, such as passing a string, into a silent None that is much harder to debug.',
  },
  {
    type: 'code',
    id: 'py-classes-1',
    topic: 'py-classes',
    title: 'A Money value',
    prompt:
      'Create a frozen dataclass Money with cents (int) and currency (str). Add add(other) that returns a new Money with the summed cents. Raise ValueError if the currencies differ.',
    filename: 'solution.py',
    exports: ['Money'],
    starter: py`
      from dataclasses import dataclass


      @dataclass
      class Money:
          ...
    `,
    solution: py`
      from dataclasses import dataclass


      @dataclass(frozen=True)
      class Money:
          cents: int
          currency: str

          def add(self, other: "Money") -> "Money":
              if other.currency != self.currency:
                  raise ValueError("cannot add different currencies")
              return Money(self.cents + other.cents, self.currency)
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import Money


        def test_add_same_currency():
            """Adds amounts in the same currency"""
            assert Money(250, "EUR").add(Money(100, "EUR")) == Money(350, "EUR")


        def test_currency_mismatch():
            """Rejects adding different currencies"""
            with pytest.raises(ValueError):
                Money(1, "EUR").add(Money(1, "USD"))
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import Money


        def test_returns_new_value():
            """Leaves both originals unchanged"""
            a, b = Money(1, "EUR"), Money(2, "EUR")
            total = a.add(b)
            assert (a.cents, b.cents, total.cents) == (1, 2, 3)


        def test_value_equality():
            """Compares by value"""
            assert Money(5, "GBP") == Money(5, "GBP")


        def test_frozen():
            """Cannot be changed after creation"""
            money = Money(5, "GBP")
            with pytest.raises(AttributeError):
                money.cents = 10
      `,
    },
    hint: '@dataclass(frozen=True) generates __init__ and __eq__ and blocks assignment. Declare cents: int and currency: str as class-level annotations.',
    explanation:
      'A frozen dataclass behaves like a value: equal when its fields are equal, and safe to share because nobody can change it. add returns a new object instead of mutating either operand.',
  },
  {
    type: 'code',
    id: 'py-classes-2',
    topic: 'py-classes',
    title: 'A shopping cart',
    prompt:
      'Write a Cart class. add(sku, price_cents, quantity=1) adds items; adding an existing sku increases its quantity and keeps the first price; a quantity below 1 raises ValueError. remove(sku) deletes a product and raises KeyError if it is missing. total() returns the total in cents and count() the number of items.',
    filename: 'solution.py',
    exports: ['Cart'],
    starter: py`
      class Cart:
          def __init__(self) -> None:
              ...

          def add(self, sku: str, price_cents: int, quantity: int = 1) -> None:
              ...

          def remove(self, sku: str) -> None:
              ...

          def total(self) -> int:
              ...

          def count(self) -> int:
              ...
    `,
    solution: py`
      class Cart:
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
              return sum(quantity for _, quantity in self.items.values())
    `,
    visible: {
      'test_examples.py': py`
        from solution import Cart


        def test_total_and_count():
            """Adds up prices and quantities"""
            cart = Cart()
            cart.add("MUG", 1200, quantity=2)
            cart.add("CAP", 800)
            assert cart.total() == 3200
            assert cart.count() == 3
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import Cart


        def test_carts_are_independent():
            """Each cart has its own items"""
            first, second = Cart(), Cart()
            first.add("MUG", 1200)
            assert second.count() == 0


        def test_same_sku_adds_quantity():
            """Adding a product again increases its quantity"""
            cart = Cart()
            cart.add("MUG", 1200)
            cart.add("MUG", 1200, quantity=2)
            assert cart.count() == 3
            assert cart.total() == 3600


        def test_remove():
            """Removes a product, and rejects an unknown one"""
            cart = Cart()
            cart.add("MUG", 1200)
            cart.remove("MUG")
            assert cart.total() == 0
            with pytest.raises(KeyError):
                cart.remove("MUG")


        def test_rejects_zero_quantity():
            """Rejects quantities below 1"""
            with pytest.raises(ValueError):
                Cart().add("MUG", 1200, quantity=0)
      `,
    },
    hint: 'Create the storage in __init__ with self.items = {}. A class-level items = {} would be shared by every cart.',
    explanation:
      'Instance attributes set in __init__ belong to one object. Keeping price and quantity per sku makes total and count simple sums, and del on a dict raises KeyError for a missing key for free.',
  },
  {
    type: 'code',
    id: 'py-classes-3',
    topic: 'py-classes',
    title: 'A valid date range',
    prompt:
      'Create a frozen dataclass DateRange(start, end) using datetime.date values. Raise ValueError when end is before start. Add a days property (inclusive, so 1–3 January is 3 days), contains(day), and overlaps(other), which is True when the ranges share at least one day.',
    filename: 'solution.py',
    exports: ['DateRange'],
    starter: py`
      from dataclasses import dataclass
      from datetime import date


      @dataclass(frozen=True)
      class DateRange:
          start: date
          end: date
    `,
    solution: py`
      from dataclasses import dataclass
      from datetime import date


      @dataclass(frozen=True)
      class DateRange:
          start: date
          end: date

          def __post_init__(self) -> None:
              if self.end < self.start:
                  raise ValueError("end must not be before start")

          @property
          def days(self) -> int:
              return (self.end - self.start).days + 1

          def contains(self, day: date) -> bool:
              return self.start <= day <= self.end

          def overlaps(self, other: "DateRange") -> bool:
              return self.start <= other.end and other.start <= self.end
    `,
    visible: {
      'test_examples.py': py`
        from datetime import date

        import pytest
        from solution import DateRange


        def test_days_is_inclusive():
            """Counts both the first and last day"""
            assert DateRange(date(2026, 1, 1), date(2026, 1, 3)).days == 3


        def test_rejects_reversed_range():
            """Rejects an end before the start"""
            with pytest.raises(ValueError):
                DateRange(date(2026, 1, 5), date(2026, 1, 1))
      `,
    },
    hidden: {
      'test_extra.py': py`
        from datetime import date

        from solution import DateRange

        JAN = DateRange(date(2026, 1, 1), date(2026, 1, 31))


        def test_single_day():
            """Allows a one-day range"""
            assert DateRange(date(2026, 2, 1), date(2026, 2, 1)).days == 1


        def test_contains_boundaries():
            """Includes the first and last day"""
            assert JAN.contains(date(2026, 1, 1)) and JAN.contains(date(2026, 1, 31))
            assert not JAN.contains(date(2026, 2, 1))


        def test_touching_ranges_overlap():
            """Ranges that share one day overlap"""
            assert JAN.overlaps(DateRange(date(2026, 1, 31), date(2026, 2, 3)))


        def test_separate_ranges():
            """Ranges with no shared day do not overlap"""
            assert not JAN.overlaps(DateRange(date(2026, 2, 1), date(2026, 2, 3)))
      `,
    },
    hint: 'Dataclasses call __post_init__ after __init__, which is the place to validate. Two ranges overlap when each one starts on or before the other ends.',
    explanation:
      'Validating in __post_init__ means an invalid DateRange can never exist, so methods can trust start <= end. The overlap test compares both starts with both ends, which also handles touching ranges.',
  },
  {
    type: 'code',
    id: 'py-json-1',
    topic: 'py-json',
    title: 'Dates in JSON',
    prompt:
      'Write event_to_json(event) that returns the dict as JSON text with keys sorted. JSON has no date type, so write date and datetime values as ISO 8601 strings. Other values JSON cannot represent, such as sets, should still raise TypeError.',
    filename: 'solution.py',
    exports: ['event_to_json'],
    starter: py`
      import json
      from datetime import date, datetime


      def event_to_json(event: dict) -> str:
          ...
    `,
    solution: py`
      import json
      from datetime import date, datetime


      def _encode(value):
          if isinstance(value, (date, datetime)):
              return value.isoformat()
          raise TypeError(f"{type(value).__name__} is not JSON serializable")


      def event_to_json(event: dict) -> str:
          return json.dumps(event, default=_encode, sort_keys=True)
    `,
    visible: {
      'test_examples.py': py`
        import json
        from datetime import datetime

        from solution import event_to_json


        def test_datetime_becomes_iso_text():
            """Writes a datetime as ISO 8601 text"""
            text = event_to_json({"name": "deploy", "at": datetime(2026, 1, 2, 9, 30)})
            assert json.loads(text) == {"at": "2026-01-02T09:30:00", "name": "deploy"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        import json
        from datetime import date

        import pytest
        from solution import event_to_json


        def test_sorted_keys():
            """Sorts keys for stable output"""
            assert event_to_json({"b": 2, "a": 1}) == '{"a": 1, "b": 2}'


        def test_dates_inside_lists():
            """Converts dates nested inside lists"""
            text = event_to_json({"days": [date(2026, 3, 1), date(2026, 3, 2)]})
            assert json.loads(text) == {"days": ["2026-03-01", "2026-03-02"]}


        def test_sets_still_fail():
            """Still rejects values JSON cannot represent"""
            with pytest.raises(TypeError):
                event_to_json({"tags": {"a", "b"}})
      `,
    },
    hint: 'json.dumps(data, default=fn, sort_keys=True) calls fn for any value it cannot serialize. Return value.isoformat() for dates and raise TypeError for anything else.',
    explanation:
      'The default hook is called only for unsupported values, including nested ones. Raising TypeError for everything except dates keeps unexpected types visible instead of silently writing str(value).',
  },
  {
    type: 'code',
    id: 'py-json-2',
    topic: 'py-json',
    title: 'Parse a request body',
    prompt:
      'Write parse_body(text) that parses JSON text and returns a dict. Raise ValueError("invalid JSON") for text that is not valid JSON, and ValueError("expected a JSON object") when the JSON is valid but not an object.',
    filename: 'solution.py',
    exports: ['parse_body'],
    starter: py`
      import json


      def parse_body(text: str) -> dict:
          ...
    `,
    solution: py`
      import json


      def parse_body(text: str) -> dict:
          try:
              data = json.loads(text)
          except json.JSONDecodeError:
              raise ValueError("invalid JSON") from None
          if not isinstance(data, dict):
              raise ValueError("expected a JSON object")
          return data
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from solution import parse_body


        def test_object():
            """Returns the parsed object"""
            assert parse_body('{"title": "Write tests"}') == {"title": "Write tests"}


        def test_invalid_json():
            """Explains invalid JSON"""
            with pytest.raises(ValueError, match="invalid JSON"):
                parse_body("{bad")
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import parse_body


        @pytest.mark.parametrize("text", ["[1, 2]", '"text"', "3"])
        def test_valid_but_not_an_object(text):
            """Rejects JSON that is not an object"""
            with pytest.raises(ValueError, match="expected a JSON object"):
                parse_body(text)


        def test_empty_text():
            """Treats empty text as invalid JSON"""
            with pytest.raises(ValueError, match="invalid JSON"):
                parse_body("")


        def test_null_becomes_none():
            """Converts null to None"""
            assert parse_body('{"due": null}') == {"due": None}
      `,
    },
    hint: 'Catch json.JSONDecodeError around json.loads, then check isinstance(data, dict).',
    explanation:
      'Two different failures need two checks: the text may not be JSON at all, or it may be valid JSON with the wrong shape. A list or a string is valid JSON but cannot be read with data["title"].',
  },
  {
    type: 'code',
    id: 'py-json-3',
    topic: 'py-json',
    title: 'Settings by hand',
    prompt:
      'Write load_settings(text) that reads a JSON object and merges it over DEFAULTS. Raise ValueError for: a non-object, unknown keys, a debug value that is not true/false, and a page_size that is not a whole number from 1 to 100. Notice how much code this takes; Pydantic does it declaratively next.',
    filename: 'solution.py',
    exports: ['load_settings', 'DEFAULTS'],
    starter: py`
      import json

      DEFAULTS = {"debug": False, "page_size": 20}


      def load_settings(text: str) -> dict:
          ...
    `,
    solution: py`
      import json

      DEFAULTS = {"debug": False, "page_size": 20}


      def load_settings(text: str) -> dict:
          data = json.loads(text)
          if not isinstance(data, dict):
              raise ValueError("settings must be a JSON object")
          unknown = set(data) - set(DEFAULTS)
          if unknown:
              raise ValueError(f"unknown settings: {', '.join(sorted(unknown))}")
          settings = {**DEFAULTS, **data}
          if not isinstance(settings["debug"], bool):
              raise ValueError("debug must be true or false")
          size = settings["page_size"]
          if isinstance(size, bool) or not isinstance(size, int) or not 1 <= size <= 100:
              raise ValueError("page_size must be a whole number from 1 to 100")
          return settings
    `,
    visible: {
      'test_examples.py': py`
        from solution import load_settings


        def test_defaults():
            """An empty object gives the defaults"""
            assert load_settings("{}") == {"debug": False, "page_size": 20}


        def test_override():
            """Values from the file replace defaults"""
            assert load_settings('{"page_size": 50}') == {"debug": False, "page_size": 50}
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import DEFAULTS, load_settings


        @pytest.mark.parametrize(
            "text",
            ['{"page_sise": 10}', '{"debug": "yes"}', '{"page_size": true}', '{"page_size": 0}', '{"page_size": 101}', '{"page_size": 2.5}', "[]"],
        )
        def test_rejects_invalid_settings(text):
            """Rejects unknown keys, wrong types and out-of-range values"""
            with pytest.raises(ValueError):
                load_settings(text)


        def test_defaults_are_not_changed():
            """Does not modify DEFAULTS between calls"""
            load_settings('{"page_size": 5}')
            assert DEFAULTS == {"debug": False, "page_size": 20}
            assert load_settings("{}")["page_size"] == 20
      `,
    },
    hint: 'Check unknown keys with set(data) - set(DEFAULTS). Watch out: True is an int in Python, so reject bools explicitly for page_size. Build a new dict with {**DEFAULTS, **data}.',
    explanation:
      'Hand-written validation must cover shape, unknown keys, types and ranges, and bool being a subclass of int is an easy hole to miss. Merging into a new dict protects DEFAULTS from accidental changes.',
  },
  {
    type: 'code',
    id: 'py-http-1',
    topic: 'py-http',
    title: 'Parse a request line',
    prompt:
      'Write parse_request_line(line) that splits a request line such as "GET /items?limit=5 HTTP/1.1" into (method, path, query), where query is a dict of decoded parameters. Raise ValueError when the line does not have exactly three parts or the last part does not start with "HTTP/".',
    filename: 'solution.py',
    exports: ['parse_request_line'],
    starter: py`
      from urllib.parse import parse_qsl, urlsplit


      def parse_request_line(line: str) -> tuple[str, str, dict[str, str]]:
          ...
    `,
    solution: py`
      from urllib.parse import parse_qsl, urlsplit


      def parse_request_line(line: str) -> tuple[str, str, dict[str, str]]:
          parts = line.strip().split(" ")
          if len(parts) != 3 or not parts[2].startswith("HTTP/"):
              raise ValueError("malformed request line")
          method, target, _version = parts
          url = urlsplit(target)
          return method, url.path, dict(parse_qsl(url.query))
    `,
    visible: {
      'test_examples.py': py`
        from solution import parse_request_line


        def test_with_query():
            """Separates the path from its query parameters"""
            assert parse_request_line("GET /items?limit=5&sort=name HTTP/1.1") == (
                "GET",
                "/items",
                {"limit": "5", "sort": "name"},
            )


        def test_without_query():
            """Returns an empty dict without a query"""
            assert parse_request_line("DELETE /items/3 HTTP/1.1") == ("DELETE", "/items/3", {})
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import parse_request_line


        def test_decodes_values():
            """Decodes percent-encoding and + as a space"""
            _, _, query = parse_request_line("GET /search?q=caf%C3%A9+au+lait HTTP/1.1")
            assert query == {"q": "café au lait"}


        @pytest.mark.parametrize("line", ["GET /items", "GET /items HTTP/1.1 extra", "GET /items FTP/1.0"])
        def test_malformed(line):
            """Rejects malformed request lines"""
            with pytest.raises(ValueError):
                parse_request_line(line)
      `,
    },
    hint: 'split(" ") gives method, target and version. urlsplit(target) separates .path and .query, and parse_qsl decodes the query into pairs.',
    explanation:
      'The request line has exactly three parts. Splitting the target with urlsplit and decoding with parse_qsl handles percent-encoding and + for spaces correctly, which hand-written splitting usually misses.',
  },
  {
    type: 'code',
    id: 'py-http-2',
    topic: 'py-http',
    title: 'Read the headers',
    prompt:
      'Write parse_headers(block) for header lines separated by "\\r\\n". Return a dict with lowercase names and stripped values. Join repeated headers with ", " in order. Skip empty lines, and raise ValueError for a line without a colon.',
    filename: 'solution.py',
    exports: ['parse_headers'],
    starter: py`
      def parse_headers(block: str) -> dict[str, str]:
          ...
    `,
    solution: py`
      def parse_headers(block: str) -> dict[str, str]:
          headers: dict[str, str] = {}
          for line in block.split("\r\n"):
              if not line:
                  continue
              name, sep, value = line.partition(":")
              if not sep or not name.strip():
                  raise ValueError(f"malformed header line: {line!r}")
              key = name.strip().lower()
              value = value.strip()
              headers[key] = f"{headers[key]}, {value}" if key in headers else value
          return headers
    `,
    visible: {
      'test_examples.py': py`
        from solution import parse_headers


        def test_basic_headers():
            """Lowercases names and strips values"""
            block = "Content-Type: application/json\r\nHost:  api.example.com "
            assert parse_headers(block) == {"content-type": "application/json", "host": "api.example.com"}
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from solution import parse_headers


        def test_names_are_case_insensitive():
            """Joins repeated headers regardless of case"""
            block = "Accept: text/html\r\naccept: application/json"
            assert parse_headers(block) == {"accept": "text/html, application/json"}


        def test_colon_inside_value():
            """Splits only on the first colon"""
            assert parse_headers("Host: example.com:8080") == {"host": "example.com:8080"}


        def test_trailing_line_break():
            """Ignores empty lines"""
            assert parse_headers("X-Id: 7\r\n\r\n") == {"x-id": "7"}


        def test_malformed_line():
            """Rejects a line without a colon"""
            with pytest.raises(ValueError):
                parse_headers("not a header")
      `,
    },
    hint: 'line.partition(":") splits on the first colon only. Lowercase the name before checking whether it was already seen.',
    explanation:
      'Header names are case-insensitive, so normalizing them is required to merge repeats. Partitioning on the first colon keeps values such as host:port intact.',
  },
  {
    type: 'code',
    id: 'py-http-3',
    topic: 'py-http',
    title: 'Write a response',
    prompt:
      'Write build_response(status, body=None) that returns HTTP/1.1 response bytes: a status line with the standard reason phrase, a Content-Length header, and Content-Type: application/json only when there is a body. Lines end with "\\r\\n" and a blank line separates headers from the body. Encode the body with json.dumps(body, ensure_ascii=False) as UTF-8.',
    filename: 'solution.py',
    exports: ['build_response'],
    starter: py`
      import json
      from http import HTTPStatus


      def build_response(status: int, body: dict | None = None) -> bytes:
          reason = HTTPStatus(status).phrase
          ...
    `,
    solution: py`
      import json
      from http import HTTPStatus


      def build_response(status: int, body: dict | None = None) -> bytes:
          reason = HTTPStatus(status).phrase
          lines = [f"HTTP/1.1 {status} {reason}"]
          payload = b""
          if body is not None:
              payload = json.dumps(body, ensure_ascii=False).encode("utf-8")
              lines.append("Content-Type: application/json")
          lines.append(f"Content-Length: {len(payload)}")
          return ("\r\n".join(lines) + "\r\n\r\n").encode("ascii") + payload
    `,
    support: {
      'conftest.py': py`
        import pytest


        @pytest.fixture
        def split_response():
            """Split response bytes into (status line, headers dict, body bytes)."""

            def split(raw):
                head, _, body = raw.partition(b"\r\n\r\n")
                status, *lines = head.decode("ascii").split("\r\n")
                headers = dict(line.split(": ", 1) for line in lines)
                return status, {k.lower(): v for k, v in headers.items()}, body

            return split
      `,
    },
    visible: {
      'test_examples.py': py`
        import json

        from solution import build_response


        def test_json_response(split_response):
            """Builds a 200 response with a JSON body"""
            status, headers, body = split_response(build_response(200, {"ok": True}))
            assert status == "HTTP/1.1 200 OK"
            assert headers["content-type"] == "application/json"
            assert json.loads(body) == {"ok": True}
            assert headers["content-length"] == str(len(body))
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import build_response


        def test_reason_phrase(split_response):
            """Uses the standard reason phrase"""
            assert split_response(build_response(404, {"detail": "missing"}))[0] == "HTTP/1.1 404 Not Found"


        def test_length_counts_bytes(split_response):
            """Content-Length counts UTF-8 bytes, not characters"""
            _, headers, body = split_response(build_response(200, {"name": "Café"}))
            assert body == '{"name": "Café"}'.encode("utf-8")
            assert headers["content-length"] == str(len(body)) == "17"


        def test_no_content(split_response):
            """A response without a body has length 0 and no content type"""
            raw = build_response(204)
            status, headers, body = split_response(raw)
            assert status == "HTTP/1.1 204 No Content"
            assert headers == {"content-length": "0"}
            assert body == b""
            assert raw.endswith(b"\r\n\r\n")
      `,
    },
    hint: 'Encode the body first so len(payload) counts bytes. Join header lines with "\\r\\n", then add "\\r\\n\\r\\n" before the body.',
    explanation:
      'Content-Length is a byte count. "Café" is 4 characters but 5 UTF-8 bytes, so measuring the string would truncate the body for clients. HTTPStatus(status).phrase supplies the standard reason text.',
  },
  {
    type: 'code',
    id: 'py-pydantic-1',
    topic: 'py-pydantic',
    title: 'A signup model',
    prompt:
      'Create a Pydantic model Signup with: username, 3–20 characters of lowercase letters, digits or underscores; age, an int of at least 13; and newsletter, a bool that defaults to False.',
    filename: 'solution.py',
    exports: ['Signup'],
    starter: py`
      from pydantic import BaseModel, Field


      class Signup(BaseModel):
          ...
    `,
    solution: py`
      from pydantic import BaseModel, Field


      class Signup(BaseModel):
          username: str = Field(min_length=3, max_length=20, pattern=r"^[a-z0-9_]+$")
          age: int = Field(ge=13)
          newsletter: bool = False
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Signup


        def test_valid_signup():
            """Accepts valid data and converts numeric strings"""
            signup = Signup(username="ada_99", age="21")
            assert signup.age == 21
            assert signup.newsletter is False


        def test_short_username():
            """Rejects a username shorter than 3 characters"""
            with pytest.raises(ValidationError):
                Signup(username="ab", age=30)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Signup


        @pytest.mark.parametrize(
            "data",
            [
                {"username": "a" * 21, "age": 30},
                {"username": "Ada", "age": 30},
                {"username": "ada-dev", "age": 30},
                {"username": "ada", "age": 12},
                {"username": "ada"},
            ],
        )
        def test_rejects_invalid(data):
            """Rejects long, uppercase or hyphenated names, under-13s and missing age"""
            with pytest.raises(ValidationError):
                Signup(**data)


        def test_boundaries():
            """Accepts 20 characters and age 13"""
            assert Signup(username="a" * 20, age=13, newsletter=True).newsletter is True
      `,
    },
    hint: 'Field(min_length=3, max_length=20, pattern=r"^[a-z0-9_]+$") constrains a string; Field(ge=13) means greater than or equal to 13.',
    explanation:
      'Type hints and Field constraints declare every rule in one place, and Pydantic reports all violations together. In the default lax mode, "21" is converted to 21 for an int field.',
  },
  {
    type: 'code',
    id: 'py-pydantic-2',
    topic: 'py-pydantic',
    title: 'Nested models',
    prompt:
      'Create Dimensions with width_cm and height_cm (floats greater than 0), and Product with name (at least 1 character), price_cents (int greater than 0), tags (list of str, default empty) and an optional size (Dimensions or None, default None).',
    filename: 'solution.py',
    exports: ['Dimensions', 'Product'],
    starter: py`
      from pydantic import BaseModel, Field


      class Dimensions(BaseModel):
          ...


      class Product(BaseModel):
          ...
    `,
    solution: py`
      from pydantic import BaseModel, Field


      class Dimensions(BaseModel):
          width_cm: float = Field(gt=0)
          height_cm: float = Field(gt=0)


      class Product(BaseModel):
          name: str = Field(min_length=1)
          price_cents: int = Field(gt=0)
          tags: list[str] = []
          size: Dimensions | None = None
    `,
    visible: {
      'test_examples.py': py`
        from solution import Product


        def test_nested_size():
            """Validates nested data into a Dimensions model"""
            lamp = Product.model_validate(
                {"name": "Lamp", "price_cents": 1999, "size": {"width_cm": 20, "height_cm": 40}}
            )
            assert lamp.size.height_cm == 40
            assert lamp.model_dump() == {
                "name": "Lamp",
                "price_cents": 1999,
                "tags": [],
                "size": {"width_cm": 20.0, "height_cm": 40.0},
            }
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Product


        def test_error_location_is_nested():
            """Reports the nested field that failed"""
            with pytest.raises(ValidationError) as info:
                Product(name="Lamp", price_cents=100, size={"width_cm": 0, "height_cm": 5})
            assert [e["loc"] for e in info.value.errors()] == [("size", "width_cm")]


        def test_defaults_are_independent():
            """Each product gets its own tags list"""
            first, second = Product(name="A", price_cents=1), Product(name="B", price_cents=1)
            first.tags.append("sale")
            assert second.tags == []
            assert second.size is None


        @pytest.mark.parametrize("data", [{"name": "", "price_cents": 1}, {"name": "A", "price_cents": 0}])
        def test_rejects_invalid_product(data):
            """Rejects an empty name and a zero price"""
            with pytest.raises(ValidationError):
                Product(**data)
      `,
    },
    hint: 'A model can be a field type. Write size: Dimensions | None = None for an optional nested object.',
    explanation:
      'Nested models validate nested JSON and report precise locations such as ("size", "width_cm"). Pydantic copies a default such as [] for each instance, so the mutable-default trap of plain functions does not apply.',
  },
  {
    type: 'code',
    id: 'py-pydantic-3',
    topic: 'py-pydantic',
    title: 'Report every problem',
    prompt:
      'Write validate_signup(data) that returns (Signup, []) for valid data. For invalid data, return (None, fields): a sorted list of the dotted paths that failed, such as ["address.postcode", "age"]. The models are provided.',
    filename: 'solution.py',
    exports: ['validate_signup', 'Signup'],
    starter: py`
      from pydantic import BaseModel, Field, ValidationError


      class Address(BaseModel):
          city: str = Field(min_length=1)
          postcode: str = Field(pattern=r"^\d{4,5}$")


      class Signup(BaseModel):
          username: str = Field(min_length=3)
          age: int = Field(ge=13)
          address: Address


      def validate_signup(data: dict) -> tuple[Signup | None, list[str]]:
          ...
    `,
    solution: py`
      from pydantic import BaseModel, Field, ValidationError


      class Address(BaseModel):
          city: str = Field(min_length=1)
          postcode: str = Field(pattern=r"^\d{4,5}$")


      class Signup(BaseModel):
          username: str = Field(min_length=3)
          age: int = Field(ge=13)
          address: Address


      def validate_signup(data: dict) -> tuple[Signup | None, list[str]]:
          try:
              return Signup.model_validate(data), []
          except ValidationError as exc:
              fields = {".".join(str(part) for part in error["loc"]) for error in exc.errors()}
              return None, sorted(fields)
    `,
    visible: {
      'test_examples.py': py`
        from solution import Signup, validate_signup

        ADDRESS = {"city": "Berlin", "postcode": "10115"}


        def test_valid():
            """Returns the model and no errors"""
            signup, errors = validate_signup({"username": "ada", "age": 30, "address": ADDRESS})
            assert isinstance(signup, Signup) and errors == []


        def test_lists_failed_fields():
            """Lists every failed field, sorted"""
            assert validate_signup({"username": "x", "age": 5, "address": ADDRESS}) == (None, ["age", "username"])
      `,
    },
    hidden: {
      'test_extra.py': py`
        from solution import validate_signup


        def test_nested_path():
            """Joins nested locations with dots"""
            data = {"username": "ada", "age": 30, "address": {"city": "Berlin", "postcode": "1A"}}
            assert validate_signup(data) == (None, ["address.postcode"])


        def test_missing_field():
            """Reports a missing nested object"""
            assert validate_signup({"username": "ada", "age": 30}) == (None, ["address"])


        def test_no_duplicates():
            """Lists each field once"""
            data = {"username": "ada", "age": "old", "address": {"city": "", "postcode": "x"}}
            assert validate_signup(data) == (None, ["address.city", "address.postcode", "age"])
      `,
    },
    hint: 'Catch ValidationError and read exc.errors(). Each error has a "loc" tuple such as ("address", "postcode"); join its parts with ".".',
    explanation:
      'ValidationError collects every problem rather than stopping at the first. Its structured "loc" paths are what FastAPI turns into a 422 response, and they let a form highlight exactly the fields to fix.',
  },
  {
    type: 'code',
    id: 'py-validators-1',
    topic: 'py-validators',
    title: 'Normalize, then check',
    prompt:
      'Create Account with a username of 3–20 characters. Strip spaces and lowercase it before the length check, so "  Ab  " is too short. Then reject the reserved names admin, root and support. Non-string input must still fail as a ValidationError.',
    filename: 'solution.py',
    exports: ['Account'],
    starter: py`
      from pydantic import BaseModel, Field, field_validator

      RESERVED = {"admin", "root", "support"}


      class Account(BaseModel):
          username: str = Field(min_length=3, max_length=20)
    `,
    solution: py`
      from pydantic import BaseModel, Field, field_validator

      RESERVED = {"admin", "root", "support"}


      class Account(BaseModel):
          username: str = Field(min_length=3, max_length=20)

          @field_validator("username", mode="before")
          @classmethod
          def normalize(cls, value):
              return value.strip().lower() if isinstance(value, str) else value

          @field_validator("username")
          @classmethod
          def not_reserved(cls, value: str) -> str:
              if value in RESERVED:
                  raise ValueError("this username is reserved")
              return value
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Account


        def test_normalizes():
            """Strips and lowercases the username"""
            assert Account(username="  Ada_Dev ").username == "ada_dev"


        def test_reserved():
            """Rejects a reserved name"""
            with pytest.raises(ValidationError):
                Account(username="admin")
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Account


        @pytest.mark.parametrize("value", [" ADMIN ", "  Ab  ", "a" * 21, 123])
        def test_rejects(value):
            """Rejects reserved names after normalizing, short names after stripping, and non-strings"""
            with pytest.raises(ValidationError):
                Account(username=value)


        def test_twenty_characters():
            """Accepts exactly 20 characters"""
            assert Account(username="B" * 20).username == "b" * 20
      `,
    },
    hint: 'A field_validator with mode="before" runs before the type and length checks and receives raw input of any type. A default ("after") validator receives the checked string.',
    explanation:
      'Order matters: constraints run on whatever the before-validator returns, so normalizing first means the length check sees "ab". Returning non-strings unchanged lets Pydantic produce a proper ValidationError instead of an AttributeError.',
  },
  {
    type: 'code',
    id: 'py-validators-2',
    topic: 'py-validators',
    title: 'Rules across fields',
    prompt:
      'Create Booking with room (str), check_in and check_out (dates), and guests (1–4). check_out must be after check_in, and stays are limited to 14 nights. Add a nights property.',
    filename: 'solution.py',
    exports: ['Booking'],
    starter: py`
      from datetime import date

      from pydantic import BaseModel, Field, model_validator


      class Booking(BaseModel):
          ...
    `,
    solution: py`
      from datetime import date

      from pydantic import BaseModel, Field, model_validator


      class Booking(BaseModel):
          room: str
          check_in: date
          check_out: date
          guests: int = Field(ge=1, le=4)

          @property
          def nights(self) -> int:
              return (self.check_out - self.check_in).days

          @model_validator(mode="after")
          def check_dates(self) -> "Booking":
              if self.nights < 1:
                  raise ValueError("check_out must be after check_in")
              if self.nights > 14:
                  raise ValueError("stays are limited to 14 nights")
              return self
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Booking


        def test_parses_iso_dates():
            """Parses ISO date strings and counts nights"""
            booking = Booking(room="12", check_in="2026-03-01", check_out="2026-03-04", guests=2)
            assert booking.nights == 3


        def test_check_out_before_check_in():
            """Rejects a check-out before check-in"""
            with pytest.raises(ValidationError):
                Booking(room="12", check_in="2026-03-04", check_out="2026-03-01", guests=2)
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import Booking


        def test_fourteen_nights_allowed():
            """Allows exactly 14 nights"""
            assert Booking(room="1", check_in="2026-03-01", check_out="2026-03-15", guests=1).nights == 14


        @pytest.mark.parametrize(
            "check_out, guests",
            [("2026-03-01", 2), ("2026-03-16", 2), ("2026-03-02", 0), ("2026-03-02", 5)],
        )
        def test_rejects(check_out, guests):
            """Rejects same-day, too long, empty and overfull bookings"""
            with pytest.raises(ValidationError):
                Booking(room="1", check_in="2026-03-01", check_out=check_out, guests=guests)
      `,
    },
    hint: '@model_validator(mode="after") receives the validated model as self. Raise ValueError for a broken rule and return self otherwise.',
    explanation:
      'Field validators see one value; a rule that compares two fields belongs in a model validator that runs after every field has been parsed into a real date.',
  },
  {
    type: 'code',
    id: 'py-validators-3',
    topic: 'py-validators',
    title: 'Strict and closed',
    prompt:
      'Create PaymentRequest that rejects unknown fields. amount_cents is a strict int greater than 0 (the string "100" is not allowed), currency is one of "EUR", "USD" or "GBP", and capture is a strict bool that defaults to True.',
    filename: 'solution.py',
    exports: ['PaymentRequest'],
    starter: py`
      from typing import Literal

      from pydantic import BaseModel, ConfigDict, Field


      class PaymentRequest(BaseModel):
          ...
    `,
    solution: py`
      from typing import Literal

      from pydantic import BaseModel, ConfigDict, Field


      class PaymentRequest(BaseModel):
          model_config = ConfigDict(extra="forbid")

          amount_cents: int = Field(gt=0, strict=True)
          currency: Literal["EUR", "USD", "GBP"]
          capture: bool = Field(default=True, strict=True)
    `,
    visible: {
      'test_examples.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import PaymentRequest


        def test_valid():
            """Accepts a valid payment and defaults capture to True"""
            payment = PaymentRequest(amount_cents=1999, currency="EUR")
            assert payment.capture is True


        def test_typo_in_field_name():
            """Rejects an unknown field instead of ignoring it"""
            with pytest.raises(ValidationError) as info:
                PaymentRequest(amount_cents=100, currency="EUR", captur=False)
            assert info.value.errors()[0]["type"] == "extra_forbidden"
      `,
    },
    hidden: {
      'test_extra.py': py`
        import pytest
        from pydantic import ValidationError
        from solution import PaymentRequest


        @pytest.mark.parametrize(
            "data",
            [
                {"amount_cents": "100", "currency": "EUR"},
                {"amount_cents": 0, "currency": "EUR"},
                {"amount_cents": 100, "currency": "eur"},
                {"amount_cents": 100, "currency": "EUR", "capture": "yes"},
                {"amount_cents": 100, "currency": "EUR", "capture": 1},
            ],
        )
        def test_strict_rules(data):
            """Rejects numeric strings, zero, unknown currencies and non-bool capture"""
            with pytest.raises(ValidationError):
                PaymentRequest(**data)
      `,
    },
    hint: 'model_config = ConfigDict(extra="forbid") rejects unknown keys. Field(strict=True) turns off conversion for one field, and Literal[...] limits a value to fixed options.',
    explanation:
      'Lax conversion is friendly for forms but risky for payments: "100" and 1 silently becoming 100 and True can hide client bugs. Forbidding extra fields turns typos such as captur into clear errors.',
  },
];
