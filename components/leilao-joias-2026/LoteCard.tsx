'use client';

import Image from 'next/image';
import { useState } from 'react';

import type { Lote } from './LeilaoCatalogo';
import LanceModal from './LanceModal';

type LoteCardProps = {
  lote: Lote;
};

function normalizarTitulo(titulo: string) {
  const texto = titulo
    .trim()
    .toLocaleLowerCase('pt-BR');

  return texto.replace(
    /(^\p{L}|[.!?]\s+\p{L})/gu,
    (letra) =>
      letra.toLocaleUpperCase('pt-BR')
  );
}

export default function LoteCard({
  lote,
}: LoteCardProps) {
  const [modalAberto, setModalAberto] =
    useState(false);

  const detalhes = [
    lote.categoria,
    lote.peso,
    lote.quilates,
  ].filter(Boolean);

  const tituloNormalizado =
    normalizarTitulo(lote.titulo);

  return (
    <>
      <article
        className="
          group
          flex
          h-full
          flex-col
          overflow-hidden
          border
          border-[#5A1017]/10
          bg-[#F2ECE6]
          shadow-[0_20px_55px_rgba(79,23,32,0.045)]
          transition-all
          duration-500
          hover:-translate-y-1
          hover:border-[#C7A87A]/45
          hover:shadow-[0_30px_75px_rgba(79,23,32,0.09)]
        "
      >
        {/* IMAGEM */}
        <div
          className="
            relative
            aspect-square
            overflow-hidden
            bg-[#EAE0D7]
          "
        >
          <Image
            src={lote.imagemPrincipal}
            alt={`${tituloNormalizado} - Lote ${lote.lote}`}
            fill
            sizes="
              (max-width: 640px) 100vw,
              (max-width: 1024px) 50vw,
              (max-width: 1280px) 33vw,
              25vw
            "
            className="
              object-cover
              object-center
              transition-transform
              duration-700
              ease-out
              group-hover:scale-[1.035]
            "
          />

          {/* OVERLAY SUPERIOR */}
          <div
            className="
              absolute
              inset-x-0
              top-0
              flex
              items-start
              justify-between
              gap-4
              p-4
            "
          >
            <span
              className="
                inline-flex
                min-h-[32px]
                items-center
                justify-center
                bg-[#5A1017]
                px-4
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#F7F3EF]
              "
            >
              Lote {lote.lote}
            </span>

            {lote.categoria && (
              <span
                className="
                  inline-flex
                  min-h-[32px]
                  items-center
                  justify-center
                  border
                  border-white/30
                  bg-[#F7F3EF]/90
                  px-3
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.18em]
                  text-[#4F1720]
                  backdrop-blur-sm
                "
              >
                {lote.categoria}
              </span>
            )}
          </div>

          {/* DEGRADÊ INFERIOR */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-x-0
              bottom-0
              h-24
              bg-gradient-to-t
              from-[#321116]/20
              to-transparent
            "
          />
        </div>

        {/* CONTEÚDO */}
        <div
          className="
            flex
            flex-1
            flex-col
            p-6
          "
        >
          <div className="flex-1">
            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.24em]
                text-[#8C692E]
              "
            >
              Madiha Maison
            </p>

            {/* TÍTULO */}
            <h3
              className="
                mt-3
                line-clamp-3
                font-[Georgia]
                text-[1.22rem]
                font-normal
                leading-[1.34]
                tracking-[-0.01em]
                text-[#4F1720]
                transition-colors
                duration-300
                group-hover:text-[#5A1017]
              "
            >
              {tituloNormalizado}
            </h3>

            {/* DETALHES */}
            {detalhes.length > 0 && (
              <div
                className="
                  mt-5
                  flex
                  flex-wrap
                  gap-x-3
                  gap-y-2
                "
              >
                {detalhes.map(
                  (detalhe, index) => (
                    <span
                      key={`${detalhe}-${index}`}
                      className="
                        text-[8px]
                        font-medium
                        uppercase
                        tracking-[0.16em]
                        text-[#755F61]/70
                      "
                    >
                      {detalhe}
                    </span>
                  )
                )}
              </div>
            )}

            {/* DESCRIÇÃO */}
            {lote.descricao && (
              <p
                className="
                  mt-5
                  line-clamp-3
                  text-[12px]
                  font-light
                  leading-6
                  text-[#5F5050]
                "
              >
                {lote.descricao}
              </p>
            )}

            {/* VALOR INICIAL */}
            {lote.valorInicial && (
              <div
                className="
                  mt-6
                  border-t
                  border-[#5A1017]/10
                  pt-5
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.2em]
                    text-[#8C692E]
                  "
                >
                  Valor inicial
                </p>

                <p
                  className="
                    mt-2
                    font-[Georgia]
                    text-[1.65rem]
                    font-normal
                    leading-none
                    tracking-[-0.01em]
                    text-[#4F1720]
                  "
                >
                  {lote.valorInicial}
                </p>
              </div>
            )}
          </div>

          {/* AÇÕES */}
          <div
            className="
              mt-6
              border-t
              border-[#5A1017]/10
              pt-5
            "
          >
            <div className="grid gap-3">
              <button
                type="button"
                onClick={() =>
                  setModalAberto(true)
                }
                className="
                  inline-flex
                  min-h-[50px]
                  w-full
                  items-center
                  justify-center
                  border
                  border-[#5A1017]
                  bg-[#5A1017]
                  px-6
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.22em]
                  text-[#F7F3EF]
                  transition-all
                  duration-300
                  hover:border-[#761722]
                  hover:bg-[#761722]
                "
              >
                Dar lance
              </button>

              <a
                href={lote.urlLeilao}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex
                  min-h-[50px]
                  w-full
                  items-center
                  justify-center
                  border
                  border-[#5A1017]/20
                  bg-transparent
                  px-6
                  text-center
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.22em]
                  text-[#4F1720]
                  transition-all
                  duration-300
                  hover:border-[#C7A87A]
                  hover:text-[#8C692E]
                "
              >
                Participar do leilão
              </a>
            </div>

            <p
              className="
                mt-4
                text-center
                text-[8px]
                uppercase
                tracking-[0.16em]
                text-[#755F61]/50
              "
            >
              Lance oficial pela plataforma do leilão
            </p>
          </div>
        </div>
      </article>

      <LanceModal
        lote={lote}
        aberto={modalAberto}
        onClose={() =>
          setModalAberto(false)
        }
      />
    </>
  );
}