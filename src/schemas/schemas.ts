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

export const ResponseSchema = z.object({
  code: z.number(),
  status: z.string(),
  message: z.string(),
  data: z.any().optional(),
});

export const appSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("light"),
  language: z.enum(["en", "es", "fr", "de", "zh"]).default("en"),
  authType: z.enum(["all", "cpfcnpj"]).default("all"),
});

export type Colaborador = z.infer<typeof ColaboradorSchema>;
export type MSAuthResponse = z.infer<typeof MSAuthResponseSchema>;
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;
export type Response = z.infer<typeof ResponseSchema>;
export type AppSettings = z.infer<typeof appSettingsSchema>;
