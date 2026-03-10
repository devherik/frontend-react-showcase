import { useAuthStore } from "../../stores/useAuthStore";

import style from "./style.module.css";

import logo from "../../assets/logos/logo.png";

import SlideInEffect from "../../animations/slide-in/SlideInEffect";
import PageTitle from "../../components/page-title/PageTitle";
import UserButton from "../../components/user-btn/UserButton";

export default function DashboardPage() {
  const colaborador = useAuthStore((state) => state.colaborador);

  return (
    <div className={style.content}>
      <SlideInEffect duration={0.5}>
        <header className={style.header}>
          <div className={style.headerTop}>
            <img className={style.logo} src={logo} alt="Logo" />
            <PageTitle title="" subtitle={`Olá, ${colaborador?.full_name.split("|")[0]}`} />
          </div>
          <UserButton />
        </header>
        <main className={style.main}></main>
      </SlideInEffect>
    </div>
  );
}
