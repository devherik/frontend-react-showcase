import { z } from "zod";
import { useState } from "react";
import { Navigate } from "react-router-dom";

import CredentialForm from "../../components/credential-form/CredentialForm";
import SlideInEffect from "../../animations/slide-in/SlideInEffect";

import style from "./style.module.css";

import type { LoginCredentials } from "../../schemas/schemas";
import { LoginCredentialsSchema } from "../../schemas/schemas";

import msLogo from "../../assets/icons/microsoft.png";

import { useAuthStore } from "../../store/useAuthStore";

import Loader from "../../components/loader/Loader";
import { useMicrosoftLogin } from "../../hooks/useMicrosoftLogin";

export default function LoginPage() {
  const { login, isAuthenticated, showToast } = useAuthStore();
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const { handleMicrosoftLogin, isMsLoading } = useMicrosoftLogin();

  const [validating, setValidating] = useState(false);
  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: "",
    password: "",
  });

  const handleLogin = async () => {
    setValidating(true);
    try {
      LoginCredentialsSchema.parse(credentials);
      await login({
        username: credentials.username,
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
    await handleMicrosoftLogin()
      .then((data) => {
        console.log("Microsoft login successful:", data);
        showToast(
          `Login com Microsoft realizado com sucesso! ${data}`,
          "success",
        );
      })
      .catch((error) => {
        showToast(
          error instanceof Error
            ? error.message
            : "Erro ao fazer login com Microsoft.",
          "error",
        );
        console.error("Error during Microsoft login:", error);
      });
  };

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader size={100} message="Verificando autenticação..." />
      </div>
    );
  }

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
              id="username"
              type="text"
              label="Usuário"
              value={credentials.username}
              autoFocus
              onChange={(value) =>
                setCredentials({ ...credentials, username: value })
              }
            />
            <CredentialForm
              id="password"
              type="password"
              label="Senha"
              value={credentials.password}
              onChange={(value) =>
                setCredentials({ ...credentials, password: value })
              }
            />
            <button type="submit" className={style.btn} disabled={validating}>
              Entrar
            </button>
            <button
              type="button"
              className={style.btn}
              onClick={handleMicrosoftLoginClick}
              disabled={isMsLoading}
            >
              <img src={msLogo} alt="Microsoft Logo" className={style.msLogo} />
              Entrar com Microsoft
            </button>
            <span className={style.support}>
              Em caso de dúvidas, contate o suporte.
            </span>
          </form>
        </div>
      </>
    </SlideInEffect>
  );
}
