import { describe, expect, it } from 'vitest';
import { translateZenitPolar } from './cipher';

describe('translateZenitPolar', () => {
  it('traduz os pares Zenit Polar preservando maiúsculas e minúsculas', () => {
    expect(translateZenitPolar('ZENIT zenit')).toBe('POLAR polar');
  });

  it('traduz os acentos correspondentes', () => {
    expect(translateZenitPolar('éêáâã óôíîõ')).toBe('óôíîõ éêáâã');
  });

  it('preserva caracteres que não pertencem à cifra', () => {
    expect(translateZenitPolar('Café, 123! 😀')).toBe('Cifó, 123! 😀');
  });

  it('é simétrica para texto Unicode', () => {
    const original = 'Olá, Zenit Polar! Ação nº 42 😀';
    expect(translateZenitPolar(translateZenitPolar(original))).toBe(original);
  });
});
