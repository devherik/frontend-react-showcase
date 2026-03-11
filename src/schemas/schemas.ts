import { z } from "zod";

export const ColaboradorSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  manager: z.boolean().nullable(),
  full_name: z.string(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  unit: z.string().nullable(),
  job: z.string().nullable(),
  branche: z.string().nullable(),
  cpf_cnpj: z.string().nullable(),
  registration_number: z.string().nullable(),
  profile_picture_url: z.string().nullable(),
});

export const MSAuthResponseSchema = z.object({
  oid: z.string(),
  email: z.email(),
  name: z.string(),
  roles: z.array(z.string()),
  is_new_user: z.boolean(),
  user: ColaboradorSchema,
});

export const LoginCredentialsSchema = z.object({
  cpf_cnpj: z.string().min(1, "CPF/CNPJ obrigatório"),
  password: z.string().min(1, "Senha obrigatória"),
});

export const LoginCredentialsBasicSchema = z
  .object({
    cpf_cnpj: z.string().min(1, "CPF/CNPJ obrigatório"),
    password: z.string().optional().default(""),
  })
  .transform((data) => ({
    ...data,
    password: data.cpf_cnpj.replace(/\D/g, "").substring(0, 6) + "@@",
  }));

export const ResponseSchema = z.object({
  code: z.number(),
  status: z.string(),
  message: z.string(),
  data: z.unknown(),
});

export const appSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("light"),
  language: z.enum(["en", "es", "fr", "de", "zh"]).default("en"),
  authType: z.enum(["basic", "full"]).default("basic"),
});

export const IsAdminResponseSchema = z.object({
  code: z.number(),
  status: z.string(),
  message: z.string(),
  data: z.object({ is_admin: z.boolean() }),
});

export type Colaborador = z.infer<typeof ColaboradorSchema>;
export type MSAuthResponse = z.infer<typeof MSAuthResponseSchema>;
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;
export type Response = z.infer<typeof ResponseSchema>;
export type IsAdminResponse = z.infer<typeof IsAdminResponseSchema>;
export type AppSettings = z.infer<typeof appSettingsSchema>;
