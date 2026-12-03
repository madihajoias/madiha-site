'use client';

import { useEffect, useState } from 'react';

export default function LeilaoJoiasHero() {
  const [etapa, setEtapa] = useState(0);
  const [pulso, setPulso] = useState(false);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setEtapa(1), 1600),
      window.setTimeout(() => setEtapa(2), 2200),
      window.setTimeout(() => setEtapa(3), 2800),
      window.setTimeout(() => setEtapa(4), 3500),
      window.setTimeout(() => setEtapa(5), 4200),
      window.setTimeout(() => setEtapa(6), 4800),
      window.setTimeout(() => setEtapa(7), 5400),

      // depois de tudo aparecer,
      // "apresenta" desaparece
      window.setTimeout(() => setEtapa(8), 6500),
    ];

    return () => {
      timers.forEach((timer) => {
        window.clearTimeout(timer);
      });
    };
  }, []);

  useEffect(() => {
    if (etapa < 7) {
      return;
    }

    const intervalo = window.setInterval(() => {
      setPulso((estadoAtual) => !estadoAtual);
    }, 950);

    return () => {
      window.clearInterval(intervalo);
    };
  }, [etapa]);

  function classeEntrada(numero: number) {
    return etapa >= numero
      ? 'opacity-100 translate-y-0'
      : 'opacity-0 translate-y-4';
  }

  return (
    <>
      {/* ESPAÇO DO HEADER */}
      <div className="h-[88px] w-full bg-[#F7F3EF]" />

      {/* HERO */}
      <section
        className="
          relative
          flex
          min-h-[calc(100vh-88px)]
          items-center
          justify-center
          overflow-hidden
          bg-[#5A1017]
          px-6
          py-16
          text-center
          md:px-8
        "
      >
        {/* BRILHO CENTRAL */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            bg-[radial-gradient(circle_at_center,rgba(199,168,122,0.10),transparent_45%)]
          "
        />

        {/* PRIMEIRA TELA — MADIHA MAISON */}
        <div
          className={`
            absolute
            inset-0
            z-20
            flex
            items-center
            justify-center
            transition-all
            duration-700
            ${
              etapa === 0
                ? 'opacity-100'
                : 'pointer-events-none opacity-0'
            }
          `}
        >
          <p
            className="
              text-[11px]
              font-semibold
              uppercase
              tracking-[0.4em]
              text-[#C7A87A]
              md:text-[13px]
            "
          >
            Madiha Maison
          </p>
        </div>

        {/* APRESENTAÇÃO */}
        <div
          className="
            relative
            z-10
            mx-auto
            flex
            w-full
            max-w-[1050px]
            flex-col
            items-center
          "
        >
          {/* APRESENTA */}
          <p
            className={`
              font-serif
              text-[1.1rem]
              italic
              text-[#F7F3EF]/65
              transition-all
              duration-1000
              md:text-[1.3rem]
              ${
                etapa >= 2 && etapa < 8
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-[-6px]'
              }
            `}
          >
            apresenta
          </p>

          {/* O ÚLTIMO */}
          <p
            className={`
              mt-9
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.38em]
              text-[#C7A87A]
              transition-all
              duration-700
              md:text-[11px]
              ${classeEntrada(3)}
            `}
          >
            O último
          </p>

          {/* TÍTULO */}
          <h1
            className={`
              mt-5
              max-w-[950px]
              font-serif
              text-[2.7rem]
              font-normal
              leading-[1.05]
              tracking-[-0.025em]
              text-[#F7F3EF]
              transition-all
              duration-700
              sm:text-[3.4rem]
              md:text-[4.5rem]
              lg:text-[5rem]
              ${classeEntrada(4)}
            `}
          >
            Leilão de Joias
            <br />
            e Pedras Preciosas
          </h1>

          {/* ANO */}
          <p
            className={`
              mt-7
              font-serif
              text-[2.8rem]
              font-normal
              leading-none
              text-[#C7A87A]
              transition-all
              duration-700
              md:text-[3.5rem]
              ${classeEntrada(5)}
            `}
          >
            2026
          </p>

          {/* LINHA */}
          <div
            className={`
              mt-10
              h-px
              bg-[#C7A87A]/60
              transition-all
              duration-700
              ${
                etapa >= 6
                  ? 'w-16 opacity-100'
                  : 'w-0 opacity-0'
              }
            `}
          />

          {/* CHAMADA PARA CATÁLOGO */}
          <a
            href="#catalogo"
            className={`
              group
              mt-7
              flex
              flex-col
              items-center
              gap-4
              transition-all
              duration-[900ms]
              ease-in-out
              ${classeEntrada(7)}
              ${
                etapa >= 7
                  ? pulso
                    ? 'scale-[1.035]'
                    : 'scale-100'
                  : ''
              }
            `}
          >
            <span
              className="
                text-[9px]
                font-medium
                uppercase
                tracking-[0.28em]
                text-[#F7F3EF]/70
                transition-colors
                duration-300
                group-hover:text-[#C7A87A]
                md:text-[10px]
              "
            >
              Conheça cada peça no catálogo
            </span>

            <span
              className="
                inline-flex
                h-10
                w-10
                items-center
                justify-center
                text-[1.6rem]
                text-[#C7A87A]
                transition-transform
                duration-500
                group-hover:translate-y-2
              "
              aria-hidden="true"
            >
              ↓
            </span>
          </a>
        </div>
      </section>
    </>
  );
}