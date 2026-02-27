import { z } from "zod";

export const ColaboradorSchema = z.object({
    id: z.string(),
    nome: z.string(),
    email: z.string(),
    cargo: z.string(),
    departamento: z.string(),
});

export const LoginCredentialsSchema = z.object({
    username: z.string().min(1, "Usuário obrigatório"),
    password: z.string().min(1, "Senha obrigatória"),
});

export const TokenSchema = z.object({
    access_token: z.string(),
    expires_in: z.number(),
    refresh_token: z.string().optional(),
});

export const TokenRefreshSchema = z.object({
    user_id: z.number(),
    access_token: z.string(),
    refresh_token: z.string(),
});

export const ResponseSchema = z.object({
    code: z.number(),
    status: z.string(),
    message: z.string(),
    data: z.any().optional(),
});

export type Colaborador = z.infer<typeof ColaboradorSchema>;
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;
export type TokenResponse = z.infer<typeof TokenSchema>;
export type TokenRefresh = z.infer<typeof TokenRefreshSchema>;
export type Response = z.infer<typeof ResponseSchema>;