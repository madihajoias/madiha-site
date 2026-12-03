'use client';

import { useMemo, useState } from 'react';

import produtosJson from '@/data/leilao-madiha-normalizado.json';

import LeilaoFiltros from './LeilaoFiltros';
import LoteCard from './LoteCard';

export type Lote = {
  lote: number;
  idBastos: string | number;
  titulo: string;
  descricao?: string;
  categoria: string;
  marca?: string | null;
  materiais?: string[] | string | null;
  pedras?: string[] | string | null;
  peso?: string | null;
  quilates?: string | null;
  medidas?: string | null;
  valorInicial?: string | null;
  imagemPrincipal: string;
  urlLeilao: string;
  mensagemWhatsApp?: string;
  urlWhatsApp?: string;
};

const produtos = produtosJson as Lote[];

const categorias = [
  'Todos',
  'Anéis',
  'Brincos',
  'Colares',
  'Pulseiras',
  'Correntes',
  'Pingentes',
  'Diamantes',
];

export default function LeilaoCatalogo() {
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] =
    useState('Todos');

  const lotesFiltrados = useMemo(() => {
    const termo = busca
      .trim()
      .toLocaleLowerCase('pt-BR');

    return produtos.filter((produto) => {
      const correspondeCategoria =
        categoriaAtiva === 'Todos' ||
        produto.categoria === categoriaAtiva;

      if (!correspondeCategoria) {
        return false;
      }

      if (!termo) {
        return true;
      }

      const materiais = Array.isArray(
        produto.materiais
      )
        ? produto.materiais.join(' ')
        : produto.materiais ?? '';

      const pedras = Array.isArray(produto.pedras)
        ? produto.pedras.join(' ')
        : produto.pedras ?? '';

      const conteudoPesquisavel = [
        produto.lote,
        produto.titulo,
        produto.descricao,
        produto.categoria,
        produto.marca,
        materiais,
        pedras,
        produto.peso,
        produto.quilates,
        produto.medidas,
        produto.valorInicial,
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('pt-BR');

      return conteudoPesquisavel.includes(termo);
    });
  }, [busca, categoriaAtiva]);

  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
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
          bg-[radial-gradient(circle_at_10%_12%,rgba(199,168,122,0.10),transparent_28%),radial-gradient(circle_at_90%_88%,rgba(90,16,23,0.04),transparent_30%)]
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
        {/* CABEÇALHO */}
        <div
          className="
            mb-12
            grid
            gap-8
            lg:grid-cols-[0.95fr_1.05fr]
            lg:items-end
            lg:gap-16
          "
        >
          <div>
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
              Catálogo do leilão
            </p>

            <h2
              id="catalogo-title"
              className="
                max-w-[680px]
                font-serif
                text-[2.8rem]
                font-normal
                leading-[1.04]
                text-[#4F1720]
                sm:text-[3.4rem]
                md:text-[4rem]
              "
            >
              233 lotes de joias
              <br />
              <span className="text-[#8C692E]">
                e pedras preciosas
              </span>
            </h2>
          </div>

          <div
            className="
              max-w-[620px]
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
              Explore a seleção apresentada pela
              Madiha Maison. Utilize a busca ou filtre
              por categoria para localizar peças de seu
              interesse e consultar os detalhes de cada
              lote.
            </p>
          </div>
        </div>

        {/* FILTROS */}
        <LeilaoFiltros
          busca={busca}
          onBuscaChange={setBusca}
          categoriaAtiva={categoriaAtiva}
          onCategoriaChange={setCategoriaAtiva}
          categorias={categorias}
          quantidade={lotesFiltrados.length}
          total={produtos.length}
        />

        {/* CONTADOR */}
        <div
          className="
            mt-8
            flex
            items-center
            justify-between
            gap-6
            border-b
            border-[#5A1017]/10
            pb-5
          "
        >
          <p
            className="
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.22em]
              text-[#755F61]
            "
          >
            {lotesFiltrados.length === produtos.length
              ? `${produtos.length} lotes disponíveis`
              : `${lotesFiltrados.length} ${
                  lotesFiltrados.length === 1
                    ? 'lote encontrado'
                    : 'lotes encontrados'
                }`}
          </p>

          {(busca ||
            categoriaAtiva !== 'Todos') && (
            <button
              type="button"
              onClick={() => {
                setBusca('');
                setCategoriaAtiva('Todos');
              }}
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.18em]
                text-[#8C692E]
                transition-opacity
                duration-300
                hover:opacity-60
              "
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* GRADE */}
        {lotesFiltrados.length > 0 ? (
          <div
            className="
              mt-10
              grid
              grid-cols-1
              gap-x-6
              gap-y-10
              sm:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
            "
          >
            {lotesFiltrados.map((produto) => (
              <LoteCard
                key={produto.lote}
                lote={produto}
              />
            ))}
          </div>
        ) : (
          <div
            className="
              mt-16
              border
              border-[#5A1017]/10
              bg-[#EFE7DF]/55
              px-8
              py-16
              text-center
            "
          >
            <p
              className="
                font-serif
                text-[2rem]
                text-[#4F1720]
              "
            >
              Nenhum lote encontrado
            </p>

            <p
              className="
                mx-auto
                mt-4
                max-w-[520px]
                text-[13px]
                font-light
                leading-7
                text-[#5F5050]
              "
            >
              Tente pesquisar outro termo ou
              selecione uma categoria diferente.
            </p>

            <button
              type="button"
              onClick={() => {
                setBusca('');
                setCategoriaAtiva('Todos');
              }}
              className="
                mt-7
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.22em]
                text-[#8C692E]
              "
            >
              Ver todos os lotes →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}