type LeilaoFiltrosProps = {
  busca: string;
  onBuscaChange: (valor: string) => void;
  categoriaAtiva: string;
  onCategoriaChange: (categoria: string) => void;
  categorias: string[];
  quantidade: number;
  total: number;
};

export default function LeilaoFiltros({
  busca,
  onBuscaChange,
  categoriaAtiva,
  onCategoriaChange,
  categorias,
  quantidade,
  total,
}: LeilaoFiltrosProps) {
  return (
    <div
      className="
        border
        border-[#5A1017]/10
        bg-[#EFE7DF]/55
        p-6
        shadow-[0_20px_60px_rgba(79,23,32,0.04)]
        md:p-8
      "
    >
      <div
        className="
          grid
          gap-6
          lg:grid-cols-[1fr_auto]
          lg:items-end
        "
      >
        {/* BUSCA */}
        <div>
          <label
            htmlFor="busca-lotes"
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
            Buscar no catálogo
          </label>

          <div
            className="
              flex
              min-h-[56px]
              items-center
              border
              border-[#5A1017]/15
              bg-[#F7F3EF]
              px-5
              transition-colors
              duration-300
              focus-within:border-[#C7A87A]
            "
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="
                mr-4
                h-4
                w-4
                shrink-0
                text-[#8C692E]
              "
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>

            <input
              id="busca-lotes"
              type="search"
              value={busca}
              onChange={(event) =>
                onBuscaChange(event.target.value)
              }
              placeholder="Buscar por joia, pedra, marca ou lote..."
              className="
                w-full
                bg-transparent
                text-[13px]
                font-light
                text-[#4F1720]
                outline-none
                placeholder:text-[#755F61]/45
                md:text-[14px]
              "
            />
          </div>
        </div>

        {/* CONTADOR */}
        <div
          className="
            flex
            items-center
            gap-3
            lg:pb-[18px]
          "
        >
          <span
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
              text-[#755F61]/70
            "
          >
            Exibindo
          </span>

          <span
            className="
              font-serif
              text-[1.5rem]
              leading-none
              text-[#4F1720]
            "
          >
            {quantidade}
          </span>

          <span
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
              text-[#755F61]/70
            "
          >
            de {total}
          </span>
        </div>
      </div>

      {/* CATEGORIAS */}
      <div
        className="
          mt-7
          border-t
          border-[#5A1017]/10
          pt-6
        "
      >
        <p
          className="
            mb-4
            text-[9px]
            font-semibold
            uppercase
            tracking-[0.28em]
            text-[#8C692E]
          "
        >
          Filtrar por categoria
        </p>

        <div
          className="
            flex
            flex-wrap
            gap-2
          "
        >
          {categorias.map((categoria) => {
            const ativa =
              categoriaAtiva === categoria;

            return (
              <button
                key={categoria}
                type="button"
                onClick={() =>
                  onCategoriaChange(categoria)
                }
                className={`
                  min-h-[42px]
                  border
                  px-5
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.18em]
                  transition-all
                  duration-300

                  ${
                    ativa
                      ? `
                        border-[#5A1017]
                        bg-[#5A1017]
                        text-[#F7F3EF]
                      `
                      : `
                        border-[#5A1017]/15
                        bg-[#F7F3EF]/70
                        text-[#5F5050]
                        hover:border-[#C7A87A]
                        hover:text-[#8C692E]
                      `
                  }
                `}
              >
                {categoria}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}