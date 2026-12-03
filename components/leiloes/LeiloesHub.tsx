import LeiloesHero from "./LeiloesHero";
import LeilaoAtual from "./LeilaoAtual";
import ComoFuncionamLeiloes from "./ComoFuncionamLeiloes";
import LeiloesRealizados from "./LeiloesRealizados";
import LeiloesLocation from "./LeiloesLocation";
import LeiloesInstagram from "./LeiloesInstagram";
import LeiloesFAQ from "./LeiloesFAQ";
import LeiloesFinalCTA from "./LeiloesFinalCTA";
import FooterSection from "../FooterSection";

export default function LeiloesHub() {
  return (
    <>
      <main>
        <LeiloesHero />

        <LeilaoAtual />

        <ComoFuncionamLeiloes />

        <LeiloesRealizados />

        <LeiloesLocation />

        <LeiloesInstagram />

        <LeiloesFAQ />

        <LeiloesFinalCTA />
      </main>

      <FooterSection />
    </>
  );
}