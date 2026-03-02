import { useAuthStore } from "../../store/useAuthStore";

import style from "./style.module.css";

import logo from "../../assets/logos/logo.png";

import SlideInEffect from "../../animations/slide-in/SlideInEffect";
import PageTitle from "../../components/page-title/PageTitle";
import Loader from "../../components/loader/Loader";
import UserButton from "../../components/user-btn/UserButton";

export default function DashboardPage() {
  const colaborador = useAuthStore((state) => state.colaborador);
  const isLoading = useAuthStore((state) => state.isLoading);

  
  if (isLoading) {
    return (
      <Loader message="Buscando seus dados..." />
    );
  }

  return (
    <div className={style.content}>
      <SlideInEffect duration={0.5}>
        <header className={style.header}>
          <div className={style.headerTop}>
            <img className={style.logo} src={logo} alt="Logo" />
            <PageTitle title="" subtitle={`Olá, ${colaborador?.first_name}.`} />
          </div>
          <UserButton />
        </header>
        <main className={style.main}></main>
      </SlideInEffect>
    </div>
  );
}
