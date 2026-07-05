import { describe, expect, it } from 'vitest';
import { isCorrectAnswer, normalizeAnswer } from './answer';

describe('normalizeAnswer', () => {
  it('is case/space/punctuation-insensitive', () => {
    expect(normalizeAnswer('Grand Hotel')).toBe(normalizeAnswer('GRAND-HOTEL!'));
  });

  it('strips a leading "the" or "a"', () => {
    expect(normalizeAnswer('The Grand Hotel')).toBe(normalizeAnswer('Grand Hotel'));
    expect(normalizeAnswer('a sword')).toBe(normalizeAnswer('sword'));
  });
});

describe('isCorrectAnswer', () => {
  it('accepts a single string answer', () => {
    expect(isCorrectAnswer('present', 'present')).toBe(true);
    expect(isCorrectAnswer('nope', 'present')).toBe(false);
  });

  it('accepts any of several variants when expected is a list', () => {
    const variants = ['woodall', 'john woodall', 'john woodall esq'];
    expect(isCorrectAnswer('Woodall', variants)).toBe(true);
    expect(isCorrectAnswer('John Woodall', variants)).toBe(true);
    expect(isCorrectAnswer('John Woodall Esq', variants)).toBe(true);
    expect(isCorrectAnswer('Someone Else', variants)).toBe(false);
  });
});
