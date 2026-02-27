import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import arrowLeft from "../../assets/icons/arrow-left.svg";

const BackButton = ({ onClick }: { onClick: () => void }) => {
  return (
    <button
      style={{
        border: "1px solid rgba(255, 255, 255, 0.1)",
        cursor: "pointer",
        borderRadius: "12px",
        transition: "all 0.3s ease",
      }}
      className="flex items-center space-x-4"
      onClick={onClick}
      title="Voltar"
    >
      <img
        src={arrowLeft}
        alt="Voltar"
        className="h-8"
        style={{
          width: "1.25rem",
          objectFit: "contain",
          color: "var(--green-color)",
        }}
      />
    </button>
  );
};

export default function PageTitle({
  title,
  subtitle,
  showBackButton,
}: {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
}) {
  const navigate = useNavigate();

  const handleClick = useCallback(() => {
    if (showBackButton) {
      navigate(-1);
    }
  }, [navigate, showBackButton]);

  return (
    <div className="flex flex-row items-center gap-3 mb-3 md:gap-6 md:mb-6">
      {showBackButton && <BackButton onClick={handleClick} />}
      <div className="flex flex-col gap-1 w-fit">
        <span
          style={{
            fontFamily: "var(--main-font)",
            fontSize: "clamp(1rem, 2.5vw, 1.5rem)",
            fontWeight: "600",
            color: "var(--color-primary)",
          }}
        >
          {title}
        </span>
        {subtitle && (
          <span
            style={{
              fontFamily: "var(--secondary-font)",
              fontSize: "clamp(0.75rem, 2vw, 0.875rem)",
              color: "var(--primary-color)",
              borderRadius: "8px",
              backgroundColor: "var(--accent-color)",
              border: "1px solid var(--accent-color)",
              padding: "0.25rem 0.75rem",
            }}
            className="md:px-4"
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
