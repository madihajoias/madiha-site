export default function LeiloesFinalCTA() {
  const whatsappUrl =
    "https://wa.me/5521993530012?text=Olá%2C%20tenho%20interesse%20no%20Último%20Leilão%20de%20Joias%20e%20Pedras%20Preciosas%20de%202026%20da%20Madiha%20Maison.%20Gostaria%20de%20receber%20orientações%20para%20participar.";

  const auctionUrl =
    "https://www.bastosleiloes.com.br/leilao.asp?Num=66208";

  return (
    <section
      id="contato"
      aria-labelledby="final-cta-title"
      className="
        relative
        overflow-hidden
        bg-[#EFE7DF]
        py-20
        text-[#4F1720]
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
          bg-[radial-gradient(circle_at_15%_15%,rgba(199,168,122,0.18),transparent_28%),radial-gradient(circle_at_85%_85%,rgba(90,16,23,0.06),transparent_30%)]
        "
      />

      {/* DETALHE VERTICAL */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-1/2
          top-0
          h-full
          w-px
          -translate-x-1/2
          bg-gradient-to-b
          from-transparent
          via-[#C7A87A]/15
          to-transparent
        "
      />

      <div
        className="
          relative
          z-10
          mx-auto
          w-full
          max-w-[90rem]
          px-6
          md:px-8
        "
      >
        <div
          className="
            mx-auto
            max-w-[1000px]
            text-center
          "
        >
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
            Último Leilão do Ano · Madiha Maison
          </p>

          <h2
            id="final-cta-title"
            className="
              font-serif
              text-[2.8rem]
              font-normal
              leading-[1.03]
              text-[#4F1720]
              sm:text-[3.5rem]
              md:text-[4.3rem]
              lg:text-[4.8rem]
            "
          >
            Interessado em participar
            <br />

            <span className="text-[#8C692E]">
              do leilão?
            </span>
          </h2>

          <p
            className="
              mx-auto
              mt-7
              max-w-[720px]
              text-[13px]
              font-light
              leading-7
              text-[#5F5050]
              md:text-[15px]
              md:leading-8
            "
          >
            Conheça os lotes selecionados pela Madiha Maison e participe do
            Último Leilão de Joias e Pedras Preciosas de 2026. Nossa equipe
            está disponível para orientar interessados e esclarecer dúvidas
            sobre as peças e o processo de participação.
          </p>

          {/* DADOS DO LEILÃO */}
          <div
            className="
              mx-auto
              mt-9
              flex
              max-w-[760px]
              flex-wrap
              items-center
              justify-center
              gap-x-6
              gap-y-3
              border-y
              border-[#5A1017]/10
              py-5
            "
          >
            <span
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#755F61]
              "
            >
              03 de dezembro de 2026
            </span>

            <span
              aria-hidden="true"
              className="
                hidden
                h-4
                w-px
                bg-[#C7A87A]/45
                sm:block
              "
            />

            <span
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#8C692E]
              "
            >
              233 lotes
            </span>

            <span
              aria-hidden="true"
              className="
                hidden
                h-4
                w-px
                bg-[#C7A87A]/45
                sm:block
              "
            />

            <span
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#755F61]
              "
            >
              Joias e Pedras Preciosas
            </span>
          </div>

          {/* BOTÕES */}
          <div
            className="
              mt-10
              flex
              flex-col
              items-center
              justify-center
              gap-4
              sm:flex-row
            "
          >
            <a
              href={auctionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                relative
                inline-flex
                min-h-[56px]
                min-w-[245px]
                items-center
                justify-center
                overflow-hidden
                border
                border-[#5A1017]
                bg-[#5A1017]
                px-9
                text-[10px]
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
              <span
                aria-hidden="true"
                className="
                  absolute
                  inset-0
                  animate-pulse
                  bg-white/[0.025]
                "
              />

              <span className="relative z-10">
                Acessar leilão oficial
              </span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex
                min-h-[56px]
                min-w-[245px]
                items-center
                justify-center
                border
                border-[#5A1017]/25
                bg-transparent
                px-9
                text-[10px]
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
              Falar com a Madiha
            </a>
          </div>

          {/* CATÁLOGO */}
          <div className="mt-7">
            <a
              href="/leilao-de-joias-2026/#catalogo"
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#755F61]/70
                transition-colors
                duration-300
                hover:text-[#8C692E]
              "
            >
              Ver catálogo com os 233 lotes →
            </a>
          </div>

          {/* FECHO */}
          <div
            className="
              mx-auto
              mt-12
              max-w-[760px]
              border-t
              border-[#5A1017]/10
              pt-8
            "
          >
            <p
              className="
                text-[9px]
                uppercase
                tracking-[0.2em]
                text-[#755F61]/65
              "
            >
              Madiha Maison · Alta Joalheria · Rio de Janeiro
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}