import Image from 'next/image';
import Link from 'next/link';

export default function LeiloesRealizados() {
  return (
    <section
      id="leiloes-realizados"
      aria-labelledby="leiloes-realizados-title"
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
          bg-[radial-gradient(circle_at_18%_25%,rgba(199,168,122,0.10),transparent_30%),radial-gradient(circle_at_86%_78%,rgba(90,16,23,0.06),transparent_30%)]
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
        {/* BLOCO PRINCIPAL */}
        <div
          className="
            grid
            gap-12
            lg:grid-cols-[1.05fr_0.95fr]
            lg:items-center
            lg:gap-20
          "
        >
          {/* IMAGEM */}
          <div
            className="
              relative
              min-h-[500px]
              overflow-hidden
              border
              border-[#5A1017]/10
              bg-[#F7F3EF]
              shadow-[0_30px_70px_rgba(79,23,32,0.07)]
              md:min-h-[620px]
            "
          >
            <Image
              src="/leilao-diamante-natural-806ct-2026.webp"
              alt="Diamante Natural de 8,06 ct da Madiha Maison, apresentado em leilão em 2026"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 55vw, 620px"
              className="object-cover object-center"
            />

            <div
              aria-hidden="true"
              className="
                absolute
                inset-0
                bg-gradient-to-t
                from-black/20
                via-transparent
                to-transparent
              "
            />

            {/* LEGENDA SOBRE A IMAGEM */}
            <div
              className="
                absolute
                bottom-6
                left-6
                border
                border-white/20
                bg-black/20
                px-5
                py-4
                backdrop-blur-md
              "
            >
              <p
                className="
                  text-[8px]
                  font-semibold
                  uppercase
                  tracking-[0.25em]
                  text-white/80
                "
              >
                Leilão realizado
              </p>

              <p
                className="
                  mt-2
                  font-serif
                  text-[1.2rem]
                  text-white
                "
              >
                Diamante Natural 8,06 ct
              </p>
            </div>
          </div>

          {/* CONTEÚDO */}
          <div className="max-w-[610px]">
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
              Um marco da Madiha Maison
            </p>

            <h2
              id="leiloes-realizados-title"
              className="
                font-serif
                text-[2.8rem]
                font-normal
                leading-[1.03]
                text-[#4F1720]
                sm:text-[3.4rem]
                md:text-[4.1rem]
              "
            >
              O leilão do diamante
              <br />
              <span className="text-[#8C692E]">
                foi um sucesso
              </span>
            </h2>

            <p
              className="
                mt-7
                text-[13px]
                font-light
                leading-7
                text-[#5F5050]
                md:text-[15px]
                md:leading-8
              "
            >
              Em 7 de outubro de 2026, a Madiha Maison apresentou em leilão
              um Diamante Natural de 8,06 ct, uma joia de características
              excepcionais que marcou o calendário da maison naquele ano.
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
              O evento teve destaque e repercussão, consolidando um momento
              importante para a Madiha Maison no universo da alta joalheria
              e ampliando a visibilidade de seus leilões.
            </p>

            <div
              className="
                mt-9
                border-l
                border-[#C7A87A]
                pl-6
              "
            >
              <p
                className="
                  font-serif
                  text-[1.55rem]
                  leading-[1.35]
                  text-[#4F1720]
                  md:text-[1.9rem]
                "
              >
                Uma joia singular, um leilão de destaque e repercussão na imprensa.
              </p>
            </div>

            {/* STATUS */}
            <div
              className="
                mt-9
                grid
                gap-4
                sm:grid-cols-2
              "
            >
              <div
                className="
                  border
                  border-[#5A1017]/12
                  bg-[#F7F3EF]/60
                  p-5
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.25em]
                    text-[#8C692E]
                  "
                >
                  Status
                </p>

                <p
                  className="
                    mt-3
                    font-serif
                    text-[1.35rem]
                    text-[#4F1720]
                  "
                >
                  Leilão encerrado
                </p>
              </div>

              <div
                className="
                  border
                  border-[#5A1017]/12
                  bg-[#F7F3EF]/60
                  p-5
                "
              >
                <p
                  className="
                    text-[8px]
                    font-semibold
                    uppercase
                    tracking-[0.25em]
                    text-[#8C692E]
                  "
                >
                  Data
                </p>

                <p
                  className="
                    mt-3
                    font-serif
                    text-[1.35rem]
                    text-[#4F1720]
                  "
                >
                  07 de outubro de 2026
                </p>
              </div>
            </div>

            {/* CTA */}
            <div
              className="
                mt-9
                flex
                flex-col
                gap-4
                sm:flex-row
              "
            >
              <Link
                href="/leilao-de-diamante-no-rio-de-janeiro/"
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
                Conhecer a história
              </Link>

              <a
                href="#imprensa"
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
                Ver destaque na imprensa
              </a>
            </div>
          </div>
        </div>

        {/* FICHA TÉCNICA */}
        <div
          className="
            mt-16
            border-t
            border-[#5A1017]/12
            pt-12
          "
        >
          <div
            className="
              grid
              gap-10
              lg:grid-cols-[0.75fr_1.25fr]
              lg:items-start
            "
          >
            <div>
              <p
                className="
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.3em]
                  text-[#8C692E]
                "
              >
                Ficha técnica
              </p>

              <h3
                className="
                  mt-4
                  font-serif
                  text-[2rem]
                  leading-tight
                  text-[#4F1720]
                  md:text-[2.5rem]
                "
              >
                Dados do
                <br />
                diamante
              </h3>
            </div>

            <div
              className="
                grid
                border
                border-[#5A1017]/12
                bg-[#F7F3EF]/55
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              <TechnicalItem label="Peso" value="8,06 ct" />
              <TechnicalItem label="Lapidação" value="Esmeralda / Emerald Cut" />
              <TechnicalItem label="Pureza" value="VS2" />
              <TechnicalItem label="Cor" value="M" />
              <TechnicalItem label="Medidas" value="14,07 × 9,78 × 6,09 mm" />
              <TechnicalItem label="Fluorescência" value="Inerte" />
            </div>
          </div>
        </div>

        {/* CERTIFICAÇÃO */}
        <div
          className="
            mt-14
            grid
            gap-8
            border-t
            border-[#5A1017]/12
            pt-12
            lg:grid-cols-[0.9fr_1.1fr]
            lg:items-center
          "
        >
          <div>
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-[#8C692E]
              "
            >
              Certificação gemológica
            </p>

            <h3
              className="
                mt-4
                font-serif
                text-[2rem]
                leading-tight
                text-[#4F1720]
                md:text-[2.5rem]
              "
            >
              Características técnicas documentadas
            </h3>
          </div>

          <p
            className="
              max-w-[680px]
              text-[13px]
              font-light
              leading-7
              text-[#5F5050]
              md:text-[15px]
              md:leading-8
            "
          >
            O diamante possui certificação gemológica com registro de peso,
            lapidação, medidas, cor, pureza, proporções e fluorescência,
            preservando a documentação técnica de uma das peças mais
            emblemáticas apresentadas pela Madiha Maison em 2026.
          </p>
        </div>
      </div>
    </section>
  );
}

function TechnicalItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        min-h-[145px]
        border-b
        border-r
        border-[#5A1017]/10
        p-6
        sm:p-7
      "
    >
      <p
        className="
          text-[8px]
          font-semibold
          uppercase
          tracking-[0.25em]
          text-[#8C692E]
        "
      >
        {label}
      </p>

      <p
        className="
          mt-4
          font-serif
          text-[1.45rem]
          leading-tight
          text-[#4F1720]
        "
      >
        {value}
      </p>
    </div>
  );
}