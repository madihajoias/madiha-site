import type { Metadata } from 'next';

import LeilaoJoias2026 from '@/components/leilao-joias-2026/LeilaoJoias2026';

export const metadata: Metadata = {
  title: 'Leilão de Joias e Pedras Preciosas 2026 | Madiha Maison',

  description:
    'Conheça os 233 lotes do Último Leilão de Joias e Pedras Preciosas de 2026 da Madiha Maison. Consulte as peças, os valores iniciais e saiba como participar.',

  alternates: {
    canonical: '/leilao-de-joias-2026/',
  },

  openGraph: {
    title: 'Leilão de Joias e Pedras Preciosas 2026 | Madiha Maison',

    description:
      'Explore os 233 lotes selecionados para o Último Leilão de Joias e Pedras Preciosas de 2026 da Madiha Maison.',

    url: '/leilao-de-joias-2026/',

    type: 'website',
  },
};

export default function LeilaoDeJoias2026Page() {
  return <LeilaoJoias2026 />;
}