# rasttro-web: login único Maaxis no Rasttro

> **Fase:** F2a (piloto) · **Depende de:** `rasttro-server` F2a e `openapi.json` regenerado · **Data:** 25/11/2026
>
> Leia antes: `../maaxis-core-server/docs/CONTRATO-INTEGRACAO.md` §2.3 e
> `../rasttro-server/REESTRUTURACAO-ECOSSISTEMA.md`. O Rasttro **não** usa organizações nem planos do Core;
> só o login.

---

## 1. Remover

`src/routes/auth/LoginPage.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `SignupClubPage.tsx`
(substituída, §3), `src/features/auth/*` de login/senha, a troca de senha em `routes/settings`. `AuthLayout` e
`AuthBrandMark` ficam só se ainda forem usados pelas páginas públicas que restam.

Manter `EmailPreferencesPage.tsx` (link dos e-mails do clube) e `AcceptInvitePage.tsx` (alterada, §4).

## 2. Login

- `src/auth/maaxis.ts` (contrato §2.3, `client_id = rasttro-web`) e rota `/auth/callback`.
- `src/stores/auth.store.ts` (Zustand) reescrito: guarda o usuário do `GET /api/v1/auth/me` (agora sem tokens
  próprios; os tokens ficam no `oidc-client-ts`).
- `RequireAuth.tsx`: sem usuário → `login(location.pathname)`. `RequireClub.tsx` e o `x-club-id` não mudam.
- Cliente HTTP: `Authorization` com `accessToken()`; `401` renova uma vez e repete.
- Menu do usuário: "Minha conta Maaxis" (portal) e "Sair".
- Rotas de super admin (`routes/admin`): liberadas por `isSuperAdmin` do `/auth/me` (agora calculado pelo papel
  de plataforma do Core).

## 3. Criar clube

Página autenticada **"Criar meu clube"** (no lugar de `SignupClubPage`): nome do clube e nome como integrante
(preenchido com o nome da conta) → `POST /api/v1/clubs`. Acesso: botão na tela de escolha de clube e na tela
para quem ainda não tem clube. Texto de apoio: "Use a sua conta Maaxis. Se ainda não tem, crie na próxima
tela."

## 4. Convite

`AcceptInvitePage`: mostra os dados públicos do convite (como hoje). Sem login → "Entrar para aceitar" guarda o
código no `sessionStorage`, chama `login()` e, na volta, aceita (`POST /api/v1/invites/public/:code/accept`)
e abre o clube.

## 5. Configuração e contrato

`.env`: `VITE_MAAXIS_ISSUER`, `VITE_MAAXIS_CLIENT_ID=rasttro-web`, `VITE_MAAXIS_PORTAL_URL`. Rodar o Kubb
(`src/api/generated`, nunca editar à mão) com o `openapi.json` novo do servidor; ajustar os hooks escritos à mão
que usavam as rotas removidas. Dependência: `oidc-client-ts`.

## 6. Testes

Callback; `RequireAuth`; criar clube; convite com e sem login; super admin só com o papel. Migrar os testes
que montavam sessão local.

## 7. Pronto quando

Diretoria entra pela conta Maaxis, cria o clube, convida um integrante, e o integrante aceita criando a conta
pelo Core; nenhuma tela de senha no web.
