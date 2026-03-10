# Single Auth Login

Aplicação SPA em React + TypeScript para autenticação de usuários por dois caminhos:

- login tradicional com usuário e senha;
- login com conta Microsoft usando MSAL e redirecionamento.

O projeto foi construído com Vite e organiza autenticação, estado global e integração com backend de forma simples, usando React Router, Zustand, Axios e Zod.

## Objetivo do projeto

Este frontend funciona como a camada de entrada de autenticação da aplicação. Ele:

- apresenta a tela de login;
- inicia o fluxo de autenticação Microsoft via Azure AD / Microsoft Entra ID;
- recebe o retorno do redirecionamento MSAL;
- troca o token da Microsoft por uma sessão da aplicação no backend;
- hidrata a sessão atual ao carregar a aplicação;
- protege rotas privadas como o dashboard.

Em termos práticos, o frontend não considera o login Microsoft concluído apenas porque o usuário autenticou na Microsoft. O login só é tratado como válido depois que o backend valida o token recebido e devolve os dados do usuário da aplicação.

## Stack principal

- React 19
- TypeScript
- Vite
- React Router DOM
- Zustand
- Axios
- Zod
- `@azure/msal-browser`
- `@azure/msal-react`
- Tailwind CSS

## Como a aplicação está organizada

Estrutura principal:

- `src/presentation`: páginas da aplicação (`login`, `redirect`, `dashboard`)
- `src/components`: componentes reutilizáveis de interface
- `src/hooks`: hooks de caso de uso, incluindo início do login Microsoft
- `src/stores`: estado global com Zustand (`useAuthStore`, `useAppStore`)
- `src/server`: integração com backend, cliente HTTP e configuração do MSAL
- `src/schemas`: contratos e validações com Zod
- `src/animations`: efeitos de entrada

## Rotas da aplicação

- `/login`: tela pública de autenticação
- `/redirect`: rota de retorno do login Microsoft
- `/dashboard`: rota protegida

Qualquer rota não reconhecida redireciona para `/login`.

## Fluxos de autenticação

### 1. Login tradicional

Fluxo usado quando o usuário informa `username` e `password`.

Passo a passo:

1. A página de login valida os campos com Zod.
2. O store `useAuthStore.login()` chama `AuthServer.login()`.
3. O frontend envia um `POST /o/token` com `application/x-www-form-urlencoded`.
4. O backend autentica o usuário e estabelece a sessão.
5. Depois do login, o frontend chama `GET /o/me` para obter os dados do colaborador.
6. O store marca `isAuthenticated = true` e guarda os dados em `colaborador`.
7. A navegação segue para as rotas protegidas.

Endpoint esperado:

```http
POST /o/token
Content-Type: application/x-www-form-urlencoded

username=<usuario>&password=<senha>&grant_type=password
```

### 2. Login com Microsoft via MSAL

Este é o fluxo mais importante da aplicação e o mais sensível a configuração incorreta.

O projeto usa o modelo de redirecionamento do MSAL Browser. Isso significa que o usuário sai temporariamente da SPA, autentica na Microsoft e volta para a rota de callback configurada.

#### Visão geral do fluxo

1. O usuário clica em `Entrar com Microsoft`.
2. O hook `useMicrosoftLogin` chama `msalInstance.loginRedirect(loginRequest)`.
3. O navegador é redirecionado para a tela de autenticação da Microsoft.
4. Após o login, a Microsoft redireciona o navegador para `redirectUri`.
5. Na inicialização da aplicação, `initializeMsal()` executa `handleRedirectPromise()`.
6. A página `/redirect` aguarda o MSAL terminar o processamento interno.
7. Quando a conta Microsoft fica disponível em `accounts`, a aplicação chama `acquireTokenSilent()`.
8. O `idToken` retornado é enviado ao backend em `POST /o/microsoft/validate`.
9. O backend valida o token, resolve o usuário da aplicação e responde com os dados do colaborador.
10. O store `useAuthStore.loginWithMicrosoft()` marca a sessão como autenticada.
11. O usuário é redirecionado para `/dashboard`.

#### Diagrama do fluxo MSAL

```mermaid
flowchart TD
		A[Usuario clica em Entrar com Microsoft] --> B[useMicrosoftLogin]
		B --> C[msalInstance.loginRedirect(loginRequest)]
		C --> D[Microsoft Entra ID / Azure AD]
		D --> E[Redireciona para /redirect]
		E --> F[initializeMsal handleRedirectPromise]
		F --> G[RedirectPage espera InteractionStatus.None]
		G --> H[acquireTokenSilent com conta ativa]
		H --> I[Obtem idToken]
		I --> J[POST /o/microsoft/validate]
		J --> K[Backend valida token e encontra o usuario]
		K --> L[useAuthStore.loginWithMicrosoft]
		L --> M[isAuthenticated true]
		M --> N[Redireciona para /dashboard]
```

#### Componentes envolvidos no fluxo MSAL

- `src/server/msalConfig.ts`
	Responsável pela configuração do `PublicClientApplication`, escopos e inicialização global do MSAL.

- `src/main.tsx`
	Garante que `initializeMsal()` rode antes do render da aplicação.

- `src/hooks/useMicrosoftLogin.ts`
	Dispara o `loginRedirect` quando o usuário clica no botão.

- `src/presentation/redirect/Page.tsx`
	Conclui o fluxo depois do retorno da Microsoft, obtém o token silenciosamente e autentica o usuário no backend.

- `src/stores/useAuthStore.ts`
	Mantém o estado autenticado depois que o backend valida o token Microsoft.

#### Configuração MSAL usada hoje

Configurações principais:

- `clientId`: lido de `VITE_MSAL_CLIENT_ID`
- `authority`: lido de `VITE_MSAL_AUTHORITY` ou usa `https://login.microsoftonline.com/common`
- `redirectUri`: lido de `VITE_MSAL_REDIRECT_URI` ou usa `http://localhost:5173/redirect`
- `cacheLocation`: `localStorage`

Escopos atuais do login:

```ts
scopes: ["User.Read", "openid", "profile", "email"]
```

#### O que o backend precisa fazer no fluxo Microsoft

O frontend atual espera este contrato:

```http
POST /o/microsoft/validate
Content-Type: application/json

{
	"token": "<id_token>"
}
```

Resposta esperada:

```json
{
	"oid": "microsoft-object-id",
	"email": "usuario@empresa.com",
	"name": "Nome do Usuario",
	"roles": ["admin"],
	"is_new_user": false,
	"user": {
		"id": "123",
		"username": "usuario",
		"email": "usuario@empresa.com",
		"manager": false,
		"full_name": "Nome do Usuario",
		"first_name": "Nome",
		"last_name": "Usuario",
		"unit": null,
		"job": null,
		"branche": null,
		"cpf_cnpj": null,
		"registration_number": null
	}
}
```

Observação importante: o frontend envia o `idToken`, não o `accessToken`.

### 3. Hidratação da sessão

Quando a SPA abre, ela não assume imediatamente que o usuário está logado. Primeiro, a aplicação tenta reidratar o estado.

Passo a passo:

1. `App.tsx` chama `useAuthStore.getState().hydrate()`.
2. O store executa `AuthServer.fetchUser()`.
3. O frontend chama `GET /o/me`.
4. Se o backend responder com usuário válido, o store restaura a sessão.
5. Se a chamada falhar, o store limpa o estado local e finaliza a hidratação.

Isso evita redirecionamentos prematuros enquanto a aplicação ainda está validando se existe uma sessão ativa no backend.

### 4. Logout

O logout da aplicação hoje segue este fluxo:

1. O usuário clica em `Sair` no painel lateral.
2. O store chama `AuthServer.logout()`.
3. O frontend faz `POST /o/logout`.
4. O estado local de autenticação é limpo.
5. O usuário volta para `/login`.

Importante: o logout atual limpa a sessão do backend e o estado da aplicação, mas não executa explicitamente um logout no MSAL junto à Microsoft. Isso significa que a conta Microsoft ainda pode permanecer no cache do browser/MSAL.

## Gerenciamento de estado

### `useAuthStore`

Responsabilidades:

- autenticar com credenciais;
- autenticar com token Microsoft validado no backend;
- restaurar sessão ao iniciar a aplicação;
- obter usuário atual;
- limpar estado em caso de sessão inválida;
- encerrar sessão.

Estados principais:

- `colaborador`
- `isAuthenticated`
- `isHydrated`
- `isLoading`
- `error`
- `isLoggingOut`

### `useAppStore`

Responsabilidades:

- loader global;
- mensagens de toast;
- tema da interface;
- persistência de preferências em `localStorage`.

## Cliente HTTP e tratamento de erros

O cliente Axios fica em `src/server/apiClient.ts`.

Características atuais:

- `withCredentials: true`, permitindo uso de cookies de sessão;
- timeout de 10 segundos;
- interceptors para logging e tratamento de erros;
- ao receber `401`, o store de autenticação é limpo automaticamente e um toast informa que a sessão expirou.

Status tratados explicitamente:

- `401`: sessão expirada / credenciais inválidas
- `403`: acesso negado
- `500`: erro interno do servidor

## Variáveis de ambiente

O projeto possui um arquivo `.env.sample` com parte das configurações. Para rodar localmente, crie seu `.env` com pelo menos:

```env
VITE_ENV_MODE=development
VITE_MSAL_CLIENT_ID=SEU_CLIENT_ID
VITE_MSAL_AUTHORITY=https://login.microsoftonline.com/common
VITE_MSAL_REDIRECT_URI=http://localhost:5173/redirect
```

Notas:

- `VITE_MSAL_REDIRECT_URI` é suportada pelo código e deve apontar para a rota de callback cadastrada no aplicativo do Azure.
- `VITE_API_URL` aparece no `.env.sample`, mas o frontend atual usa proxy do Vite e chamadas relativas para o backend local.

## Configuração do aplicativo no Azure / Microsoft Entra ID

Para o login Microsoft funcionar corretamente, o aplicativo registrado na Microsoft precisa estar consistente com o frontend.

Checklist mínimo:

1. Criar ou reutilizar um App Registration no Microsoft Entra ID.
2. Configurar o `Application (client) ID` em `VITE_MSAL_CLIENT_ID`.
3. Configurar a `Redirect URI` para a URL exata da SPA, por exemplo:
	 `http://localhost:5173/redirect`
4. Garantir que a plataforma cadastrada seja do tipo SPA.
5. Permitir os escopos necessários, incluindo `User.Read`.
6. Garantir que o tenant/authority usado em `VITE_MSAL_AUTHORITY` corresponda ao ambiente esperado.

Se a `redirectUri` cadastrada no portal da Microsoft não bater exatamente com a configurada no frontend, o login por redirecionamento falhará.

## Backend esperado

O frontend depende, no mínimo, destes endpoints:

- `POST /o/token`
- `POST /o/microsoft/validate`
- `GET /o/me`
- `POST /o/logout`

Em desenvolvimento local, o Vite está configurado para proxiar:

- `/api` para `http://localhost:8000`
- `/o` para `http://localhost:8000`

## Como executar localmente

### Pré-requisitos

- Node.js 18+
- Bun instalado

### Instalação

```bash
bun install
```

### Desenvolvimento

```bash
bun run dev
```

Aplicação disponível em:

```text
http://localhost:5173
```

### Build

```bash
bun run build
```

### Lint

```bash
bun run lint
```

## Comportamentos importantes da implementação atual

### Proteção de rotas

`ProtectedRoute` só libera a renderização depois que `isHydrated` estiver concluído. Isso evita piscar conteúdo privado antes da checagem de sessão.

### Persistência de tema

As preferências de UI são persistidas com Zustand usando `localStorage`.

### Cache do MSAL

O cache do MSAL está configurado em `localStorage`. Isso melhora a persistência do estado Microsoft entre recarregamentos, mas exige atenção ao comportamento de logout e troca de contas.

## Troubleshooting

### O botão Microsoft redireciona, mas o usuário volta para a tela de login

Verifique:

- se `VITE_MSAL_CLIENT_ID` está correto;
- se `VITE_MSAL_AUTHORITY` aponta para o tenant esperado;
- se a `Redirect URI` cadastrada no Azure coincide exatamente com a do frontend;
- se o backend implementa `POST /o/microsoft/validate`;
- se o backend aceita o `idToken` enviado pelo frontend;
- se a resposta do backend contém o objeto `user` no formato esperado.

### A sessão expira inesperadamente

O interceptor do Axios limpa o store ao receber `401`. Nesse caso:

- o usuário volta ao estado não autenticado;
- um toast informa que a sessão expirou.

### O usuário desloga da aplicação, mas a conta Microsoft continua lembrada

Esse comportamento é compatível com a implementação atual. O app encerra a sessão do backend, mas não executa logout no provedor Microsoft via MSAL.

## Review rápido do estado atual

Pontos relevantes observados no código:

- O projeto builda com sucesso.
- O lint executa sem erro visível.
- Há um aviso de bundle acima de 500 kB no build de produção.
- O arquivo `.env.sample` não inclui `VITE_MSAL_REDIRECT_URI`, embora o código suporte essa configuração.
- Existe um método `loginWithMicrosoft(accessToken)` em `AuthServer`, mas o fluxo realmente utilizado hoje chama `validateMsToken(token)` com `idToken`.
- O logout da aplicação não encerra explicitamente a sessão MSAL junto à Microsoft.
- O TypeScript reporta depreciação para `baseUrl` no `tsconfig.app.json`.

## Melhorias naturais para a próxima iteração

1. Unificar o fluxo Microsoft no serviço `AuthServer` para evitar ambiguidade entre `accessToken`, `idToken`, `/o/microsoft/login` e `/o/microsoft/validate`.
2. Implementar logout MSAL quando o requisito de produto exigir encerramento completo da sessão Microsoft.
3. Atualizar `.env.sample` para refletir todas as variáveis realmente usadas.
4. Revisar code splitting para reduzir o tamanho do bundle principal.

## Arquivos mais importantes para entender o projeto

- `src/main.tsx`
- `src/App.tsx`
- `src/server/msalConfig.ts`
- `src/hooks/useMicrosoftLogin.ts`
- `src/presentation/redirect/Page.tsx`
- `src/stores/useAuthStore.ts`
- `src/server/AuthServer.ts`
- `src/server/apiClient.ts`
- `vite.config.ts`

## Resumo executivo

Este projeto já possui a base essencial para autenticação híbrida em SPA com backend baseado em sessão. O ponto mais importante da arquitetura é que o MSAL é usado para autenticar o usuário na Microsoft, mas a autorização final da aplicação depende da validação desse token pelo backend e da criação de uma sessão própria da aplicação.

Se o objetivo for manter esse desenho, o caminho correto é continuar tratando o fluxo Microsoft como um processo em duas etapas:

1. autenticar na Microsoft;
2. transformar essa autenticação em sessão interna da aplicação.
