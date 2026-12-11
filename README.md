# Zenit Polar

<img src="public/zenit-polar-logo.png" alt="Logo do Zenit Polar" width="112">

Tradutor web para a cifra simétrica Zenit Polar, desenvolvido com React, TypeScript, Vite e Tailwind CSS.

**App publicado:** https://paulorigazzo.github.io/zenit-polar-app/

Abrir, digitar, copiar. A tradução acontece no próprio aparelho, sem conta,
sem servidor e sem o texto sair da página. Depois da primeira visita, o app
pode ser instalado e funciona offline.

## A cifra

Z↔P, E↔O, N↔L, I↔A e T↔R, preservando maiúsculas e minúsculas. As vogais
acentuadas acompanham a letra, incluindo `ã ↔ õ`, crase e trema. Aplicar a
tradução duas vezes devolve o texto original.

Continuam sem conversão, de propósito: ç, ñ, ü e demais letras fora dos
pares, números, pontuação, espaços, quebras de linha e emoji.

## Desenvolvimento

```sh
npm install
npm run dev
```

## Verificações

```sh
npm test
npm run lint
npm run typecheck
npm run build
```
