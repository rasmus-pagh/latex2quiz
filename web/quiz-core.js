// SPDX-License-Identifier: MIT. Copyright (c) 2026 Rasmus Pagh.
// Grading for the test page (quiz.html), without any DOM code so that the
// tests can run it in Node.
//
// An item is { choices: [{ id, text }], mapping: { defaultValue, lowerBound,
// upperBound, entries: { id: value } } | null, correct: [id], maxScore }.
// `text` is the choice's plain text (an image's alt text), used only to
// recognise yes/no items.

'use strict';

const YES = /^\s*(\d+)\s*:\s*(ja|yes)\s*$/i;
const NO = /^\s*(\d+)\s*:\s*(nej|no)\s*$/i;

// The options of an item. latex2quiz's yes/no items have, for option i, the
// choices "i: yes" and "i: no" next to each other; the option itself is shown
// in the question text. Such an item becomes one option per pair, with the
// pair's choice identifiers. Any other item has one option per choice.
function itemOptions(item) {
  const choices = item.choices;
  const pairs = [];
  if (choices.length >= 2 && choices.length % 2 === 0) {
    for (let index = 0; index < choices.length; index += 2) {
      const yes = YES.exec(choices[index].text || '');
      const no = NO.exec(choices[index + 1].text || '');
      if (!yes || !no || yes[1] !== no[1] || Number(yes[1]) !== index / 2 + 1) {
        pairs.length = 0;
        break;
      }
      pairs.push({ number: Number(yes[1]), yes: choices[index].id, no: choices[index + 1].id });
    }
  }
  if (pairs.length) return { yesNo: true, options: pairs };
  return {
    yesNo: false,
    options: choices.map((choice, index) => ({ number: index + 1, id: choice.id })),
  };
}

// The QTI response for the checked options (a list of booleans, one per
// option): the checked choices, or for a yes/no item the "yes" choice of
// every checked option and the "no" choice of every other. Nothing checked
// is no response at all.
function responseFor(item, checked) {
  if (!checked.some(Boolean)) return [];
  const { yesNo, options } = itemOptions(item);
  if (yesNo) return options.map((option, index) => (checked[index] ? option.yes : option.no));
  return options.filter((_, index) => checked[index]).map(option => option.id);
}

// The score of a response as QTI's mapResponse computes it: each selected
// choice counts once, the sum is clamped to the mapping's bounds, and no
// response scores 0. An item without a mapping scores its maximum for exactly
// the correct response and 0 otherwise.
function scoreResponse(item, response) {
  if (!response.length) return 0;
  const mapping = item.mapping;
  if (!mapping) {
    const correct = new Set(item.correct);
    const chosen = new Set(response);
    const exact = chosen.size === correct.size && [...chosen].every(id => correct.has(id));
    return exact ? item.maxScore : 0;
  }
  let sum = 0;
  for (const id of new Set(response)) {
    sum += id in mapping.entries ? mapping.entries[id] : mapping.defaultValue;
  }
  if (mapping.lowerBound !== null && sum < mapping.lowerBound) sum = mapping.lowerBound;
  if (mapping.upperBound !== null && sum > mapping.upperBound) sum = mapping.upperBound;
  // Mapped values such as 0.666666666667 leave rounding noise in the sum.
  return Math.round(sum * 1e6) / 1e6;
}

function scoreItem(item, checked) {
  return scoreResponse(item, responseFor(item, checked));
}

// Which options are correct: for a yes/no item those whose "yes" choice is
// in the correct response.
function correctOptions(item) {
  const correct = new Set(item.correct);
  const { yesNo, options } = itemOptions(item);
  return options.map(option => correct.has(yesNo ? option.yes : option.id));
}

// The most an item can score: the upper bound, or else the sum of the
// positive mapped values, or 1.
function maxScore(mapping, normalMaximum) {
  if (mapping && mapping.upperBound !== null) return mapping.upperBound;
  if (normalMaximum !== null && normalMaximum !== undefined) return normalMaximum;
  if (mapping) return Object.values(mapping.entries).filter(v => v > 0).reduce((a, b) => a + b, 0);
  return 1;
}

const QuizCore = { itemOptions, responseFor, scoreResponse, scoreItem, correctOptions, maxScore };
if (typeof module !== 'undefined' && module.exports) module.exports = QuizCore;
else globalThis.QuizCore = QuizCore;
