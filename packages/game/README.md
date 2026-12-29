# @ghub/game — Mundo dos Doces no Next.js

Pacote do workspace com o build WebGL de Mundo dos Doces e o componente React `DocesDeVozinha`.

Unity as a Library nativo (Android/iOS) não roda no Next. O caminho para a web é este build WebGL + o componente client-only.

## Uso no app Next

O app `apps/web` já depende de `@ghub/game`. Importe o componente assim:

```tsx
import DocesDeVozinha from "@ghub/game";

export default function JogoPage() {
  return (
    <main style={{ width: "100vw", height: "100vh" }}>
      <DocesDeVozinha />
    </main>
  );
}
```

O componente é client-only (`"use client"`). A página pode ser server component; ela só precisa renderizar o jogo.

## Arquivos públicos

O Next serve arquivos estáticos a partir de `apps/web/public`. O build do Unity fica em:

```
packages/game/public/doces-de-vozinha/
  Build/doces-de-vozinha-webgl.loader.js
  Build/doces-de-vozinha-webgl.framework.js
  Build/doces-de-vozinha-webgl.data
  Build/doces-de-vozinha-webgl.wasm
  index.html
```

Antes de `dev` e `build`, o app copia essa pasta para `apps/web/public/doces-de-vozinha`. Para copiar na mão:

```bash
pnpm --filter @ghub/game copy-public
```

O build está sem compressão Brotli/Gzip, então o Next serve os arquivos sem headers extras de `Content-Encoding`.

Se o servidor entregar `.wasm` com MIME errado, o `next.config` do app já define:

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
