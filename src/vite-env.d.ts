interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_APP_AUTH0_CLIENT_ID: string
  readonly VITE_APP_CLIENT_SECRET: string
  readonly VITE_ENV_MODE: "development" | "production" | "test"
}