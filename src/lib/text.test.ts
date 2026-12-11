import { describe, expect, it } from 'vitest';
import {
  ANIMATED_OUTPUT_LIMIT,
  countCharacters,
  countWords,
  plural,
  tokenizeOutput,
} from './text';

describe('contadores', () => {
  it('conta emoji como um caractere', () => {
    // Checkpoint 0: the published app counted 48 here.
    expect(countCharacters('Olá, Paulo!\n\nZENIT  polar à è 😀\nTerceira linha.')).toBe(47);
    expect(countCharacters('😀😀')).toBe(2);
  });

  it('conta palavras e usa singular', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('  uma\n\nduas   três ')).toBe(3);
    expect(plural(1, 'palavra', 'palavras')).toBe('1 palavra');
    expect(plural(0, 'caractere', 'caracteres')).toBe('0 caracteres');
    expect(plural(10515, 'caractere', 'caracteres')).toBe('10.515 caracteres');
    expect(plural(1234567, 'palavra', 'palavras')).toBe('1.234.567 palavras');
  });
});

describe('tokenizeOutput', () => {
  it('preserva parágrafos, quebras e espaços repetidos', () => {
    const text = 'Ení, Ziune!\n\nPOLAR  zenit 😀\nRotcoati nalhi.';
    const tokens = tokenizeOutput(text);
    expect(tokens.map((t) => t.text).join('')).toBe(text);
    expect(tokens.filter((t) => t.isSpace).map((t) => t.text)).toContain('\n\n');
    expect(tokens.filter((t) => t.isSpace).map((t) => t.text)).toContain('  ');
  });

  it('marca onde cada palavra começa', () => {
    expect(tokenizeOutput('ab 😀c')).toEqual([
      { text: 'ab', isSpace: false, start: 0 },
      { text: ' ', isSpace: true, start: 2 },
      { text: '😀c', isSpace: false, start: 3 },
    ]);
  });

  it('limite da animação é o definido no checkpoint 0', () => {
    expect(ANIMATED_OUTPUT_LIMIT).toBe(160);
  });
});
