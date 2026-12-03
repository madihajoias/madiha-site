'use client';

import { useEffect, useState } from 'react';

import type { Lote } from './LeilaoCatalogo';

type LanceModalProps = {
  lote: Lote;
  aberto: boolean;
  onClose: () => void;
};

function formatarMoeda(valor: string) {
  const numeros = valor.replace(/\D/g, '');

  if (!numeros) {
    return '';
  }

  const numero = Number(numeros) / 100;

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function LanceModal({
  lote,
  aberto,
  onClose,
}: LanceModalProps) {
  const [valor, setValor] = useState('');

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const overflowAnterior =
      document.body.style.overflow;

    document.body.style.overflow =
      'hidden';

    const fecharComEsc = (
      event: KeyboardEvent
    ) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener(
      'keydown',
      fecharComEsc
    );

    return () => {
      document.body.style.overflow =
        overflowAnterior;

      window.removeEventListener(
        'keydown',
        fecharComEsc
      );
    };
  }, [aberto, onClose]);

  if (!aberto) {
    return null;
  }

  const enviarLance = () => {
    if (!valor) {
      return;
    }

    const mensagem = [
      'Olá, Madiha Maison.',
      '',
      `Tenho interesse no Lote ${lote.lote} do Último Leilão de Joias e Pedras Preciosas de 2026.`,
      '',
      `Peça: ${lote.titulo}`,
      `Lote: ${lote.lote}`,
      lote.categoria
        ? `Categoria: ${lote.categoria}`
        : null,
      lote.peso
        ? `Peso: ${lote.peso}`
        : null,
      lote.quilates
        ? `Quilates: ${lote.quilates}`
        : null,
      '',
      `Valor informado: ${valor}`,
      '',
      'Gostaria de receber orientação para realizar meu lance.',
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/5521993530012?text=${encodeURIComponent(
      mensagem
    )}`;

    window.open(
      url,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`lance-title-${lote.lote}`}
      className="
        fixed
        inset-0
        z-[200]
        flex
        items-center
        justify-center
        px-4
        py-8
      "
    >
      {/* FUNDO */}
      <button
        type="button"
        aria-label="Fechar janela de lance"
        onClick={onClose}
        className="
          absolute
          inset-0
          cursor-default
          border-0
          bg-[#271417]/70
          backdrop-blur-[4px]
        "
      />

      {/* MODAL */}
      <div
        className="
          relative
          z-10
          w-full
          max-w-[560px]
          overflow-hidden
          border
          border-[#C7A87A]/30
          bg-[#F7F3EF]
          shadow-[0_35px_100px_rgba(35,15,18,0.28)]
        "
      >
        {/* LINHA DOURADA */}
        <div
          aria-hidden="true"
          className="
            absolute
            left-0
            top-0
            h-px
            w-full
            bg-gradient-to-r
            from-[#C7A87A]
            via-[#C7A87A]/35
            to-transparent
          "
        />

        {/* LUZ */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            right-[-100px]
            top-[-100px]
            h-[260px]
            w-[260px]
            rounded-full
            bg-[#C7A87A]/12
            blur-3xl
          "
        />

        <div
          className="
            relative
            z-10
            p-7
            sm:p-9
            md:p-10
          "
        >
          {/* CABEÇALHO */}
          <div
            className="
              flex
              items-start
              justify-between
              gap-6
            "
          >
            <div>
              <p
                className="
                  mb-4
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.3em]
                  text-[#8C692E]
                "
              >
                Interesse no lote
              </p>

              <h2
                id={`lance-title-${lote.lote}`}
                className="
                  font-serif
                  text-[2rem]
                  font-normal
                  leading-[1.08]
                  text-[#4F1720]
                  sm:text-[2.4rem]
                "
              >
                Informe o valor
                <br />
                do seu lance
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                border
                border-[#5A1017]/15
                bg-transparent
                text-[1.3rem]
                font-light
                text-[#4F1720]
                transition-colors
                duration-300
                hover:border-[#C7A87A]
                hover:text-[#8C692E]
              "
            >
              ×
            </button>
          </div>

          {/* INFORMAÇÕES DO LOTE */}
          <div
            className="
              mt-8
              border-y
              border-[#5A1017]/10
              py-5
            "
          >
            <p
              className="
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.24em]
                text-[#8C692E]
              "
            >
              Lote {lote.lote}
            </p>

            <p
              className="
                mt-2
                font-serif
                text-[1.35rem]
                leading-[1.3]
                text-[#4F1720]
              "
            >
              {lote.titulo}
            </p>

            <div
              className="
                mt-3
                flex
                flex-wrap
                gap-x-4
                gap-y-1
              "
            >
              {lote.categoria && (
                <span
                  className="
                    text-[9px]
                    uppercase
                    tracking-[0.16em]
                    text-[#755F61]/70
                  "
                >
                  {lote.categoria}
                </span>
              )}

              {lote.peso && (
                <span
                  className="
                    text-[9px]
                    uppercase
                    tracking-[0.16em]
                    text-[#755F61]/70
                  "
                >
                  {lote.peso}
                </span>
              )}

              {lote.quilates && (
                <span
                  className="
                    text-[9px]
                    uppercase
                    tracking-[0.16em]
                    text-[#755F61]/70
                  "
                >
                  {lote.quilates}
                </span>
              )}
            </div>
          </div>

          {/* CAMPO */}
          <div className="mt-8">
            <label
              htmlFor={`valor-lance-${lote.lote}`}
              className="
                mb-3
                block
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.28em]
                text-[#8C692E]
              "
            >
              Valor pretendido
            </label>

            <div
              className="
                flex
                min-h-[64px]
                items-center
                border
                border-[#5A1017]/18
                bg-white/45
                px-5
                transition-colors
                duration-300
                focus-within:border-[#C7A87A]
              "
            >
              <input
                id={`valor-lance-${lote.lote}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={valor}
                onChange={(event) =>
                  setValor(
                    formatarMoeda(
                      event.target.value
                    )
                  )
                }
                placeholder="R$ 0,00"
                className="
                  w-full
                  bg-transparent
                  font-serif
                  text-[1.65rem]
                  text-[#4F1720]
                  outline-none
                  placeholder:text-[#755F61]/30
                "
              />
            </div>
          </div>

          {/* BOTÃO */}
          <button
            type="button"
            disabled={!valor}
            onClick={enviarLance}
            className="
              mt-6
              inline-flex
              min-h-[56px]
              w-full
              items-center
              justify-center
              border
              border-[#5A1017]
              bg-[#5A1017]
              px-8
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.22em]
              text-[#F7F3EF]
              transition-all
              duration-300
              hover:border-[#761722]
              hover:bg-[#761722]
              disabled:cursor-not-allowed
              disabled:border-[#5A1017]/20
              disabled:bg-[#5A1017]/20
              disabled:text-[#5A1017]/40
            "
          >
            Enviar para a Madiha
          </button>

          {/* AVISO */}
          <div
            className="
              mt-6
              border-l
              border-[#C7A87A]
              pl-4
            "
          >
            <p
              className="
                text-[10px]
                font-light
                leading-5
                text-[#755F61]
              "
            >
              O valor enviado à Madiha Maison demonstra
              seu interesse no lote e permite que nossa
              equipe identifique imediatamente a peça e
              o valor informado.
            </p>

            <p
              className="
                mt-2
                text-[10px]
                font-light
                leading-5
                text-[#755F61]
              "
            >
              O lance oficial deverá ser realizado na
              plataforma responsável pelo leilão.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}