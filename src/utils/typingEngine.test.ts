import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateWpm,
  evaluateCharacterCounts,
  generateWords,
  isWordOrQuoteComplete,
  TestConfig,
  WordEntry,
} from './typingEngine';

const BASE_CONFIG: TestConfig = {
  mode: 'words',
  timeLimit: 30,
  wordCount: 10,
  quoteLength: 'all',
  punctuation: false,
  numbers: false,
  customText: '',
  customShuffle: false,
};

test('generateWords respects exact word count and deterministic seed', () => {
  const first = generateWords(BASE_CONFIG, 42);
  const second = generateWords(BASE_CONFIG, 42);
  assert.equal(first.words.length, 10);
  assert.deepEqual(first.words, second.words);
});

test('generateWords applies punctuation and numbers when toggled', () => {
  const payload = generateWords(
    {
      ...BASE_CONFIG,
      wordCount: 40,
      punctuation: true,
      numbers: true,
    },
    12345
  );
  assert.equal(payload.words.length, 40);
  const joined = payload.words.join(' ');
  assert.match(joined, /[A-Z]/);
  assert.match(joined, /[.,!?]/);
  assert.match(joined, /\d+/);
});

test('generateWords filters quote length and keeps source', () => {
  const payload = generateWords(
    {
      ...BASE_CONFIG,
      mode: 'quote',
      quoteLength: 'short',
    },
    7
  );
  assert.ok(payload.words.length > 3);
  assert.ok(payload.quoteSource && payload.quoteSource.length > 0);
});

test('evaluateCharacterCounts computes correct, incorrect, extra, and missed characters', () => {
  const words: WordEntry[] = [
    { target: 'hello', typed: 'hello', hadError: false }, // 5 correct + 1 space = 6
    { target: 'world', typed: 'worx', hadError: true }, // 3 correct, 1 incorrect, 1 missed
    { target: 'test', typed: 'testxx', hadError: true }, // 4 correct, 2 extra (active completed)
  ];

  const evalResult = evaluateCharacterCounts(words, 2, true);
  assert.deepEqual(evalResult.characters, {
    correct: 12,
    incorrect: 1,
    extra: 2,
    missed: 1,
  });
  // Only word 0 ('hello' + space) was 100% exact
  assert.equal(evalResult.correctWordCharsWithSpaces, 6);
  // Total typed: 5 + 1 + 4 + 1 + 6 = 17
  assert.equal(evalResult.totalTypedCharsWithSpaces, 17);
  assert.deepEqual(evalResult.missedWords, ['world', 'test']);
});

test('calculateWpm and calculateAccuracy compute expected metrics', () => {
  // 250 chars in 60 seconds = 50 WPM
  assert.equal(calculateWpm(250, 60), 50);
  // 150 chars in 30 seconds = 60 WPM
  assert.equal(calculateWpm(150, 30), 60);
  assert.equal(calculateWpm(0, 30), 0);

  assert.equal(calculateAccuracy(95, 100), 95);
  assert.equal(calculateAccuracy(0, 0), 100);
});

test('calculateConsistency returns 100 for flat samples and lower for spiky samples', () => {
  assert.equal(calculateConsistency([70, 70, 70, 70]), 100);
  const varied = calculateConsistency([30, 90, 40, 100]);
  assert.ok(varied < 75 && varied > 0);
});

test('isWordOrQuoteComplete triggers on exact match of final word', () => {
  const words: WordEntry[] = [
    { target: 'one', typed: 'one', hadError: false },
    { target: 'two', typed: 'tw', hadError: false },
  ];
  assert.equal(isWordOrQuoteComplete('words', words, 1, 'tw'), false);
  assert.equal(isWordOrQuoteComplete('words', words, 1, 'two'), true);
  assert.equal(isWordOrQuoteComplete('time', words, 1, 'two'), false);
});
