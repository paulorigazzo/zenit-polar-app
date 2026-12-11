/**
 * Cifra simétrica Zenit Polar: aplicar duas vezes devolve o texto original.
 *
 * A tabela original é congelada, inclusive `ã ↔ õ`, para textos já
 * cifrados continuarem decifrando igual. A v1.1 só acrescenta as vogais
 * com crase e trema que faltavam.
 *
 * Continuam sem conversão, de propósito: ç, ñ, ü e demais letras fora dos
 * pares, números, pontuação, espaços, quebras de linha e emoji.
 */
const cipherMap: Record<string, string> = {
  z: 'p', e: 'o', n: 'l', i: 'a', t: 'r',
  p: 'z', o: 'e', l: 'n', a: 'i', r: 't',
  Z: 'P', E: 'O', N: 'L', I: 'A', T: 'R',
  P: 'Z', O: 'E', L: 'N', A: 'I', R: 'T',
  'é': 'ó', 'É': 'Ó', 'ê': 'ô', 'Ê': 'Ô',
  'á': 'í', 'Á': 'Í', 'â': 'î', 'Â': 'Î',
  'ã': 'õ', 'Ã': 'Õ', 'ó': 'é', 'Ó': 'É',
  'ô': 'ê', 'Ô': 'Ê', 'í': 'á', 'Í': 'Á',
  'î': 'â', 'Î': 'Â', 'õ': 'ã', 'Õ': 'Ã',
  // v1.1: crase e trema
  'à': 'ì', 'À': 'Ì', 'ì': 'à', 'Ì': 'À',
  'è': 'ò', 'È': 'Ò', 'ò': 'è', 'Ò': 'È',
  'ä': 'ï', 'Ä': 'Ï', 'ï': 'ä', 'Ï': 'Ä',
  'ë': 'ö', 'Ë': 'Ö', 'ö': 'ë', 'Ö': 'Ë',
};

export function translateZenitPolar(text: string): string {
  let result = '';
  // NFC first, so a decomposed accent (a + combining tilde, as some
  // keyboards and systems produce) follows the same table as `ã`.
  for (const char of text.normalize('NFC')) {
    result += cipherMap[char] ?? char;
  }
  return result;
}

export const cipherPairs: { from: string; to: string }[] = [
  { from: 'Z', to: 'P' },
  { from: 'E', to: 'O' },
  { from: 'N', to: 'L' },
  { from: 'I', to: 'A' },
  { from: 'T', to: 'R' },
];

/**
 * Index in `cipherPairs` for a character, accented or not (`é` lights
 * E↔O, `à` lights I↔A), or -1 when the character is not in the cipher.
 */
export function cipherPairIndexForChar(char: string): number {
  const normalized = char.normalize('NFC');
  if (!(normalized in cipherMap)) return -1;
  const base = normalized
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return cipherPairs.findIndex(
    (p) => p.from.toLowerCase() === base || p.to.toLowerCase() === base,
  );
}
