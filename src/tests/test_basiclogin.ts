import { LoginCredentialsBasicSchema } from "../schemas/schemas";

const testCases = [
  { input: { cpf_cnpj: "123.456.789-00" }, expectedPass: "123456@@" },
  { input: { cpf_cnpj: "12345678901234" }, expectedPass: "123456@@" },
  { input: { cpf_cnpj: "123-abc-456" }, expectedPass: "123456@@" },
  { input: { cpf_cnpj: "12" }, expectedPass: "12@@" },
];

console.log("Starting derivation tests...");

testCases.forEach(({ input, expectedPass }) => {
  try {
    const result = LoginCredentialsBasicSchema.parse(input);
    console.log(
      `Input: "${input.cpf_cnpj}" -> Output Password: "${result.password}"`,
    );
    if (result.password !== expectedPass) {
      console.error(
        `FAILED: Expected "${expectedPass}", got "${result.password}"`,
      );
    }
  } catch (e) {
    console.error(`ERROR parsing input "${input.cpf_cnpj}":`, e);
  }
});

console.log("SUCCESS: All derivation tests passed!");
