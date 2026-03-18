# Single Auth Login

> A production-ready React SPA demonstrating enterprise-grade authentication patterns with dual-method login: traditional credentials and Microsoft SSO via MSAL.

## 🎯 Project Overview

This project showcases modern frontend architecture for authentication-heavy applications, implementing:

- **Dual Authentication Strategy**: Traditional username/password + Microsoft SSO
- **Backend-Validated Sessions**: Token exchange pattern with backend validation
- **Session Hydration**: Seamless state recovery on application reload
- **Protected Routes**: Route guards with proper loading states
- **Clean Architecture**: Separation of concerns with typed boundaries

**Key Architectural Decision**: Microsoft authentication is treated as a two-phase process—user authenticates with Microsoft, then the backend validates the token and creates an application session. This ensures the backend remains the single source of truth for authorization.

## 💡 Skills Demonstrated

### Frontend Architecture
- **Component Design**: Modular, reusable components with TypeScript generics
- **State Management**: Zustand stores with persistence and hydration patterns
- **Type Safety**: End-to-end type safety with Zod runtime validation at system boundaries
- **Routing**: React Router with protected route implementation
- **HTTP Client**: Axios interceptors for centralized error handling and session management

### Authentication & Security
- **OAuth 2.0 / OIDC**: Microsoft Entra ID (Azure AD) integration using MSAL Browser
- **PKCE Flow**: Secure authorization code flow with redirect handling
- **Token Management**: Silent token acquisition and refresh strategies
- **Session Security**: HttpOnly cookie support with CSRF considerations
- **401/403 Handling**: Automatic session cleanup on authentication failures

### Microsoft Identity Platform
- **MSAL Configuration**: PublicClientApplication setup with proper cache strategy
- **Redirect Flow**: Complete implementation of login redirect pattern
- **Scope Management**: OpenID Connect scopes (User.Read, profile, email)
- **Token Validation**: Backend token validation before session establishment

### Code Quality & Tooling
- **TypeScript**: Strict mode, utility types, discriminated unions
- **Build Optimization**: Vite with code splitting and bundle analysis
- **Linting**: ESLint with React/TypeScript rules
- **Environment Management**: Type-safe env variable access

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Framework** | React 19, TypeScript |
| **Build Tool** | Vite |
| **Routing** | React Router DOM |
| **State Management** | Zustand (with localStorage persistence) |
| **HTTP Client** | Axios (with interceptors) |
| **Validation** | Zod (runtime schema validation) |
| **Authentication** | @azure/msal-browser, @azure/msal-react |
| **Styling** | Tailwind CSS, CSS Modules |
| **Package Manager** | Bun |

## 🏗️ Architecture & Project Structure

The project follows a **layered architecture** with clear separation of concerns:

```
src/
├── presentation/        # Pages (Login, Redirect, Dashboard)
├── components/          # Reusable UI components
├── hooks/              # Business logic hooks (useMicrosoftLogin, useAuthMethod)
├── stores/             # Global state (useAuthStore, useAppStore)
├── server/             # Backend integration layer
│   ├── apiClient.ts    # Axios instance with interceptors
│   ├── AuthServer.ts   # Authentication service
│   └── msalConfig.ts   # MSAL configuration
├── schemas/            # Zod schemas for type safety
└── animations/         # UI animations
```

### Design Principles Applied

- **Dependency Inversion**: UI depends on abstractions (stores), not concrete implementations
- **Single Responsibility**: Each module has one reason to change
- **Type Safety at Boundaries**: Zod validates all external data (API responses, user input)
- **Centralized Error Handling**: Axios interceptors handle auth failures globally

## 🔐 Authentication Flows

## 🔐 Authentication Flows

### Routes

- `/login` - Public authentication page
- `/redirect` - OAuth callback endpoint for Microsoft SSO
- `/dashboard` - Protected route (requires authentication)
- `*` - Catch-all redirects to `/login`

### 1. Traditional Credential-Based Login

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Store
    participant API
    
    User->>UI: Enter credentials
    UI->>UI: Zod validation
    UI->>Store: login(username, password)
    Store->>API: POST /o/token (urlencoded)
    API->>Store: Session cookie
    Store->>API: GET /o/me
    API->>Store: User data
    Store->>Store: isAuthenticated = true
    Store->>UI: Navigate to /dashboard
```

**Technical Highlights**:
- Form validation with Zod before submission
- OAuth 2.0 Password Grant flow
- Session established via secure cookies (`withCredentials: true`)
- Immediate user data fetch for state hydration

### 2. Microsoft SSO with MSAL (Primary Flow)

This implementation demonstrates understanding of **OAuth 2.0 Authorization Code Flow with PKCE** for SPAs.

```mermaid
sequenceDiagram
    participant User
    participant SPA
    participant MSAL
    participant Microsoft
    participant Backend
    
    User->>SPA: Click "Sign in with Microsoft"
    SPA->>MSAL: loginRedirect(scopes)
    MSAL->>Microsoft: Authorization request
    Microsoft->>User: Login screen
    User->>Microsoft: Authenticate
    Microsoft->>SPA: Redirect to /redirect?code=...
    SPA->>MSAL: handleRedirectPromise()
    MSAL->>MSAL: Exchange code for tokens
    SPA->>MSAL: acquireTokenSilent()
    MSAL->>SPA: Return idToken
    SPA->>Backend: POST /o/microsoft/validate {token}
    Backend->>Backend: Verify token signature
    Backend->>SPA: User data + session cookie
    SPA->>SPA: isAuthenticated = true
    SPA->>User: Navigate to /dashboard
```

**Key Implementation Details**:

1. **Redirect URI Configuration**: `VITE_MSAL_REDIRECT_URI` must exactly match Azure App Registration
2. **Token Type**: Frontend sends `idToken` (not `accessToken`) for backend validation
3. **Cache Strategy**: `localStorage` for persistent sessions across page reloads
4. **Interaction Status**: Waits for `InteractionStatus.None` before token acquisition
5. **Backend Validation**: Token signature verification before establishing app session

**MSAL Configuration**:
```typescript
{
  auth: {
    clientId: VITE_MSAL_CLIENT_ID,
    authority: "https://login.microsoftonline.com/common", // Multi-tenant
    redirectUri: "http://localhost:5173/redirect"
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false
  }
}
```

**Scopes Requested**:
- `User.Read` - Access Microsoft Graph for user profile
- `openid` - OIDC authentication
- `profile` - Basic profile claims
- `email` - Email address

### 3. Session Hydration on App Load

Prevents premature redirects and flashing content:

1. `App.tsx` calls `useAuthStore.hydrate()` before rendering
2. Store attempts `GET /o/me` with existing cookies
3. If successful → restore authenticated state
4. If failed → clear local state, mark hydration complete
5. Protected routes only render after `isHydrated = true`

### 4. Logout

Current implementation:
- Calls `POST /o/logout` to clear backend session
- Clears Zustand store state
- Redirects to `/login`

**Note**: Does not currently call `msalInstance.logoutRedirect()`, so Microsoft account remains cached in browser.

## 🏪 State Management

### `useAuthStore` (Authentication Store)

Responsibilities:
- Authentication operations (login, Microsoft SSO, logout)
- Session hydration and recovery
- User data management
- Loading and error states

**Key States**:
```typescript
{
  colaborador: User | null,
  isAuthenticated: boolean,
  isHydrated: boolean,      // Prevents race conditions
  isLoading: boolean,
  error: string | null,
  isLoggingOut: boolean
}
```

### `useAppStore` (Application Store)

Responsibilities:
- Global loading overlay
- Toast notifications
- Theme management
- Persisted to `localStorage`

## 🌐 HTTP Client & Error Handling

**Axios Instance Configuration**:
- `withCredentials: true` - Enables cookie-based sessions
- 10-second timeout
- Request/response logging interceptors
- Automatic 401 handling with session cleanup

**Centralized Error Handling**:
```typescript
// 401 → Clear auth state, show "Session expired" toast, redirect to login
// 403 → Show "Access denied" toast
// 500 → Show "Server error" toast
// Network errors → Show connection error message
```

This pattern prevents scattered error handling across components.

## ⚙️ Environment Configuration

Create a `.env` file based on `.env.sample`:

```env
VITE_ENV_MODE=development
VITE_MSAL_CLIENT_ID=<your-azure-app-client-id>
VITE_MSAL_AUTHORITY=https://login.microsoftonline.com/common
VITE_MSAL_REDIRECT_URI=http://localhost:5173/redirect
```

**Notes**:
- `VITE_MSAL_REDIRECT_URI` must match exactly with Azure App Registration
- `common` authority allows multi-tenant authentication
- Vite proxy configuration forwards `/api` and `/o` to `http://localhost:8000`

## ☁️ Azure / Microsoft Entra ID Setup

**Prerequisites for Microsoft SSO**:

1. Create an App Registration in Microsoft Entra ID (Azure Active Directory)
2. Configure Platform: **Single-Page Application (SPA)**
3. Set Redirect URI: `http://localhost:5173/redirect` (exact match required)
4. Copy Client ID to `VITE_MSAL_CLIENT_ID`
5. Grant API permissions: `User.Read` (Microsoft Graph)
6. Ensure the tenant/authority matches your organization setup

**Common Pitfalls**:
- Mismatched redirect URIs (most common cause of failure)
- Wrong platform type (Web vs SPA)
- Missing API permissions

## 🔌 Backend API Contract

**Required Endpoints**:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/o/token` | POST | Traditional login (urlencoded) |
| `/o/microsoft/validate` | POST | Validate Microsoft idToken |
| `/o/me` | GET | Fetch current authenticated user |
| `/o/logout` | POST | Terminate session |

**Microsoft Token Validation Request**:
```json
POST /o/microsoft/validate

{
  "token": "<idToken-from-msal>"
}
```

**Expected Response**:
```json
{
  "oid": "microsoft-object-id",
  "email": "user@company.com",
  "name": "User Name",
  "roles": ["admin"],
  "is_new_user": false,
  "user": {
    "id": "123",
    "username": "user",
    "email": "user@company.com",
    "full_name": "User Name",
    // ... additional fields
  }
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Bun package manager

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

Application runs at `http://localhost:5173`

### Build

```bash
bun run build
```

### Lint

```bash
bun run lint
```

## 🧪 Key Implementation Highlights

### Route Protection with Hydration Guard

```typescript
// ProtectedRoute only renders after isHydrated = true
// Prevents flash of unauthenticated content
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

### Type-Safe API Responses with Zod

```typescript
// Runtime validation at system boundary
const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  // ...
});

const response = await api.get('/o/me');
const user = UserSchema.parse(response.data);
```

### Automatic Session Cleanup

```typescript
// Axios interceptor handles 401 globally
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      showToast("Session expired");
    }
    return Promise.reject(error);
  }
);
```

## 📁 Critical Files for Understanding the Project

| File | Purpose |
|------|---------|
| `src/main.tsx` | App entry point, MSAL initialization |
| `src/App.tsx` | Routing and hydration orchestration |
| `src/server/msalConfig.ts` | MSAL configuration and initialization |
| `src/hooks/useMicrosoftLogin.ts` | Microsoft login trigger |
| `src/presentation/redirect/Page.tsx` | OAuth callback handler |
| `src/stores/useAuthStore.ts` | Authentication state management |
| `src/server/AuthServer.ts` | Backend communication layer |
| `src/server/apiClient.ts` | HTTP client with interceptors |
| `vite.config.ts` | Build configuration and proxy setup |

## 🎓 What This Project Demonstrates

### Frontend Engineering
- ✅ Clean separation of concerns (presentation, business logic, data)
- ✅ Type-safe boundaries with runtime validation
- ✅ Centralized error handling
- ✅ State management with persistence
- ✅ Protected routing with proper loading states

### Authentication Expertise
- ✅ OAuth 2.0 / OIDC implementation
- ✅ PKCE flow for SPAs
- ✅ Token lifecycle management
- ✅ Session hydration strategies
- ✅ Multi-provider authentication

### Microsoft Identity Platform
- ✅ MSAL Browser integration
- ✅ Redirect flow implementation
- ✅ Silent token acquisition
- ✅ Multi-tenant configuration
- ✅ Backend token validation pattern

### Production Readiness
- ✅ Environment-based configuration
- ✅ Build optimization
- ✅ Error boundaries
- ✅ Loading states
- ✅ User feedback (toasts)

## 🔧 Troubleshooting

### Microsoft login redirects but user returns to login page

**Check**:
1. `VITE_MSAL_CLIENT_ID` matches Azure App Registration
2. `VITE_MSAL_REDIRECT_URI` exactly matches redirect URI in Azure
3. Backend implements `POST /o/microsoft/validate`
4. Backend correctly validates the `idToken` (not `accessToken`)
5. Backend response includes `user` object in expected format

### Session expires unexpectedly

The Axios interceptor automatically clears auth state on 401 responses. Verify:
- Backend session duration
- Cookie configuration (SameSite, Secure, HttpOnly)
- CORS credentials handling

### Microsoft account persists after logout

Current implementation clears application session but not MSAL cache. To fully logout from Microsoft, implement:

```typescript
await msalInstance.logoutRedirect();
```

## 🚧 Potential Enhancements

- [ ] Implement MSAL logout for complete de-authentication
- [ ] Add refresh token rotation
- [ ] Implement code splitting for bundle size optimization
- [ ] Add E2E tests with Playwright
- [ ] Implement rate limiting on login attempts
- [ ] Add biometric authentication support
- [ ] Implement remember me functionality
- [ ] Add audit logging for authentication events

## 📄 License

This project is a portfolio showcase demonstrating enterprise-grade authentication implementation.

---

**Built with**: React, TypeScript, Zustand, MSAL, and Clean Architecture principles.
