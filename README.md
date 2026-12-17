# latex2quiz: LaTeX exams to Canvas and WISEflow

`latex2quiz` converts exam problems written in LaTeX, with a small set of exam
macros, into the formats online exam systems import:

- **QTI 2.1**, a ZIP item bank for Canvas. Problems are rendered by LaTeX as
  images, so figures, pseudocode and mathematics look as in the printed exam.
- **Learnosity JSON**, the native item format of WISEflow, with editable HTML
  and MathJax.
- **PDFs** with one question per page, with and without answers.

Multiple-choice questions get partial credit: wrong choices cost points, but a
question never scores below zero. Written problems become essay items. The
problem sets in `ad-exams/` and `dma-exams/` are examples of the format.

**Try it in the browser:** <https://rasmus-pagh.github.io/latex2quiz/> shows
and exports a problem set with nothing to install; the files never leave your
computer. It is a prototype and less robust than the command line. A
[test page](https://rasmus-pagh.github.io/latex2quiz/web/quiz.html) lets you
take the multiple-choice problems of an example exam or a QTI package and
have them graded.

## Quick start

Requires Python 3.9+, `pdflatex` and Poppler's `pdftoppm` (on macOS: MacTeX
and `brew install poppler`).

```sh
python3 latex2quiz.py exam.tex                       # exam-qti.zip for Canvas
python3 latex2quiz.py --format learnosity exam.tex   # exam-learnosity.json for WISEflow
python3 latex2quiz.py --format pdf exam.tex          # PDFs with and without answers
python3 latex2quiz.py --check exam.tex               # validate only
```

A minimal problem:

```tex
\multiplechoicestart
\question{Asymptotic growth}
Which function grows fastest as $n \to \infty$?
\oneanswer
\optionsstart
\answer $n^2$
\answer $2^n$ \correct
\answer $n \log n$
\optionsend
\explanation{Exponential growth eventually dominates every polynomial.}
\multiplechoiceend
```

The Danish macro names (`\spoergsmaal`, `\svar`, `\korrekt`, ...) work as
well; see [Authoring format](docs/authoring.md#english-macro-names).

In Canvas, each option becomes a "yes" and a "no" choice by default, because
that is the only way to make Canvas score multiple-answer questions as
intended. Always preview imported items and check their points before an
exam.

## Documentation

- [Command-line use](docs/usage.md): all formats and options, header and
  footer images, validating WISEflow files.
- [Authoring format](docs/authoring.md): the macros, points, written
  problems, English macro names, and the exam templates.
- [Output formats, scoring and import](docs/output-formats.md): what the QTI
  and WISEflow files contain, why Canvas gets yes/no choices, and import
  caveats.
- [Browser version](docs/browser.md): using, hosting and rebuilding it.
- [Code structure and tests](docs/development.md).

## License

The software is licensed under the MIT License, copyright Rasmus Pagh; see
[LICENSE](LICENSE). The exam problems are licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): those in `ad-exams/`
are copyright Mikkel Abrahamsen, Rasmus Pagh and Amir Yehudayoff, and those in
`dma-exams/` are copyright Mikkel Abrahamsen and Rasmus Pagh. See the LICENSE
file in each folder. The browser version includes third-party software
(BusyTeX and TeX Live files) under its own licenses, listed in
[web/THIRD-PARTY-LICENSES.md](web/THIRD-PARTY-LICENSES.md).
