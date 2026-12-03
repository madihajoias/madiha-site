'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const AUCTION_DATE = new Date('2026-12-03T00:00:00-03:00');

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
};

function getCountdown(): Countdown {
  const now = new Date().getTime();
  const target = AUCTION_DATE.getTime();
  const distance = target - now;

  if (distance <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      started: true,
    };
  }

  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    ),
    minutes: Math.floor(
      (distance % (1000 * 60 * 60)) / (1000 * 60)
    ),
    seconds: Math.floor((distance % (1000 * 60)) / 1000),
    started: false,
  };
}

export default function LeilaoAtual() {
  const [countdown, setCountdown] = useState<Countdown>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    started: false,
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCountdown(getCountdown());

    const interval = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      id="leilao-atual"
      aria-labelledby="leilao-atual-title"
      className="
        relative
        overflow-hidden
        bg-[#5A1017]
        py-20
        text-[#F7F3EF]
        md:py-24
        lg:py-28
      "
    >
      {/* FUNDO EDITORIAL */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          bg-[radial-gradient(circle_at_12%_24%,rgba(199,168,122,0.18),transparent_24%),radial-gradient(circle_at_88%_72%,rgba(247,243,239,0.05),transparent_30%)]
        "
      />

      {/* DETALHE VERTICAL */}
      <div
        aria-hidden="true"
        className="
          absolute
          left-1/2
          top-[8%]
          hidden
          h-[84%]
          w-px
          bg-gradient-to-b
          from-transparent
          via-[#C7A87A]/16
          to-transparent
          lg:block
        "
      />

      <div
        className="
          relative
          z-10
          mx-auto
          grid
          w-full
          max-w-[90rem]
          gap-14
          px-6
          md:px-8
          lg:grid-cols-[0.9fr_1.1fr]
          lg:items-center
          lg:gap-20
        "
      >
        {/* COLUNA ESQUERDA */}
        <div className="max-w-[620px]">
          <p
            className="
              mb-5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.34em]
              text-[#D8B980]
              md:text-[10px]
            "
          >
            Último Leilão do Ano
          </p>

          <h2
            id="leilao-atual-title"
            className="
              font-serif
              text-[2.8rem]
              font-normal
              leading-[1.04]
              text-[#F7F3EF]
              sm:text-[3.4rem]
              md:text-[4rem]
            "
          >
            O último leilão de
            <br />

            <span className="text-[#D8B980]">
              Joias e Pedras Preciosas
            </span>
          </h2>

          <p
            className="
              mt-7
              max-w-[590px]
              text-[13px]
              font-light
              leading-7
              text-[#F7F3EF]/72
              md:text-[15px]
              md:leading-8
            "
          >
            O último leilão de joias e pedras preciosas do ano começa
            amanhã, reunindo 233 lotes selecionados pela Madiha Maison,
            com anéis, brincos, colares, pulseiras, correntes, pingentes,
            diamantes, pedras preciosas e joias de grife.
          </p>

          <p
            className="
              mt-5
              max-w-[590px]
              text-[13px]
              font-light
              leading-7
              text-[#F7F3EF]/72
              md:text-[15px]
              md:leading-8
            "
          >
            Interessados podem conhecer as peças e falar diretamente com
            nossa equipe para receber informações e orientação sobre o
            processo de participação.
          </p>

          {/* DATA */}
          <div
            className="
              mt-8
              flex
              flex-wrap
              items-center
              gap-x-7
              gap-y-3
              border-y
              border-[#F7F3EF]/12
              py-5
            "
          >
            <span
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.2em]
                text-[#F7F3EF]
              "
            >
              03 de dezembro de 2026
            </span>

            <span
              className="
                hidden
                h-4
                w-px
                bg-[#C7A87A]/50
                sm:block
              "
            />

            <span
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.2em]
                text-[#D8B980]
              "
            >
              233 lotes
            </span>

            <span
              className="
                hidden
                h-4
                w-px
                bg-[#C7A87A]/50
                sm:block
              "
            />

            <span
              className="
                text-[10px]
                uppercase
                tracking-[0.18em]
                text-[#F7F3EF]/65
              "
            >
              Madiha Maison
            </span>
          </div>
        </div>

        {/* COLUNA DIREITA */}
        <div>
          <p
            className="
              mb-6
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.3em]
              text-[#D8B980]
            "
          >
            Contagem Regressiva
          </p>

          {/* CONTADOR */}
          <div
            className="
              border
              border-[#F7F3EF]/12
              bg-white/[0.025]
              p-7
              md:p-9
            "
          >
            <div
              className="
                border
                border-[#F7F3EF]/12
                bg-white/[0.02]
                px-6
                py-7
                md:px-9
                md:py-8
              "
            >
              <p
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.25em]
                  text-[#D8B980]
                "
              >
                Evento
              </p>

              <p
                className="
                  mt-5
                  font-serif
                  text-[2rem]
                  leading-[1.08]
                  text-[#F7F3EF]
                  md:text-[2.5rem]
                "
              >
                {mounted && countdown.started
                  ? 'Leilão iniciado'
                  : 'Começa amanhã'}
              </p>
            </div>

            {/* NÚMEROS DO CONTADOR */}
            {!countdown.started && (
              <div
                className="
                  mt-5
                  grid
                  grid-cols-2
                  gap-px
                  overflow-hidden
                  border
                  border-[#F7F3EF]/10
                  bg-[#F7F3EF]/10
                  md:grid-cols-4
                "
              >
                <CountdownItem
                  value={mounted ? countdown.days : 0}
                  label="Dias"
                />

                <CountdownItem
                  value={mounted ? countdown.hours : 0}
                  label="Horas"
                />

                <CountdownItem
                  value={mounted ? countdown.minutes : 0}
                  label="Minutos"
                />

                <CountdownItem
                  value={mounted ? countdown.seconds : 0}
                  label="Segundos"
                />
              </div>
            )}

            {/* RESUMO DO CATÁLOGO */}
            <div
              className="
                mt-5
                grid
                grid-cols-2
                gap-px
                overflow-hidden
                border
                border-[#F7F3EF]/10
                bg-[#F7F3EF]/10
                md:grid-cols-4
              "
            >
              <CatalogStat value="233" label="Lotes" />
              <CatalogStat value="77" label="Anéis" />
              <CatalogStat value="82" label="Brincos" />
              <CatalogStat value="44" label="Colares" />
            </div>

            {/* OUTRAS CATEGORIAS */}
            <div
              className="
                mt-5
                grid
                gap-3
                sm:grid-cols-2
                lg:grid-cols-4
              "
            >
              <Category label="12 Pulseiras" />
              <Category label="9 Pingentes" />
              <Category label="8 Correntes" />
              <Category label="1 Diamante" />
            </div>

            {/* CTAS */}
            <div
              className="
                mt-7
                flex
                flex-col
                gap-4
                sm:flex-row
              "
            >
              <Link
                href="/leilao-de-joias-2026/"
                className="
                  inline-flex
                  min-h-[54px]
                  items-center
                  justify-center
                  border
                  border-[#C7A87A]
                  bg-[#C7A87A]
                  px-8
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.22em]
                  text-[#4F1720]
                  transition-all
                  duration-300
                  hover:border-[#D8C199]
                  hover:bg-[#D8C199]
                "
              >
                Conhecer o leilão
              </Link>

              <Link
                href="/leilao-de-joias-2026/#catalogo"
                className="
                  inline-flex
                  min-h-[54px]
                  items-center
                  justify-center
                  border
                  border-[#F7F3EF]/18
                  bg-transparent
                  px-8
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.22em]
                  text-[#F7F3EF]
                  transition-all
                  duration-300
                  hover:border-[#C7A87A]
                  hover:text-[#D8B980]
                "
              >
                Ver os 233 lotes
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CountdownItem({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div
      className="
        flex
        min-h-[110px]
        flex-col
        items-center
        justify-center
        bg-[#5A1017]
        px-3
        py-5
        text-center
      "
    >
      <span
        className="
          font-serif
          text-[2.5rem]
          leading-none
          text-[#F7F3EF]
          md:text-[2.8rem]
        "
      >
        {String(value).padStart(2, '0')}
      </span>

      <span
        className="
          mt-3
          text-[7px]
          font-semibold
          uppercase
          tracking-[0.22em]
          text-[#D8B980]
        "
      >
        {label}
      </span>
    </div>
  );
}

function CatalogStat({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div
      className="
        flex
        min-h-[105px]
        flex-col
        items-center
        justify-center
        bg-[#5A1017]
        px-3
        py-5
        text-center
      "
    >
      <span
        className="
          font-serif
          text-[2rem]
          leading-none
          text-[#F7F3EF]
        "
      >
        {value}
      </span>

      <span
        className="
          mt-3
          text-[7px]
          font-semibold
          uppercase
          tracking-[0.22em]
          text-[#D8B980]
        "
      >
        {label}
      </span>
    </div>
  );
}

function Category({
  label,
}: {
  label: string;
}) {
  return (
    <div
      className="
        flex
        min-h-[46px]
        items-center
        justify-center
        border
        border-[#F7F3EF]/12
        bg-white/[0.025]
        px-4
        text-center
        text-[8px]
        font-semibold
        uppercase
        tracking-[0.18em]
        text-[#F7F3EF]/75
      "
    >
      {label}
    </div>
  );
}