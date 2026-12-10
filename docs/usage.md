# Command-line use

[← README](../README.md)

## Requirements

- Python 3.9 or newer (no Python packages are required)
- `pdflatex`, including the LaTeX packages used by the exam
- Poppler's `pdftoppm`

On macOS, MacTeX supplies `pdflatex`, and `brew install poppler` supplies
`pdftoppm`. A problem set without its own preamble may use the packages
amsmath, amssymb, graphicx, enumitem, xspace, TikZ, calc, fancybox, clrscode3e
and adjustbox; others can be added with `--preamble`.

## QTI for Canvas

```sh
python3 latex2quiz.py ad-exams/danish/ad-problems-2025-june.tex
```

This writes `ad-exams/danish/ad-problems-2025-june-qti.zip`. Choose QTI 2.1
when the importer asks for a version. Useful options:

```sh
# Parse and validate only; this does not require LaTeX.
python3 latex2quiz.py --check ad-exams/danish/ad-problems-2025-june.tex

# Change the default score and shuffle MC choices.
python3 latex2quiz.py --points 4 --shuffle -o exam-qti.zip exam.tex

# Suggest taller written-response fields.
python3 latex2quiz.py --written-lines 20 exam.tex

# Add course-specific packages or macros when converting a fragment that has
# no document preamble of its own.
python3 latex2quiz.py --preamble my-exam-preamble.tex questions.tex

# Export the options themselves as choices instead of yes/no pairs.
python3 latex2quiz.py --no-yes-no exam.tex
```

`--title` sets the item bank's title (default: the file name without `.tex`).
Run `python3 latex2quiz.py --help` for all options.

## WISEflow JSON (Learnosity items)

```sh
# Write ad-exams/danish/ad-problems-2025-june-learnosity.json instead of a QTI package.
python3 latex2quiz.py --format learnosity ad-exams/danish/ad-problems-2025-june.tex

# Write both formats; -o names the ZIP and --json-output the JSON.
python3 latex2quiz.py --format both --json-output bank.json ad-exams/danish/ad-problems-2025-june.tex

# Use WISEflow's own essay question type, copied from an export of any item
# bank made in the target WISEflow environment.
python3 latex2quiz.py --format learnosity --essay-template WISEflow-export.json exam.tex
```

Related options: `--html-dpi` (resolution of figures embedded in the HTML,
default 384), `--essay-images` (render each written question as one image)
and `--essay-single` (one response field per written section instead of one
per `\subquestion`). See [Output formats](output-formats.md#learnosity-json-for-wiseflow).

Before uploading, check a produced file mechanically:

```sh
python3 validate_learnosity.py bank.json --fixture tests/fixtures/wiseflow-export.json
```

The validator checks the item structure, reference consistency, scoring
fields and types, and the option/answer mapping, and exits non-zero on any
problem. With `--fixture` it also lists key differences against a WISEflow
export at every nesting level, which is informational.

## PDFs with one question per page

```sh
# Write ad-problems-2025-june-without-answers.pdf and
# ad-problems-2025-june-with-answers.pdf next to the problem set.
python3 latex2quiz.py --format pdf ad-exams/danish/ad-problems-2025-june.tex

# English labels, and the PDFs in another folder.
python3 latex2quiz.py --format pdf --language en -o pdfs ad-exams/english/ad-problems-2025-june.tex
```

Every multiple-choice question and every written problem starts on a new
page; a long problem continues onto the next. The header shows the problem
file's name without `.tex` and the page number. The version with answers also
says "Med svar" ("With answers") in the header, ticks the correct choices, and
prints the explanations (leave them out with `--no-feedback`). `--language`
sets the language of the header and labels (default `da`). The PDFs contain
only the problems; for an exam with a front page, use the course folder's
`template.tex` (see [Authoring](authoring.md#exam-files-and-pdf-templates)).

## Header and footer images

```sh
# Show banner.png above and logo.jpg below every problem.
python3 latex2quiz.py --header-image banner.png --footer-image logo.jpg exam.tex
```

`--header-image` and `--footer-image` personalize the output, for example
with a course or university banner. Each takes a PNG or JPEG file, shown at
the full width of the problem text (616 CSS pixels on screen, 160 mm in the
PDF), so a wide, low image works best: about 2000 × 200 pixels for a header,
and under 100 KB, since the WISEflow JSON embeds a copy in every question.
Either option may be used alone. They apply to every output format but are
available only on the command line, not in the browser version:

- **QTI:** the header comes before the question and the footer after the
  choices or the response field. The package contains each image once, as
  `items/assets/header.png` (or `.jpg`) and `items/assets/footer.png`.
- **WISEflow JSON:** the images are embedded in the question text. Because
  the options of a multiple-choice question always follow its text, the
  footer there comes after the question text and before the options. For a
  written problem with several parts, the header opens the first part and
  the footer closes the last.
- **PDF:** each problem starts with the header, and the footer sits at the
  bottom of the problem's last page.

The images have empty alternative text, so screen readers skip them; do not
put information students need in them.
