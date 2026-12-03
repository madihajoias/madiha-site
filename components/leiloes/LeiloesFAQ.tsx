'use client';

import { useState } from 'react';

const faqs = [
  {
    question: 'Como funcionam os leilões da Madiha Maison?',
    answer:
      'A Madiha Maison apresenta seleções de joias, diamantes, pedras preciosas e peças de alta joalheria em eventos de leilão. Os interessados podem conhecer os lotes, receber informações sobre as peças e contar com orientação da equipe Madiha Maison durante o processo de participação.',
  },
  {
    question: 'Como posso participar de um leilão?',
    answer:
      'Para participar, o interessado deve realizar o cadastro e a habilitação na plataforma responsável pelo leilão. Após a aprovação, é possível acompanhar o evento e realizar lances conforme as condições estabelecidas.\n\nA equipe da Madiha Maison está disponível para orientar os interessados durante esse processo.',
  },
  {
    question: 'Onde posso ver as peças disponíveis?',
    answer:
      'As peças do leilão atual podem ser consultadas no catálogo apresentado pela Madiha Maison. Cada lote reúne informações sobre a joia e permite ao interessado conhecer a seleção antes de acessar a plataforma oficial do leilão.',
  },
  {
    question: 'A Madiha Maison realiza os lances?',
    answer:
      'Não. Os lances são realizados diretamente pelo participante na plataforma oficial responsável pelo leilão. A Madiha Maison oferece informações sobre as peças e orientação aos interessados, mas não realiza lances em nome do participante.',
  },
  {
    question: 'Posso falar com a Madiha Maison antes de participar?',
    answer:
      'Sim. Interessados podem entrar em contato diretamente com a equipe da Madiha Maison para esclarecer dúvidas sobre as peças, os lotes e o processo de participação no leilão.',
  },
  {
    question: 'Os leilões são realizados presencialmente ou online?',
    answer:
      'A participação e os lances são realizados por meio da plataforma oficial do leilão. A Madiha Maison também oferece atendimento aos interessados, inclusive presencialmente mediante disponibilidade.',
  },
  {
    question: 'É possível receber atendimento presencial no Vogue Square?',
    answer:
      'Sim. Mediante disponibilidade, a Madiha Maison oferece atendimento em seu escritório no Vogue Square, na Barra da Tijuca, Rio de Janeiro. O atendimento pode incluir informações sobre as peças e orientação sobre o processo de participação.',
  },
  {
    question: 'Onde encontro os leilões anteriores da Madiha Maison?',
    answer:
      'Os principais leilões realizados pela Madiha Maison permanecem apresentados em nosso site como parte de nosso histórico. Entre eles está o leilão do Diamante Natural de 8,06 ct, realizado em outubro de 2026.',
  },
];

export default function LeiloesFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggleFaq(index: number) {
    setOpenIndex(openIndex === index ? null : index);
  }

  return (
    <section
      id="faq"
      aria-labelledby="auction-faq-title"
      className="
        relative
        overflow-hidden
        bg-[#F2ECE6]
        py-20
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
          bg-[radial-gradient(circle_at_85%_12%,rgba(199,168,122,0.10),transparent_28%),radial-gradient(circle_at_8%_88%,rgba(90,16,23,0.05),transparent_30%)]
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
          gap-12
          px-6
          md:px-8
          lg:grid-cols-[0.72fr_1.28fr]
          lg:gap-20
        "
      >
        {/* TÍTULO */}
        <div className="max-w-[500px]">
          <p
            className="
              mb-5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.34em]
              text-[#8C692E]
              md:text-[10px]
            "
          >
            Perguntas frequentes
          </p>

          <h2
            id="auction-faq-title"
            className="
              font-serif
              text-[2.8rem]
              font-normal
              leading-[1.04]
              text-[#4F1720]
              sm:text-[3.4rem]
              md:text-[4rem]
            "
          >
            Informações sobre
            <br />
            nossos leilões
          </h2>

          <p
            className="
              mt-7
              max-w-[470px]
              text-[13px]
              font-light
              leading-7
              text-[#5F5050]
              md:text-[15px]
              md:leading-8
            "
          >
            Reunimos as principais informações para quem deseja conhecer,
            acompanhar ou participar dos leilões promovidos pela Madiha Maison.
          </p>

          {/* DETALHE DECORATIVO */}
          <div
            aria-hidden="true"
            className="
              mt-9
              h-px
              w-20
              bg-[#C7A87A]
            "
          />
        </div>

        {/* ACCORDION */}
        <div
          className="
            border-t
            border-[#5A1017]/12
          "
        >
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <article
                key={faq.question}
                className="
                  border-b
                  border-[#5A1017]/12
                "
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  aria-expanded={isOpen}
                  className="
                    flex
                    w-full
                    items-center
                    justify-between
                    gap-8
                    py-7
                    text-left
                    md:py-8
                  "
                >
                  <span
                    className="
                      max-w-[760px]
                      font-serif
                      text-[1.35rem]
                      font-normal
                      leading-[1.3]
                      text-[#4F1720]
                      md:text-[1.55rem]
                    "
                  >
                    {faq.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      border
                      border-[#5A1017]/18
                      text-[1.2rem]
                      font-light
                      text-[#8C692E]
                      transition-all
                      duration-300
                      ${
                        isOpen
                          ? 'rotate-0 border-[#C7A87A]/60'
                          : 'rotate-0'
                      }
                    `}
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <div
                  className={`
                    grid
                    transition-all
                    duration-300
                    ease-out
                    ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }
                  `}
                >
                  <div className="overflow-hidden">
                    <p
                      className="
                        max-w-[760px]
                        whitespace-pre-line
                        pb-8
                        pr-12
                        text-[13px]
                        font-light
                        leading-7
                        text-[#5F5050]
                        md:text-[14px]
                        md:leading-8
                      "
                    >
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}