This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Autenticação: plataforma x empresa (FER-38)

| | Plataforma | Empresa |
|---|---|---|
| Login | `/login` (inalterado) | `/entrar?next=/caminho` |
| Cookie httpOnly | `matriz_session` | `matriz_company_session` |
| Proxy (BFF) | `/api/auth/*`, `/api/platform/*` | `/api/empresa/login`, `/api/empresa/logout`, `/api/empresa/*` (allowlist → Laravel `/api/v1/*`) |
| Páginas | `/`, `/empresas`, `/materiais` (Materiais globais: cadastro, edição, desativação e reativação) | `/painel`, `/precos-materiais` (Preço do material da Empresa; Administrador da empresa e Orçamentista veem, só o Administrador altera) (+ `/orcamentos`, `/usuarios`, `/configuracoes`, `/lancamentos` quando existirem) |

- Rotas BFF de Material (allowlist): `/api/platform/materials` (GET, POST, `PUT /:uuid`, `POST /:uuid/deactivation`, `POST /:uuid/reactivation`), sem DELETE: Material só é desativado.
- Rotas BFF de Preço do material: `/api/empresa/materials` (GET, lista com preço ou `null`) e `/api/empresa/materials/:uuid/price` (PUT define, DELETE remove).
- Sessões separadas: cada área só aceita o próprio cookie (`proxy.ts`). O token nunca chega ao JS.
- 401 → o cookie é apagado pelo BFF e o cliente vai para `/entrar?next=<página atual>`; após o login volta para `next` (apenas caminho interno, ver `lib/auth/redirect.ts`).
- Usuário atual: `useCurrentUser()` (`features/company-auth/hooks.ts`, `GET /api/v1/me`). Menu por perfil: `lib/auth/roles.ts` (`MENU`, `available`). Guarda de UI: `<RequireRole roles={[...]}>`.
- Novas chamadas JSON da empresa: `apiFetch("/empresa/<rota-do-v1>")` e liberar a rota em `app/api/empresa/[...path]/route.ts`. A Requisição de peso envia multipart e usa a rota BFF dedicada `app/api/empresa/weight-requests/route.ts`; o proxy JSON genérico não carrega arquivo.
