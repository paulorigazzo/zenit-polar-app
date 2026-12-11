import { describe, expect, it } from 'vitest';
import { cipherPairIndexForChar, translateZenitPolar } from './cipher';

describe('translateZenitPolar', () => {
  it('traduz os pares Zenit Polar preservando maiúsculas e minúsculas', () => {
    expect(translateZenitPolar('ZENIT zenit')).toBe('POLAR polar');
  });

  it('traduz os acentos correspondentes', () => {
    expect(translateZenitPolar('éêáâã óôíîõ')).toBe('óôíîõ éêáâã');
  });

  it('traduz crase e trema, nos dois sentidos e nas duas caixas', () => {
    expect(translateZenitPolar('àèäë ÀÈÄË')).toBe('ìòïö ÌÒÏÖ');
    expect(translateZenitPolar('ìòïö ÌÒÏÖ')).toBe('àèäë ÀÈÄË');
  });

  it('decifra igual um texto cifrado pela versão anterior', () => {
    // Sample captured from the published app in checkpoint 0.
    const cifrado = 'Ení, Ziune!\n\nPOLAR  zenit 😀\nRotcoati nalhi.';
    expect(translateZenitPolar(cifrado)).toBe(
      'Olá, Paulo!\n\nZENIT  polar 😀\nTerceira linha.',
    );
  });

  it('trata acento decomposto como o caractere composto', () => {
    expect(translateZenitPolar('a\u0303 a\u0300 e\u0301')).toBe('õ ì ó');
  });

  it('preserva caracteres que não pertencem à cifra', () => {
    expect(translateZenitPolar('Café, 123! 😀')).toBe('Cifó, 123! 😀');
    expect(translateZenitPolar('ç ñ ü Ç Ñ Ü 0123456789')).toBe(
      'ç ñ ü Ç Ñ Ü 0123456789',
    );
  });

  it('preserva parágrafos, quebras de linha e espaços repetidos', () => {
    const original = 'Zenit\n\npolar  com\tTab\nfim.';
    expect(translateZenitPolar(original)).toBe('Polar\n\nzenit  cem\tRib\nfam.');
  });

  it('é simétrica para texto Unicode', () => {
    const original = 'Olá, Zenit Polar! Ação nº 42 😀';
    expect(translateZenitPolar(translateZenitPolar(original))).toBe(original);
  });

  it('é simétrica para todas as letras da tabela e fora dela', () => {
    const original =
      'abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ ' +
      'áàâãä éèêë íìîï óòôõö ÁÀÂÃÄ ÉÈÊË ÍÌÎÏ ÓÒÔÕÖ çñü 😀\n\n123';
    expect(translateZenitPolar(translateZenitPolar(original))).toBe(original);
  });
});

describe('cipherPairIndexForChar', () => {
  it('acende o par das letras simples', () => {
    expect(cipherPairIndexForChar('z')).toBe(0);
    expect(cipherPairIndexForChar('P')).toBe(0);
    expect(cipherPairIndexForChar('t')).toBe(4);
  });

  it('acende o par das letras acentuadas', () => {
    expect(cipherPairIndexForChar('é')).toBe(1); // E↔O
    expect(cipherPairIndexForChar('Ô')).toBe(1);
    expect(cipherPairIndexForChar('à')).toBe(3); // I↔A
    expect(cipherPairIndexForChar('Í')).toBe(3);
    expect(cipherPairIndexForChar('ã')).toBe(3);
    expect(cipherPairIndexForChar('õ')).toBe(1);
  });

  it('não acende nada fora da cifra', () => {
    for (const char of ['c', 'ç', 'ñ', 'ü', '1', ' ', '😀', '']) {
      expect(cipherPairIndexForChar(char)).toBe(-1);
    }
  });
});
