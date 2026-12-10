# Output formats, scoring and import

[← README](../README.md)

## QTI 2.1 for Canvas

Each question is an `assessmentItem` with a `choiceInteraction` (multiple
choice) or an `extendedTextInteraction` (written problems, one ordered essay
per section), and the package has an `imsmanifest.xml` with one resource per
item. Question text, choices and explanations are rendered by LaTeX into PNG
images, so figures, TikZ, pseudocode and mathematics look as in the printed
exam; every image has a Unicode text alternative. Explanations
(`\explanation`) become general feedback.

Scoring uses standard `mapResponse` mappings: each correct choice adds and
each wrong choice subtracts, so that selecting nothing or everything gives 0
points, and the score of a question is never below 0. By default each option
becomes a "yes" and a "no" choice; see
[Yes and no choices](#yes-and-no-choices-in-qti).

The package is intentionally a QTI 2.1 item bank. Exam settings such as time
limits, appendix tools, release rules, item order, and total grading policy
remain platform settings and are not inferred from the LaTeX document.

### Yes and no choices in QTI

Canvas New Quizzes does not keep the per-choice scores of the QTI mapping.
Its `PartialScore` rule gives the question's points divided by the number of
correct choices for every selected correct choice, and deducts the same
amount for every selected incorrect choice. A wrong choice therefore costs
exactly as much as a right choice earns, however many of each the question
has. That rewards guessing when most choices are correct: on a 4-point
question with 4 correct choices out of 6, each choice is worth 1 point, and
selecting all six gives 4 − 2 = 2 points. When most choices are wrong, it
punishes a single mistake hard. Canvas's only built-in alternative,
`Exact Match`, removes partial credit altogether.

Canvas's rule gives the intended scores exactly when half of an item's
choices are correct, which ordinary questions rarely satisfy. By default,
therefore, the QTI package lists each multiple-choice question's options,
numbered, in the question text and gives each option two choices, "1: ja"
and "1: nej" (yes and no), of which exactly one is correct. Students answer
yes or no for every option. Each choice is then worth the question's points
divided by the number of options, added for a correct choice and deducted
for a wrong one, in Canvas and in the QTI mapping alike. An option answered
neither yes nor no gives 0, and so does answering both yes and no. For
example, on a 5-point question with 5 options, each right answer earns 1
point and each wrong answer costs 1 point.

The pairs are never shuffled, so the numbers in the explanations still match
the options. `--no-yes-no` exports the options themselves as the choices,
scored by Canvas's rule as described above. The setting does not affect the
WISEflow JSON, which WISEflow scores as intended, or the PDFs.

## Learnosity JSON for WISEflow

WISEflow does not publish its import format. The format used here has been
reverse engineered from item banks exported from WISEflow as JSON (an export
is in `tests/fixtures/wiseflow-export.json`). It is imported into the content
bank with partial-credit scoring, essay points, and item titles intact.

Unlike the QTI package, the JSON contains editable HTML. Running text becomes
paragraphs, lists, and inline formatting; mathematics is kept as LaTeX inside
`\( ... \)` and `\[ ... \]` delimiters and rendered by MathJax in WISEflow
(`is_math` is enabled). Constructs without an HTML equivalent are rendered
with LaTeX at their natural width and embedded as `data:` PNG images:
`tikzpicture`, `codebox` pseudo-code, `tabular`, `\includegraphics`, and any
unknown environment. They are rendered at `--html-dpi` (default 384, four
times the pixel density of the displayed size; the QTI package uses `--dpi`).
Macros defined in the document with `\newcommand` are expanded first,
`\proc`, `\id`, and `\const` are rewritten to MathJax equivalents, and `\ref`
is replaced by the section number LaTeX would print. Unrecognized text-mode
commands are dropped (their braced argument is kept as text) and reported as
a warning. No LaTeX installation is needed when the exam contains none of the
rendered constructs.

Scoring follows an item export from WISEflow. Each MC question is a
multiple-response `mcq` with `partialMatch` scoring ("partial match per
response"): every selected correct choice earns the question value divided by
the number of correct choices, every selected incorrect choice costs the value
divided by the number of incorrect choices, and `minScore` clamps the question
at zero, so the smallest possible score for a question is 0, even if every
selected choice is wrong.

Written sections become essay questions with `max_score` set to the section
total. By default they use Learnosity's built-in `longtextV2` type;
`--essay-template` copies WISEflow's custom essay question definition (with
spell checking and its environment-specific script locations) from an export
instead. If the essay type does not render MathJax, `--essay-images` renders
each written question as one image, as in the QTI package, while keeping the
explanation as HTML. Each `\subquestion` becomes its own essay question inside the
section's item, answered and graded separately: a part keeps its
`\qtipoints` value, and the rest of the section total is shared by the other
parts in whole points, earlier parts rounded up and later parts down (11
points over three parts gives 4, 4, 3), so the parts always add up to the
section total. Without a section total, parts without a value get `--points`
each. The shared context still appears once, before part a). `--essay-single`
gives each section one essay question and one response field instead, as in
the QTI package.

`\explanation` text is stored as `distractor_rationale` (MC) or
`sample_answer` (essay) metadata. Scores are rounded once, to three decimals
as WISEflow stores them. Item and question references are fresh UUID4 values
on every run, as in WISEflow's own exports; apart from them and the
`date_created` stamp, the output is deterministic.

## Written answers on the platforms

Written responses are scored manually. Canvas presents essay answers in its
Rich Content Editor; candidates can insert media or documents unless the
quiz's **Disable Document Uploads** setting is enabled. WISEflow essay
questions support inserted images. Its Appendix Manager can additionally
provide drawing, webcam-photo, and file upload tools for open-ended
questions, but a manager must enable those tools on the flow; that
flow-level policy cannot be set in the exported items. See Canvas's guide to
[answering New Quizzes question
types](https://community.instructure.com/en/kb/articles/661355-how-do-i-answer-each-type-of-question-in-new-quizzes)
and WISEflow's [Appendix Manager
guide](https://help.wiseflow.net/service-centre/using-the-appendix-manager).

## Import caveats

In both Canvas and WISEflow the smallest possible score for a multiple-choice
question is 0, even if every selected choice is wrong. Generated files have
been imported and tested in both, but always preview imported items and check
their points before an exam.

- **Canvas:** verify partial scoring on a few items. How general feedback
  (`\explanation`) is shown depends on the importer and on the quiz's result
  settings.
- **WISEflow:** the JSON mirrors the structure of a WISEflow item export, but
  the import has not been verified against every WISEflow release. Preview
  an MC item and an essay item and check the points, as WISEflow itself
  recommends for imported items. If WISEflow rejects `longtextV2` essays,
  export any item bank containing a WISEflow essay question and pass it with
  `--essay-template`.
