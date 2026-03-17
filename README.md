# Single Auth Login Template

React + TypeScript SPA template for applications that need both local credential login and Microsoft sign-in through MSAL.

This template is designed for teams that authenticate users in two stages:

1. the user signs in with credentials or Microsoft Entra ID;
2. the backend validates that identity and creates the application session.

The result is a frontend that stays simple while still supporting protected routes, session hydration, global auth state, and Microsoft redirect handling.

## Why Use This Template

Use this repository as a GitHub template when you want a starting point for:

- a React SPA with session-based authentication;
- optional Microsoft login with MSAL redirect flow;
- backend-driven user validation after Microsoft sign-in;
- protected pages and startup session restoration;
- reusable UI primitives for loaders, toasts, and auth screens.

## Skills Included

This template already includes the following implementation capabilities:

- local credential login against a backend auth endpoint;
- Microsoft Entra ID / Azure AD login through `@azure/msal-browser` and `@azure/msal-react`;
- backend token validation using the Microsoft `idToken`;
- session hydration on app startup;
- protected routing with redirect fallback;
- global auth and UI state with Zustand;
- runtime API contract validation with Zod;
- Axios client with cookie support, timeouts, interceptors, and auth-aware error handling;
- environment-based auth mode switching;
- reusable login UI, toast notifications, loading overlay, and dashboard shell.

## Stack

- React 19
- TypeScript
- Vite
- React Router DOM
- Zustand
- Axios
- Zod
- Tailwind CSS
- `@azure/msal-browser`
- `@azure/msal-react`

## Authentication Model

The frontend does not treat Microsoft authentication alone as a completed application login.

For Microsoft users, the browser authenticates with Microsoft first, then the frontend sends the returned `idToken` to the backend, and only after the backend validates it does the app mark the user as authenticated.

### 1. Local Credential Login

Flow:

1. The login page validates the input with Zod.
2. The auth store calls `AuthServer.login()`.
3. The frontend sends `POST /o/token` as `application/x-www-form-urlencoded`.
4. The backend creates the session.
5. The frontend calls `GET /o/me`.
6. The store saves the user and marks the session as authenticated.

Request shape:

```http
POST /o/token
Content-Type: application/x-www-form-urlencoded

username=<value>&password=<value>&grant_type=password
```

### 2. Microsoft Login With MSAL Redirect

Flow:

1. The user clicks the Microsoft sign-in button.
2. `useMicrosoftLogin` calls `msalInstance.loginRedirect(loginRequest)`.
3. Microsoft redirects the browser back to the configured callback route.
4. The app initializes MSAL and processes the redirect response.
5. The `/redirect` page waits until MSAL is idle.
6. The app calls `acquireTokenSilent()`.
7. The returned `idToken` is sent to `POST /o/microsoft/validate`.
8. The backend validates the Microsoft identity and returns the application user.
9. The auth store marks the session as authenticated.
10. The user is redirected to `/dashboard`.

```mermaid
flowchart TD
		A[User clicks Sign in with Microsoft] --> B[useMicrosoftLogin]
		B --> C[msalInstance.loginRedirect(loginRequest)]
		C --> D[Microsoft Entra ID]
		D --> E[Redirect back to /redirect]
		E --> F[initializeMsal handles redirect state]
		F --> G[Redirect page waits for InteractionStatus.None]
		G --> H[acquireTokenSilent]
		H --> I[Get idToken]
		I --> J[POST /o/microsoft/validate]
		J --> K[Backend validates token and resolves app user]
		K --> L[useAuthStore.loginWithMicrosoft]
		L --> M[Authenticated session]
		M --> N[Redirect to /dashboard]
```

Important:

- the frontend sends the Microsoft `idToken`, not the `accessToken`;
- the app is only authenticated after the backend responds successfully.

### 3. Session Hydration

When the SPA starts, it tries to restore the current session before deciding whether the user is logged in.

Flow:

1. `App.tsx` triggers `useAuthStore.getState().hydrate()`.
2. The store calls `AuthServer.fetchUser()`.
3. The frontend sends `GET /o/me`.
4. If the backend returns a valid user, the session is restored.
5. If not, the auth state is cleared and the app stays unauthenticated.

### 4. Logout

Current logout behavior:

1. The frontend calls `POST /o/logout`.
2. Local auth state is cleared.
3. The user is sent back to `/login`.

Note: this template clears the application session, but it does not currently perform a Microsoft logout through MSAL.

## Project Structure

```text
src/
	animations/       Entry animations
	components/       Reusable UI components
	hooks/            Auth and UI behavior hooks
	presentation/     App pages: login, redirect, dashboard
	schemas/          Zod schemas and TypeScript types
	server/           Axios client, auth service, MSAL config
	stores/           Zustand stores for auth and app state
	tests/            Frontend tests
```

Key files:

- `src/main.tsx`: MSAL bootstrapping and API side-effect registration
- `src/App.tsx`: routing and startup hydration
- `src/server/msalConfig.ts`: Microsoft auth config
- `src/server/AuthServer.ts`: backend auth service wrapper
- `src/server/apiClient.ts`: Axios instance and interceptors
- `src/stores/useAuthStore.ts`: auth lifecycle state
- `src/presentation/login/Page.tsx`: login UI and local credential flow
- `src/presentation/redirect/Page.tsx`: Microsoft redirect completion flow
- `vite.config.ts`: local dev proxy configuration

## Routes

- `/login`: public login page
- `/redirect`: Microsoft callback page
- `/dashboard`: protected page

Unknown routes redirect to `/login`.

## Environment Variables

Create a `.env` file based on `.env.sample`.

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_ENV_MODE` | Yes | Environment mode used for logging behavior. |
| `VITE_MSAL_CLIENT_ID` | For Microsoft login | Microsoft application client ID. |
| `VITE_MSAL_AUTHORITY` | For Microsoft login | Tenant authority. Defaults to `https://login.microsoftonline.com/common`. |
| `VITE_MSAL_REDIRECT_URI` | For Microsoft login | Redirect URI registered in Microsoft Entra ID. |
| `VITE_AUTH_TYPE` | Optional | Auth mode. Supported values in code are `basic` and `full`. Use `full` to show the Microsoft button. |
| `VITE_API_URL` | Optional | Present in `.env.sample`, but the current frontend uses Vite proxy and relative requests during local development. |

Example:

```env
VITE_ENV_MODE=development
VITE_MSAL_CLIENT_ID=YOUR_CLIENT_ID
VITE_MSAL_AUTHORITY=https://login.microsoftonline.com/common
VITE_MSAL_REDIRECT_URI=http://localhost:5173/redirect
VITE_AUTH_TYPE=full
```

## Backend Contract

If you use this template without changing the current frontend behavior, the backend should provide these endpoints:

- `POST /o/token`
- `GET /o/me`
- `POST /o/logout`
- `POST /o/microsoft/validate`
- `POST /users/is-admin`

### Microsoft validation request

```http
POST /o/microsoft/validate
Content-Type: application/json

{
	"token": "<id_token>"
}
```

### Expected Microsoft validation response

```json
{
	"oid": "microsoft-object-id",
	"email": "user@company.com",
	"name": "User Name",
	"roles": ["admin"],
	"is_new_user": false,
	"user": {
		"id": 123,
		"username": "user",
		"email": "user@company.com",
		"manager": false,
		"full_name": "User Name",
		"first_name": "User",
		"last_name": "Name",
		"unit": null,
		"job": null,
		"branche": null,
		"cpf_cnpj": null,
		"registration_number": null,
		"profile_picture_url": null
	}
}
```

## Local Development

### Prerequisites

- Node.js 18+
- Bun installed if you want to use the included lockfile and commands below

### Install

```bash
bun install
```

### Start the dev server

```bash
bun run dev
```

Default local URL:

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

## Local Proxy Setup

During development, Vite proxies these paths to `http://localhost:8000`:

- `/api`
- `/o`
- `/users`

That means the frontend can keep relative requests while your backend runs locally.

## Template Customization Checklist

If you create a new repository from this template, these are the first things to review:

1. Replace the branding, logo assets, copy, and support text.
2. Review the login field labels. The current template is CPF/CNPJ-oriented.
3. Decide whether you want `basic` or `full` auth mode.
4. Configure the Microsoft app registration and redirect URI if Microsoft login is enabled.
5. Point the backend endpoints to your own auth system and confirm the response contracts.
6. Review whether you want to keep the `/users/is-admin` check and derived password behavior.
7. Decide whether logout should also sign the user out from Microsoft.

## Notes For Adopters

- The current login page has a CPF/CNPJ-first UX. For a generic username or email flow, you will likely want to rename fields and adjust the validation schema.
- Non-admin users currently derive a password from the entered CPF/CNPJ through `LoginCredentialsBasicSchema`. If that behavior is not part of your domain, remove it before production use.
- The Microsoft sign-in button only appears when `VITE_AUTH_TYPE=full`.
- API responses are parsed with Zod at the frontend boundary, so backend contract changes will fail fast.

## Summary

This repository is a solid starting point for a hybrid authentication SPA template: local credentials when needed, Microsoft sign-in when available, and final session authority kept in the backend.

If your target architecture follows that model, this template gives you most of the wiring already in place.
