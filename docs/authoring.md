# Authoring format

[← README](../README.md)

Existing exams can remain unchanged. A minimal new file can also be a LaTeX
fragment:

```tex
% This makes the QTI-only annotation invisible in the printed exam.
\providecommand{\qtipoints}[1]{}

\multiplechoicestart

\question{Asymptotic growth}
Which function grows fastest as $n \to \infty$?
\oneanswer
\qtipoints{2}
\optionsstart
\answer $n^2$
\answer $2^n$ \correct
\answer $n \log n$
\optionsend
\explanation{Exponential growth eventually dominates every polynomial.}

\multiplechoiceend

\section*{Written questions}
\section{Proofs}\qtipoints{10}
Let $G=(V,E)$ be a connected graph. The following diagram and definitions are
shared by all parts of this problem.

\subquestion{a)}{Prove that $G$ has a spanning tree.}
\explanation{One possible proof starts with a depth-first traversal.}

Now assume that all edge weights are distinct.
\subquestion{b)}
{Prove that the minimum spanning tree is unique.}
```

Only a subset of LaTeX is supported; the exam macros define the structure.
This page uses the English macro names; the Danish ones (`\spoergsmaal`,
`\svar`, `\korrekt`, ...) work the same way, see
[English macro names](#english-macro-names).

## Multiple-choice questions

- `\oneanswer` must have exactly one `\correct` answer, but it is exported as a
  multiple-response interaction so candidates may select several choices.
- `\multipleanswers` may have several correct answers and is also exported as a
  multiple-response interaction.
- For both markers, correct selections split the available points equally and
  incorrect selections split the same total negative weight. Thus the correct
  choices sum to the question value, the incorrect choices sum to its negative,
  and selecting every choice sums to exactly zero. A question never scores
  below zero. See [Output formats](output-formats.md) for how Canvas and
  WISEflow apply this.
- The default is 4 points per MC question (`--points`). Put
  `\qtipoints{number}` in an MC stem to override that question's value. As in
  the printed exam, the value is appended to the MC title as `(4%)`, and the
  title heads the question text as well as naming the item, in both output
  formats.
- If an old question has neither type marker, the converter infers its type
  from the number of correct answers and prints a warning.
- `\explanation{...}` is optional and becomes general feedback. Use
  `--no-feedback` to leave all explanations out of a student-facing package.
  Explanations that refer to options by number rely on the written order, so
  avoid `--shuffle` for them.

## Written problems

Every ordinary `\section{...}` after `\multiplechoiceend` becomes one written
section and one QTI 2.1 essay item with a single response field. All `\subquestion`
prompts in the section are rendered in source order before that field, so the
shared context appears once and the section cannot be shuffled internally.
`--shuffle` affects MC choices only.

- The section title and initial shared text, tables, code, and figures appear
  once before the first subquestion. Material inserted between parts (a) and
  (b) appears once before part (b). Context, earlier prompts, and solutions
  are not repeated across subquestions.
- Putting the second `\subquestion` argument on the next line, as many archived
  exams do, is equivalent. A genuinely unbraced prompt extending to the next
  `\explanation` or `\subquestion` is accepted as well.
- Points: put `\qtipoints{number}` immediately after `\section{...}` to set
  the section total. Existing trailing title markers such as `(9\%)` are
  recognized as the total automatically. If neither is present, the total is
  the sum of `--points` (default 4) per `\subquestion`; individual `\subquestion` prompts
  may override their contribution with `\qtipoints{number}`. Defining the
  command as shown above keeps it invisible when compiling the printed exam.
  The command is optional, so archived exams need no conversion.
- `--written-lines` controls the suggested initial height of the response
  field; an importer may choose its own height.

## English macro names

The English exams in `ad-exams/english/` and `dma-exams/english/` use English
names for the same macros. The converter accepts either spelling, and a file
may even mix them:

| Danish | English |
|---|---|
| `\spoergsmaal` | `\question` |
| `\etsvar` / `\fleresvar` | `\oneanswer` / `\multipleanswers` |
| `\mulighederstart` / `\mulighederslut` | `\optionsstart` / `\optionsend` |
| `\svar` / `\korrekt` | `\answer` / `\correct` |
| `\forklaring` | `\explanation` |
| `\multiplechoiceslut` | `\multiplechoiceend` (`\multiplechoicestart` is unchanged) |
| `\punkt` | `\subquestion` |
| `\sideskift` | `\pageshift` |
| `\mcprocent` | `\mcpercent` |
| `\svarside` / `\medsvar` | `\answerpage` / `\withanswers` |
| `\nylinie` | `\newline` (standard LaTeX) |

`\qtipoints` is the same in both languages. The English `template.tex` files
define the English macros. The language of generated instructions follows
`--language` on the command line and the macro names in the browser version.

## Exam files and PDF templates

Each course has a folder, `ad-exams/` (Algorithms and Data Structures) and
`dma-exams/` (Discrete Mathematics and Algorithms), with the Danish originals
in `danish/` and machine translations in `english/`. A problem set is named
`<course>-problems-<year>-<month>.tex` (trial exams
`<course>-problems-<year>-trial.tex`) and has the same name in both
languages. Problem files contain only the problems, without a preamble or
front page; every file whose name starts with `ad-` or `dma-` is a problem
set, and the tests read all of them. Other `.tex` files are included by the
problem sets or the templates: `skriftlige.tex` (English `written.tex`) holds
the instructions for the written AD problems.

To make the PDF of an exam, copy the folder's `template.tex`, and set the exam
date, duration and problem file at the top. Uncomment `\answerstrue` for the
version with answers and explanations. The template supplies the preamble,
all exam macros, and the front page; it counts the problems automatically.
Compile it in the same folder:

```sh
cd dma-exams/danish
cp template.tex reexam-april-2026.tex   # then edit the settings
pdflatex reexam-april-2026.tex && pdflatex reexam-april-2026.tex
```

The English templates and translations leave out information that is local
to one edition of the course, such as the institution, course code, exam
system and permitted aids. Each such place holds a `\placeholder{...}` that
describes what to fill in; it prints as *[description]*.
