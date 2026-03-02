import { useAuthStore } from "../../store/useAuthStore";

import style from "./style.module.css";

import rciLogo from "../../assets/logos/p1-logo-small.png";

import SlideInEffect from "../../animations/slide-in/SlideInEffect";
import PageTitle from "../../components/page-title/PageTitle";
import Loader from "../../components/loader/Loader";

export default function DashboardPage() {
  const colaborador = useAuthStore((state) => state.colaborador);
  const isLoading = useAuthStore((state) => state.isLoading);

  
  if (isLoading) {
    return (
      <Loader message="Buscando seus dados..." />
    );
  }
  
  console.log("Colaborador:", colaborador);

  return (
    <div className={style.content}>
      <SlideInEffect duration={0.5}>
        <header className={style.header}>
          <div className={style.headerTop}>
            <img className={style.logoRci} src={rciLogo} alt="RCI Logo" />
            <PageTitle title="" subtitle={`Olá, ${colaborador?.first_name}.`} />
          </div>
        </header>
        <main className={style.main}></main>
      </SlideInEffect>
    </div>
  );
}
