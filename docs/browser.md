# Browser version (prototype)

[← README](../README.md)

<https://rasmus-pagh.github.io/latex2quiz/> runs the converter entirely in
the browser, with nothing to install: exam files never leave the computer. It
is a prototype and less robust than the command line.

## Using it

Select the problem set together with the files it uses (figure PDFs,
`skriftlige.tex`). The page finds the problem set among them (the `.tex` file
with `\multiplechoicestart`; a chooser appears only if several files have
one), takes the language of the instructions from the macro names (English
names give English), and shows the problems right away, one sheet per
problem, typeset by LaTeX: the question, its choices and the explanation.
**Show answers** switches the marks on the correct choices and the
explanations on and off without compiling again. A whole exam takes about 5
seconds once TeX is loaded. The status panel is visible only while the page
works or when something fails.

**Export to QTI** and **Export to WISEflow** download the converted files.
They match the command line: the QTI XML and the image sizes are identical,
and the images differ only in anti-aliasing. The QTI export reuses the images
already shown, so it takes well under a second; the WISEflow export renders
its figures at a higher resolution and takes a second or two.

Limitations: Pyodide and pdf.js load from public CDNs, so the page needs
internet access; only Chrome has been tested; `--preamble`,
`--essay-template` and header and footer images are not available in the
page; it can compile only the LaTeX packages it bundles (listed in
`web/texlive-files.txt`), and a document that needs a package or font
missing even from the full bundles fails with the TeX log.

## Taking a test

`web/quiz.html`
([online](https://rasmus-pagh.github.io/latex2quiz/web/quiz.html)) lets
you take the multiple-choice problems of an exam and have them graded. It
offers the example exams in the repository (their committed `-qti.zip`
packages) or a QTI 2.1 package you select, such as one exported by the
converter or `latex2quiz.py`. Written problems are left out. It needs no
Python or TeX, so a test opens in a second or so; a link of the form
`quiz.html#example=ad-exams/danish/ad-problems-2025-june-qti.zip` opens
an example directly.

After a test is chosen, the start page explains its scoring (including the
negative points for ticking a wrong option) and **Start quiz** opens the
first problem; a link on every problem leads back. Each problem shows a checkbox per option. For a package in the default
yes/no form, the options are listed, numbered, in the problem text and the
checkboxes are numbered: a ticked option counts as "yes" and an unticked
one as "no". A problem with nothing ticked counts as not answered and
scores 0. Grading uses the package's own score mapping and bounds (QTI's
`mapResponse`), so the scores are those Canvas gives for the same choices.
After submitting, the page shows the score per problem and in total, the
correct options and the explanations. The texts of a test are in Danish
for a Danish package (`xml:lang` of its items) and in English otherwise; a
"?" next to the options explains how they are graded. Answers are kept in the browser's
local storage, so a reload does not lose them; nothing is sent anywhere.

The page loads [fflate](https://github.com/101arrowz/fflate) from a CDN
to unpack the ZIP file. Its grading code (`web/quiz-core.js`) has no
browser dependencies, and a test runs it in Node on every problem set, in
both QTI forms.

## How it works

The Python code runs unchanged in [Pyodide](https://pyodide.org); LaTeX is
compiled by [BusyTeX](https://github.com/busytex/busytex) (TeX Live 2023
compiled to WebAssembly) in a worker, and
[pdf.js](https://mozilla.github.io/pdf.js/) turns the PDF pages into PNG
images.

The page loads only a small TeX bundle, so the first conversion downloads
about 45 MB (mostly the 30 MB TeX engine); the browser caches it. If a
document needs a TeX file outside the small bundle, or LaTeX has to
substitute a missing font, the page loads the full bundles and compiles
again, provided they are on the server.

## Hosting and rebuilding

The repository includes the files the browser version needs, so it runs from
GitHub Pages (Settings → Pages → deploy from the `main` branch, root folder)
at `https://<user>.github.io/latex2quiz/`. These files come from BusyTeX and
TeX Live and keep their own licenses (LPPL, GPL, OFL and others); see
[web/THIRD-PARTY-LICENSES.md](../web/THIRD-PARTY-LICENSES.md).

Running `web/setup.py` is needed only to rebuild them, or to add the full TeX
Live bundles for the fallback. Run it on a machine with TeX Live 2023 (the
version BusyTeX is built from):

```sh
python3 web/setup.py
```

This downloads BusyTeX and its TeX Live package bundles (about 210 MB) into
`web/vendor/busytex/`, and packs the files the exams actually use, listed in
`web/texlive-files.txt`, into a small bundle of about 9 MB
(`latex2quiz-texlive.js` and `.data`). It also copies the packages the
bundles lack (PGF/TikZ, preview, and a few cm-super fonts) from the local TeX
installation into `web/vendor/texmf-extra.json`. Then serve the repository
root and open the page:

```sh
python3 -m http.server 8000
# open http://localhost:8000/web/
```

When an exam starts using a new LaTeX package or font, run
`python3 web/update_tex_files.py` (it compiles every problem set with the
local TeX and records the files read) and then `web/setup.py` again, so the
small bundle keeps covering all exams.

To host the test page, serve `web/quiz.html`, `web/quiz.js`,
`web/quiz-core.js` and the example packages. To host the converter elsewhere, serve these files from the repository:
`web/index.html`, `web/app.js`, `web/latex2quiz_web.py`,
`latex2quiz_lib/*.py`, `web/vendor/texmf-extra.json`, and from
`web/vendor/busytex/` the files `busytex.js`, `busytex.wasm`,
`busytex_pipeline.js`, `busytex_worker.js` and `latex2quiz-texlive.js`/`.data`.
Add the other `.js`/`.data` pairs there to enable the fallback; the largest
file is then 105 MB instead of 30 MB.
