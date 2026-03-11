import { z } from "zod";
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import CredentialForm from "../../components/credential-form/CredentialForm";
import SlideInEffect from "../../animations/slide-in/SlideInEffect";

import style from "./style.module.css";

import type { LoginCredentials } from "../../schemas/schemas";
import { LoginCredentialsSchema, LoginCredentialsBasicSchema } from "../../schemas/schemas";

import msLogo from "../../assets/icons/microsoft.png";

import { useAuthStore } from "../../stores/useAuthStore";
import { useAppStore } from "../../stores/useAppStore";

import { useMicrosoftLogin } from "../../hooks/useMicrosoftLogin";
import { useAdminCheck } from "../../hooks/useAdminCheck";
import { useAuthMethod } from "../../hooks/useAuthMethod";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuthStore();
  const showToast = useAppStore((state) => state.showToast);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const setLoading = useAppStore((state) => state.setLoading);

  const { handleMicrosoftLogin, isMsLoading } = useMicrosoftLogin();
  const { checkAuthMethod } = useAuthMethod();
  // Extracted from useAuthStore — admin check is ephemeral UI state, not global session state.
  const { isAdmin, checkAdmin } = useAdminCheck();

  const [validating, setValidating] = useState(false);
  const [credentials, setCredentials] = useState<LoginCredentials>({
    cpf_cnpj: "",
    password: "",
  });

  // Debounce the admin check to avoid firing an API call on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      checkAdmin(credentials.cpf_cnpj);
    }, 400);
    return () => clearTimeout(timer);
  }, [credentials.cpf_cnpj, checkAdmin]);

  useEffect(() => {
    if (!isHydrated) {
      setLoading(true, "Verificando autenticação...");
    } else {
      setLoading(false, "");
    }

    return () => setLoading(false, "");
  }, [isHydrated, setLoading]);

  const handleLogin = async () => {
    setValidating(true);
    try {
      // Choose the schema based on whether the user is admin or not.
      const schema = isAdmin ? LoginCredentialsSchema : LoginCredentialsBasicSchema;
      const parsed = schema.parse(credentials);
      await login({
        cpf_cnpj: parsed.cpf_cnpj,
        password: parsed.password,
      })
        .then(() => {
          showToast(`Bem vindo de volta!`, "success");
        })
        .catch((error) => {
          showToast(
            error instanceof Error ? error.message : "Falha no login.",
            "error",
          );
        })
        .finally(() => {
          setValidating(false);
        });
    } catch (error) {
      if (error instanceof z.ZodError) {
        showToast(
          error.issues.map((issue) => issue.message).join(", "),
          "error",
        );
        setValidating(false);
        return;
      }
      showToast("Tivemos um problema inesperado.", "error");
      setValidating(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <SlideInEffect duration={0.5}>
      <>
        <div className={style.container}>
          <form
            className={style.main}
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
          >
            <span className={style.subtitle}>Informe suas credenciais</span>
            <CredentialForm
              id="cpf_cnpj"
              type="text"
              label="CPF/CNPJ"
              value={credentials.cpf_cnpj}
              autoFocus
              onChange={(value) =>
                setCredentials({ ...credentials, cpf_cnpj: value })
              }
            />
            {isAdmin && (
              <CredentialForm
                id="password"
                type="password"
                label="Senha"
                value={credentials.password}
                onChange={(value) =>
                  setCredentials({ ...credentials, password: value })
                }
              />
            )}
            <button type="submit" className={style.btn} disabled={validating}>
              Entrar
            </button>
            {checkAuthMethod("full") && (
              <button
                type="button"
                className={style.btn}
                onClick={handleMicrosoftLogin}
                disabled={isMsLoading}
              >
                <img
                  src={msLogo}
                  alt="Microsoft Logo"
                  className={style.msLogo}
                />
                Entrar com Microsoft
              </button>
            )}
            <span className={style.support}>
              Em caso de dúvidas, contate o suporte.
            </span>
          </form>
        </div>
      </>
    </SlideInEffect>
  );
}
