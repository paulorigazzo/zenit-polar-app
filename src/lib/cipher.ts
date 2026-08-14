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
};

export function translateZenitPolar(text: string): string {
  let result = '';
  for (const char of text) {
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
