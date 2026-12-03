export default function LeiloesLocation() {
  const mapUrl =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3672.5923754482!2d-43.39869498874111!3d-23.00201224119506!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9bdbf2521f3707%3A0xa54921f2f3d36fd8!2sMadiha%20Maison!5e0!3m2!1spt-BR!2sbr!4v1791309377339!5m2!1spt-BR!2sbr";

  const directionsUrl =
    "https://www.google.com/maps/place/Madiha+Maison/@-23.0020122,-43.398695,17z/data=!3m1!4b1!4m6!3m5!1s0x9bdbf2521f3707:0xa54921f2f3d36fd8!8m2!3d-23.0020172!4d-43.3961147!16s%2Fg%2F11zz3zxm21?entry=ttu";

  const whatsappUrl =
    "https://wa.me/5521993530012?text=Olá%2C%20tenho%20interesse%20no%20Último%20Leilão%20de%20Joias%20e%20Pedras%20Preciosas%20de%202026%20da%20Madiha%20Maison.%20Gostaria%20de%20receber%20mais%20informações.";

  const auctionUrl =
    "https://www.bastosleiloes.com.br/leilao.asp?Num=66208";

  return (
    <section
      id="localizacao"
      aria-labelledby="auction-location-title"
      className="
        relative
        overflow-hidden
        bg-[#F2ECE6]
        py-16
        md:py-20
        lg:py-24
      "
    >
      {/* FUNDO EDITORIAL */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          bg-[radial-gradient(circle_at_10%_15%,rgba(199,168,122,0.10),transparent_28%),radial-gradient(circle_at_90%_85%,rgba(90,16,23,0.05),transparent_30%)]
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
        {/* BLOCO EDITORIAL — ATENDIMENTO */}
        <div
          className="
            relative
            mb-12
            overflow-hidden
            border
            border-[#5A1017]/10
            bg-[#F7F3EF]/80
            shadow-[0_25px_70px_rgba(79,23,32,0.045)]
          "
        >
          {/* LINHA DOURADA SUPERIOR */}
          <div
            aria-hidden="true"
            className="
              absolute
              left-0
              top-0
              h-px
              w-full
              bg-gradient-to-r
              from-[#C7A87A]/80
              via-[#C7A87A]/20
              to-transparent
            "
          />

          {/* LUZ DECORATIVA */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              right-[-110px]
              top-[-110px]
              h-[320px]
              w-[320px]
              rounded-full
              bg-[#C7A87A]/10
              blur-3xl
            "
          />

          <div
            className="
              relative
              z-10
              grid
              gap-10
              p-8
              md:p-10
              lg:grid-cols-[0.85fr_1.15fr]
              lg:gap-20
              lg:p-12
              xl:p-14
            "
          >
            {/* TÍTULO */}
            <div
              className="
                relative
                max-w-[560px]
                lg:border-r
                lg:border-[#5A1017]/10
                lg:pr-14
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
                Atendimento Madiha Maison
              </p>

              <h2
                id="auction-location-title"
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
                Fale com a Madiha
                <br />
                sobre o leilão
              </h2>

              {/* DETALHE */}
              <div
                aria-hidden="true"
                className="
                  mt-8
                  h-px
                  w-16
                  bg-[#C7A87A]
                "
              />
            </div>

            {/* CONTEÚDO */}
            <div
              className="
                max-w-[650px]
                lg:justify-self-end
              "
            >
              <p
                className="
                  text-[13px]
                  font-light
                  leading-7
                  text-[#5F5050]
                  md:text-[15px]
                  md:leading-8
                "
              >
                Interessados no Último Leilão de Joias e Pedras Preciosas de
                2026 podem falar diretamente com a equipe da Madiha Maison para
                receber informações sobre os lotes, esclarecer dúvidas sobre
                as peças e receber orientação sobre o processo de participação.
              </p>

              <p
                className="
                  mt-5
                  text-[13px]
                  font-light
                  leading-7
                  text-[#5F5050]
                  md:text-[15px]
                  md:leading-8
                "
              >
                O atendimento pode ser realizado de forma remota ou, mediante
                disponibilidade, em nosso escritório no Vogue Square, na Barra
                da Tijuca.
              </p>

              {/* CTAS */}
              <div
                className="
                  mt-8
                  flex
                  flex-col
                  gap-4
                  sm:flex-row
                "
              >
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex
                    min-h-[54px]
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
                  "
                >
                  Falar com a Madiha
                </a>

                <a
                  href={auctionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex
                    min-h-[54px]
                    items-center
                    justify-center
                    border
                    border-[#5A1017]/25
                    bg-transparent
                    px-8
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
                  Acessar leilão oficial
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* PEQUENA TRANSIÇÃO VISUAL */}
        <div
          className="
            mb-6
            flex
            items-center
            gap-4
          "
        >
          <p
            className="
              shrink-0
              text-[8px]
              font-semibold
              uppercase
              tracking-[0.3em]
              text-[#8C692E]
            "
          >
            Atendimento presencial
          </p>

          <div
            aria-hidden="true"
            className="
              h-px
              w-full
              bg-[#5A1017]/10
            "
          />
        </div>

        {/* MAPA + CARD */}
        <div
          className="
            grid
            overflow-hidden
            border
            border-[#5A1017]/12
            bg-[#F7F3EF]
            shadow-[0_30px_80px_rgba(79,23,32,0.06)]
            lg:grid-cols-[1.4fr_0.6fr]
          "
        >
          {/* MAPA */}
          <div
            className="
              relative
              min-h-[440px]
              w-full
              lg:min-h-[540px]
            "
          >
            <iframe
              src={mapUrl}
              title="Madiha Maison no Vogue Square"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="
                absolute
                inset-0
                h-full
                w-full
                border-0
              "
            />
          </div>

          {/* CARD VOGUE SQUARE */}
          <div
            className="
              relative
              flex
              flex-col
              justify-between
              overflow-hidden
              bg-[#EFE7DF]
              p-8
              md:p-10
              lg:p-11
            "
          >
            <div
              aria-hidden="true"
              className="
                absolute
                right-[-70px]
                top-[-70px]
                h-[210px]
                w-[210px]
                rounded-full
                bg-[#C7A87A]/15
                blur-3xl
              "
            />

            <div className="relative z-10">
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.3em]
                  text-[#8C692E]
                "
              >
                Madiha Maison
              </p>

              <h3
                className="
                  mt-5
                  font-serif
                  text-[2.15rem]
                  font-normal
                  leading-[1.02]
                  text-[#4F1720]
                  md:text-[2.6rem]
                "
              >
                Atendimento no
                <br />
                Vogue Square
              </h3>

              <p
                className="
                  mt-6
                  text-[13px]
                  font-light
                  leading-7
                  text-[#5F5050]
                "
              >
                Um ambiente reservado para interessados que desejam conversar
                com a equipe da Madiha Maison sobre as peças do leilão e
                receber orientação para participar.
              </p>

              <div
                className="
                  mt-8
                  border-t
                  border-[#5A1017]/12
                  pt-6
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.26em]
                    text-[#8C692E]
                  "
                >
                  Local
                </p>

                <p
                  className="
                    mt-3
                    font-serif
                    text-[1.5rem]
                    leading-tight
                    text-[#4F1720]
                  "
                >
                  Vogue Square
                </p>

                <p
                  className="
                    mt-2
                    text-[12px]
                    font-light
                    leading-6
                    text-[#5F5050]
                  "
                >
                  Barra da Tijuca · Rio de Janeiro
                </p>
              </div>

              <div
                className="
                  mt-6
                  border-t
                  border-[#5A1017]/12
                  pt-6
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.26em]
                    text-[#8C692E]
                  "
                >
                  Atendimento
                </p>

                <p
                  className="
                    mt-3
                    text-[12px]
                    font-light
                    leading-6
                    text-[#5F5050]
                  "
                >
                  Informações sobre os lotes e orientação aos interessados.
                </p>
              </div>
            </div>

            <div
              className="
                relative
                z-10
                mt-9
                flex
                flex-col
                gap-3
              "
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex
                  min-h-[52px]
                  w-full
                  items-center
                  justify-center
                  border
                  border-[#5A1017]
                  bg-[#5A1017]
                  px-6
                  text-center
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
                Falar com a Madiha
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex
                  min-h-[52px]
                  w-full
                  items-center
                  justify-center
                  border
                  border-[#5A1017]/25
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
                Como chegar
              </a>
            </div>
          </div>
        </div>

        {/* NOTA INFERIOR */}
        <div
          className="
            mt-7
            flex
            flex-col
            gap-2
            border-t
            border-[#5A1017]/10
            pt-6
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <p
            className="
              text-[9px]
              uppercase
              tracking-[0.18em]
              text-[#755F61]
            "
          >
            Madiha Maison · Alta Joalheria
          </p>

          <p
            className="
              text-[9px]
              uppercase
              tracking-[0.18em]
              text-[#755F61]/75
            "
          >
            Vogue Square · Barra da Tijuca · Rio de Janeiro
          </p>
        </div>
      </div>
    </section>
  );
}