# Code structure and tests

[← README](../README.md)

## Code structure

`latex2quiz.py` is intentionally a small compatibility launcher. The
implementation is divided by responsibility under `latex2quiz_lib/`:

- `source.py` parses multiple-choice and written LaTeX questions.
- `alttext.py` converts rendered LaTeX fragments to Unicode alternatives.
- `render.py` creates the PNG resources.
- `qti.py` builds QTI 2.1 item and manifest XML.
- `htmltext.py` converts LaTeX fragments to HTML with MathJax delimiters.
- `learnosity.py` builds WISEflow's Learnosity item JSON.
- `package.py` renders, validates, and writes the ZIP package and JSON file.
- `pdf.py` writes the PDFs with one question per page.
- `frames.py` reads the header and footer images and places them in HTML.
- `cli.py` implements command-line validation and reporting.
- `model.py` contains the shared immutable data structures and errors.

The compatibility launcher re-exports the previous Python API, so existing
imports and command lines continue to work; a test checks that it re-exports
every definition. The browser version loads the modules listed in
`PYTHON_MODULES` in `web/app.js`, which a test also keeps in sync.

## Tests

Run the test suite with `python3 -m unittest discover -s tests -v`. It
checks:

- **QTI:** every generated item and the manifest are well-formed XML, the
  manifest lists exactly the files in the package, each question gets the
  expected interaction, and the score mappings add up exactly to the
  question's points (also when they split into thirds).
- **Learnosity JSON:** the items have the structure, reference consistency,
  score fields and types of the WISEflow export in `tests/fixtures`
  (checked by `validate_learnosity.py`, which can also be run on any produced
  file), and for every problem set in the repository the correct answers and
  scores agree with the QTI items.
- **All example problem sets** (22 in Danish and English) parse, and their
  translations have the same structure as the originals.
- **The web version** produces the same output as the command line: the QTI
  XML and the image sizes are identical, and the images differ only in
  anti-aliasing.
- **The test page** grades every problem of every problem set, in the
  yes/no and the plain QTI form, as the scoring rule says (run in Node; the
  test is skipped without it), and lists exactly the committed example
  packages.

Generated files have also been imported and tested by hand in Canvas (QTI)
and in WISEflow (Learnosity JSON).
