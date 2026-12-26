# Mundo dos Doces — library WebGL para React + Next.js

Esta pasta é o build WebGL do jogo, pronto para entrar em um app React + Next.

Unity as a Library nativo (Android/iOS) não roda no Next. O caminho para a web é este build WebGL + o componente `DocesDeVozinha`.

## O que copiar

1. Copie `public/doces-de-vozinha` para o `public/` do projeto Next.
2. Copie `src/DocesDeVozinha.tsx` para o app, por exemplo `components/DocesDeVozinha.tsx`.

## Uso no Next (App Router)

```tsx
import DocesDeVozinha from "@/components/DocesDeVozinha";

export default function JogoPage() {
  return (
    <main style={{ width: "100vw", height: "100vh" }}>
      <DocesDeVozinha />
    </main>
  );
}
```

O componente é client-only (`"use client"`). A página pode ser server component; ela só precisa renderizar o jogo.

## Arquivos do build

```
public/doces-de-vozinha/
  Build/doces-de-vozinha-webgl.loader.js
  Build/doces-de-vozinha-webgl.framework.js
  Build/doces-de-vozinha-webgl.data
  Build/doces-de-vozinha-webgl.wasm
  index.html
```

O build está sem compressão Brotli/Gzip, então o Next serve os arquivos sem headers extras de `Content-Encoding`.

Se o servidor entregar `.wasm` com MIME errado, adicione em `next.config`:

```js
async headers() {
  return [
    {
      source: "/doces-de-vozinha/Build/:path*.wasm",
      headers: [{ key: "Content-Type", value: "application/wasm" }],
    },
  ];
}
```

## Preview local do build Unity

Abra `public/doces-de-vozinha/index.html` por um servidor HTTP, não por `file://`.
