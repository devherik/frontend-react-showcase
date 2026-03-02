import { z } from "zod";

export const ColaboradorSchema = z.object({
    id: z.string(),
    username: z.string(),
    email: z.string(),
    manager: z.boolean(),
    full_name: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    unit: z.string().nullable(),
    job: z.string().nullable(),
    branche: z.string().nullable(),
    cpf_cnpj: z.string().nullable(),
    registration_number: z.string().nullable(),
    profile_picture_url: z.string().optional(),
});

export const LoginCredentialsSchema = z.object({
    username: z.string().min(1, "Usuário obrigatório"),
    password: z.string().min(1, "Senha obrigatória"),
});

export const ResponseSchema = z.object({
    code: z.number(),
    status: z.string(),
    message: z.string(),
    data: z.any().optional(),
});

export type Colaborador = z.infer<typeof ColaboradorSchema>;
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;
export type Response = z.infer<typeof ResponseSchema>;
