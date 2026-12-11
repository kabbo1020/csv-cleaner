# csv-cleaner

Clean up a messy CSV export in one command: stray spaces around values,
completely empty rows, and duplicated rows — the usual mess from
spreadsheets, form exports, and hand-edited files.

No dependencies. The parser correctly handles quoted fields, escaped
quotes (`""`), commas and newlines inside quotes, and CRLF files, so
cleaning never corrupts your data.

## Requirements

[Bun](https://bun.sh) (runs the TypeScript directly, nothing to install):

```bash
bun run src/cli.ts --help
```

## Usage

```bash
# Clean and print to the terminal
bun run src/cli.ts examples/messy.csv --dedupe --lower-headers

# Write to a new file instead
bun run src/cli.ts contacts.csv --dedupe -o contacts-clean.csv

# Pipe through it
cat export.csv | bun run src/cli.ts - --dedupe > clean.csv
```

By default it trims leading/trailing spaces in every cell and removes
completely empty rows (the header row is always kept). Options:

| Option            | Effect                                             |
| ----------------- | -------------------------------------------------- |
| `--dedupe`        | Remove exact duplicate data rows                   |
| `--lower-headers` | Lowercase the header row (`Name` → `name`)         |
| `--no-trim`       | Keep leading/trailing spaces in cells              |
| `--keep-empty`    | Keep completely empty rows                         |
| `-o, --output`    | Write to a file instead of stdout                  |

The cleaned CSV goes to stdout (or the output file) and a one-line
summary — rows in, rows out, what was removed — goes to stderr, so
piping the result into another tool stays clean.

Example: `examples/messy.csv` with `--dedupe --lower-headers` becomes

```csv
name,city,note
Rahim,Dhaka,"likes tea, a lot"
Karim,Chattogram,regular
```

## Tests

```bash
bun test
```

## License

MIT — see [LICENSE](LICENSE).
