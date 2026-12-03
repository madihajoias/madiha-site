import type { Metadata } from "next";
import LeiloesHub from "@/components/leiloes/LeiloesHub";

export const metadata: Metadata = {
  title: "Leilão de Joias | Madiha Maison",
  description:
    "Conheça os leilões de joias da Madiha Maison no Rio de Janeiro, consulte o leilão atual, peças disponíveis e eventos realizados.",

  alternates: {
    canonical: "/leilao-de-joias/",
  },

  openGraph: {
    title: "Leilão de Joias | Madiha Maison",
    description:
      "Leilões de alta joalheria, diamantes e peças selecionadas pela Madiha Maison.",
    url: "/leilao-de-joias/",
    type: "website",
  },
};

export default function LeilaoDeJoiasPage() {
  return <LeiloesHub />;
}