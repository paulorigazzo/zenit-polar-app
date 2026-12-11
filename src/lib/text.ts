/** Above this, the result is plain text: no per-letter animation. */
export const ANIMATED_OUTPUT_LIMIT = 160;

/** Real characters, not UTF-16 units: an emoji counts as one. */
export function countCharacters(text: string): number {
  return Array.from(text).length;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length;
}

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count.toLocaleString('pt-BR')} ${count === 1 ? singular : pluralForm}`;
}

export type OutputToken = {
  text: string;
  /** Whitespace is rendered as-is, so paragraphs survive the animation. */
  isSpace: boolean;
  /** Character index where this token starts, for the animation delay. */
  start: number;
};

/**
 * Split into words and whitespace runs. Animating letters inside a word
 * keeps natural line wrapping; whitespace outside keeps paragraphs,
 * line breaks and repeated spaces exactly as typed.
 */
export function tokenizeOutput(text: string): OutputToken[] {
  const tokens: OutputToken[] = [];
  let start = 0;
  for (const part of text.split(/(\s+)/)) {
    if (part === '') continue;
    tokens.push({ text: part, isSpace: /^\s+$/.test(part), start });
    start += Array.from(part).length;
  }
  return tokens;
}
