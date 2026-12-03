import Image from "next/image";

export default function LeiloesInstagram() {
  const instagramUrl = "https://www.instagram.com/madihamaison";

  const whatsappUrl =
    "https://wa.me/5521993530012?text=Olá%2C%20tenho%20interesse%20no%20Último%20Leilão%20de%20Joias%20e%20Pedras%20Preciosas%20de%202026%20da%20Madiha%20Maison.%20Gostaria%20de%20receber%20mais%20informações.";

  const instagramImages = [
    {
      src: "/instagram-madiha-01.webp",
      alt: "Publicação da Madiha Maison no Instagram",
    },
    {
      src: "/instagram-madiha-02.webp",
      alt: "Joias da Madiha Maison no Instagram",
    },
    {
      src: "/instagram-madiha-03.webp",
      alt: "Publicação oficial da Madiha Maison",
    },
  ];

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-title"
      className="
        relative
        overflow-hidden
        bg-[#F7F3EF]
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
          bg-[radial-gradient(circle_at_12%_20%,rgba(199,168,122,0.10),transparent_28%),radial-gradient(circle_at_88%_80%,rgba(90,16,23,0.05),transparent_30%)]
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
          gap-10
          px-6
          md:px-8
          lg:grid-cols-[0.95fr_1.05fr]
          lg:items-center
          lg:gap-20
        "
      >
        {/* TEXTO */}
        <div className="max-w-[620px]">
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
            Instagram Madiha Maison
          </p>

          <h2
            id="instagram-title"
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
            Acompanhe os leilões
            <br />
            também pelo Instagram
          </h2>

          <p
            className="
              mt-7
              max-w-[590px]
              text-[13px]
              font-light
              leading-7
              text-[#5F5050]
              md:text-[15px]
              md:leading-8
            "
          >
            Acompanhe a Madiha Maison pelo Instagram e descubra peças em
            destaque, novidades, bastidores e informações sobre nossos leilões
            de joias e pedras preciosas.
          </p>

          <p
            className="
              mt-5
              max-w-[590px]
              text-[13px]
              font-light
              leading-7
              text-[#5F5050]
              md:text-[15px]
              md:leading-8
            "
          >
            O perfil oficial também é um canal para acompanhar as novidades da
            maison e conhecer de perto algumas das joias selecionadas para
            nossos eventos.
          </p>

          <div
            className="
              mt-9
              flex
              flex-col
              gap-4
              sm:flex-row
            "
          >
            <a
              href={instagramUrl}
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
              Ver Instagram
            </a>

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
              Falar com a Madiha
            </a>
          </div>
        </div>

        {/* CARD INSTAGRAM */}
        <div
          className="
            relative
            overflow-hidden
            border
            border-[#5A1017]/12
            bg-[#EFE7DF]
            p-8
            shadow-[0_30px_70px_rgba(79,23,32,0.06)]
            md:p-10
            lg:p-12
          "
        >
          {/* LUZ */}
          <div
            aria-hidden="true"
            className="
              absolute
              right-[-70px]
              top-[-70px]
              h-[220px]
              w-[220px]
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
                tracking-[0.28em]
                text-[#8C692E]
              "
            >
              Perfil oficial
            </p>

            <p
              className="
                mt-5
                font-serif
                text-[2.2rem]
                leading-tight
                text-[#4F1720]
                md:text-[2.8rem]
              "
            >
              @madihamaison
            </p>

            <p
              className="
                mt-6
                max-w-[470px]
                text-[13px]
                font-light
                leading-7
                text-[#5F5050]
              "
            >
              Joias, alta joalheria, novidades da maison e os principais
              momentos dos leilões Madiha Maison.
            </p>

            {/* IMAGENS */}
            <div
              className="
                mt-9
                grid
                grid-cols-3
                gap-3
              "
            >
              {instagramImages.map((image) => (
                <a
                  key={image.src}
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Abrir Instagram da Madiha Maison"
                  className="
                    group
                    relative
                    aspect-square
                    overflow-hidden
                    border
                    border-[#5A1017]/10
                    bg-[#F7F3EF]/70
                  "
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 768px) 30vw, 200px"
                    className="
                      object-cover
                      object-center
                      transition-transform
                      duration-500
                      ease-out
                      group-hover:scale-105
                    "
                  />

                  {/* HOVER EDITORIAL */}
                  <div
                    aria-hidden="true"
                    className="
                      absolute
                      inset-0
                      bg-[#4F1720]/0
                      transition-colors
                      duration-500
                      group-hover:bg-[#4F1720]/10
                    "
                  />
                </a>
              ))}
            </div>

            <div
              className="
                mt-5
                flex
                items-center
                justify-between
                gap-4
                border-t
                border-[#5A1017]/10
                pt-5
              "
            >
              <p
                className="
                  text-[8px]
                  uppercase
                  tracking-[0.18em]
                  text-[#755F61]/65
                "
              >
                Madiha Maison no Instagram
              </p>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.18em]
                  text-[#8C692E]
                  transition-opacity
                  hover:opacity-60
                "
              >
                Ver perfil →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}