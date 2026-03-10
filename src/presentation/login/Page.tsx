import { z } from "zod";
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

import CredentialForm from "../../components/credential-form/CredentialForm";
import SlideInEffect from "../../animations/slide-in/SlideInEffect";

import style from "./style.module.css";

import type { LoginCredentials } from "../../schemas/schemas";
import { LoginCredentialsSchema } from "../../schemas/schemas";

import msLogo from "../../assets/icons/microsoft.png";

import { useAuthStore } from "../../stores/useAuthStore";

import { useMicrosoftLogin } from "../../hooks/useMicrosoftLogin";
import { useAppStore } from "../../stores/useAppStore";

export default function LoginPage() {
  const { login, isAuthenticated, isUserAdmin } = useAuthStore();
  const showToast = useAppStore((state) => state.showToast);
  const authType = useAppStore((state) => state.authType);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const { handleMicrosoftLogin, isMsLoading } = useMicrosoftLogin();
  const setLoading = useAppStore((state) => state.setLoading);

  const [validating, setValidating] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [credentials, setCredentials] = useState<LoginCredentials>({
    cpf_cnpj: "",
    password: "",
  });

  useEffect(() => {
    const checkAdminStatus = async () => {
      const lenCpfCnpj = credentials.cpf_cnpj.replace(/\D/g, ""); // Remove non-digit characters
      if (lenCpfCnpj.length < 11) {
        setIsAdmin(false);
        return;
      }
      const isAdmin = await isUserAdmin(lenCpfCnpj);
      setIsAdmin(isAdmin);
    };

    checkAdminStatus();
  }, [credentials.cpf_cnpj, credentials.password, isUserAdmin]);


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
      LoginCredentialsSchema.parse(credentials);
      await login({
        cpf_cnpj: credentials.cpf_cnpj,
        password: credentials.password,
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

  const handleMicrosoftLoginClick = async () => {
    await handleMicrosoftLogin();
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
            {authType === "all" && (
              <button
                type="button"
                className={style.btn}
                onClick={handleMicrosoftLoginClick}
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
