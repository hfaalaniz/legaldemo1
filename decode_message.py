import requests
from html.parser import HTMLParser


class TableParser(HTMLParser):
    """Extracts table cell text from Google Docs published HTML."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self._current_row = []
        self._current_cell = None
        self._in_cell = False

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self._current_row = []
        elif tag in ("td", "th"):
            self._current_cell = []
            self._in_cell = True

    def handle_endtag(self, tag):
        if tag in ("td", "th"):
            self._current_row.append("".join(self._current_cell).strip())
            self._in_cell = False
            self._current_cell = None
        elif tag == "tr":
            if self._current_row:
                self.rows.append(self._current_row)

    def handle_data(self, data):
        if self._in_cell:
            self._current_cell.append(data)


def decode_secret_message(url: str) -> None:
    response = requests.get(url)
    response.raise_for_status()

    parser = TableParser()
    parser.feed(response.text)

    rows = parser.rows
    if not rows:
        print("No data found in document.")
        return

    # Skip header row
    grid = {}
    max_x = 0
    max_y = 0

    for row in rows[1:]:
        if len(row) < 3:
            continue
        try:
            x = int(row[0])
            char = row[1]
            y = int(row[2])
        except ValueError:
            continue

        grid[(x, y)] = char
        if x > max_x:
            max_x = x
        if y > max_y:
            max_y = y

    # y=0 is the top row, x increases rightward
    for row_idx in range(max_y + 1):
        print("".join(grid.get((col, row_idx), " ") for col in range(max_x + 1)))


import sys

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    # Replace this URL with the actual Google Docs URL from the exercise
    url = "https://docs.google.com/document/d/e/2PACX-1vSvM5gDlNvt7npYHhp_XfsJvuntUhq184By5xO_pA4b_gCWeXb6dM6ZxwN8rE6S4ghUsCj2VKR21oEP/pub"
    decode_secret_message(url)
