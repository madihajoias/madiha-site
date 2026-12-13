import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type LotesPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    filtro?: string;
  }>;
};

export default async function LotesPage({
  params,
  searchParams,
}: LotesPageProps) {
  const { id } = await params;
  const { filtro } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect('/admin/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, active')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile?.active) {
    redirect(
      '/admin/login?error=Usuário sem acesso ao administrativo'
    );
  }

  const {
    data: auction,
    error: auctionError,
  } = await supabase
    .from('auctions')
    .select(
      `
        id,
        name,
        external_auction_id,
        source_platform,
        source_url,
        status
      `
    )
    .eq('id', id)
    .maybeSingle();

  if (auctionError || !auction) {
    notFound();
  }

  const {
    data: lotsData,
    error: lotsError,
  } = await supabase
    .from('lots')
    .select(
      `
        id,
        lot_number,
        title,
        category,
        image_url,
        weight_grams,
        carats,
        operation_type,
        product_status
      `
    )
    .eq('auction_id', id);

  if (lotsError) {
    throw new Error(
      `Erro ao carregar lotes: ${lotsError.message}`
    );
  }

  /*
   * lot_number é texto no banco.
   * Ordenamos numericamente aqui.
   */
  const lots = [...(lotsData ?? [])].sort(
    (a, b) =>
      Number(a.lot_number) -
      Number(b.lot_number)
  );

  const lotIds = lots.map((lot) => lot.id);

  const [
    salesResult,
    costsResult,
    partnershipsResult,
  ] = lotIds.length
    ? await Promise.all([
        supabase
          .from('sales')
          .select(
            `
              lot_id,
              sale_value,
              sale_date,
              sale_status,
              payment_status
            `
          )
          .in('lot_id', lotIds),

        supabase
          .from('lot_costs')
          .select(
            `
              lot_id,
              purchase_cost
            `
          )
          .in('lot_id', lotIds),

        supabase
          .from('lot_partnerships')
          .select(
            `
              lot_id,
              partner_name,
              partner_percentage,
              fixed_partner_value
            `
          )
          .in('lot_id', lotIds),
      ])
    : [
        {
          data: [],
          error: null,
        },
        {
          data: [],
          error: null,
        },
        {
          data: [],
          error: null,
        },
      ];

  if (salesResult.error) {
    throw new Error(
      `Erro ao carregar vendas: ${salesResult.error.message}`
    );
  }

  if (costsResult.error) {
    throw new Error(
      `Erro ao carregar custos: ${costsResult.error.message}`
    );
  }

  if (partnershipsResult.error) {
    throw new Error(
      `Erro ao carregar parcerias: ${partnershipsResult.error.message}`
    );
  }

  const sales = salesResult.data ?? [];
  const costs = costsResult.data ?? [];
  const partnerships =
    partnershipsResult.data ?? [];

  const salesMap = new Map(
    sales.map((sale) => [
      sale.lot_id,
      sale,
    ])
  );

  const costsMap = new Map(
    costs.map((cost) => [
      cost.lot_id,
      cost,
    ])
  );

  const partnershipsMap = new Map(
    partnerships.map((partnership) => [
      partnership.lot_id,
      partnership,
    ])
  );

  function loteVendido(
    lot: (typeof lots)[number]
  ) {
    const sale =
      salesMap.get(lot.id);

    return (
      lot.product_status === 'sold' ||
      sale?.sale_status === 'sold'
    );
  }

  const filteredLots =
    lots.filter((lot) => {
      const sale =
        salesMap.get(lot.id);

      const cost =
        costsMap.get(lot.id);

      const partnership =
        partnershipsMap.get(lot.id);

      switch (filtro) {
        case 'sem-classificacao':
          return (
            lot.operation_type === null
          );

        case 'sem-custo':
          return (
            !cost ||
            cost.purchase_cost === null
          );

        case 'vendido-sem-valor':
          return (
            loteVendido(lot) &&
            (
              sale?.sale_value === null ||
              sale?.sale_value ===
                undefined
            )
          );

        case 'venda-sem-data':
          return (
            loteVendido(lot) &&
            !sale?.sale_date
          );

        case 'pagamento-pendente':
          return (
            sale?.payment_status ===
              'pending' ||
            sale?.payment_status ===
              'partial' ||
            sale?.payment_status ===
              'overdue'
          );

        case 'parceria-incompleta':
          if (
            lot.operation_type !==
            'partnership'
          ) {
            return false;
          }

          if (!partnership) {
            return true;
          }

          return (
            !partnership.partner_name ||
            (
              partnership.partner_percentage ===
                null &&
              partnership.fixed_partner_value ===
                null
            )
          );

        default:
          return true;
      }
    });

  const filterLabels: Record<
    string,
    string
  > = {
    'sem-classificacao':
      'Sem classificação',

    'sem-custo':
      'Sem custo da peça',

    'vendido-sem-valor':
      'Vendido sem valor',

    'venda-sem-data':
      'Venda sem data',

    'pagamento-pendente':
      'Pagamentos pendentes',

    'parceria-incompleta':
      'Parcerias incompletas',
  };

  const activeFilter =
    filtro
      ? filterLabels[filtro]
      : null;

  const totalLots =
    lots.length;

  const pendingLots =
    lots.filter(
      (lot) =>
        lot.operation_type === null
    ).length;

  return (
    <main className="min-h-screen bg-[#F7F3EF] px-5 pb-12 pt-24 md:px-6 md:pb-16 md:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-[#5A1017]/10 pb-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/admin/leiloes"
              className="relative z-20 inline-flex min-h-[36px] items-center text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A1845C] transition-colors hover:text-[#5A1017]"
            >
              ← Leilões
            </Link>

            <Link
              href="/admin"
              className="relative z-20 inline-flex min-h-[36px] items-center text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9A8B8C] transition-colors hover:text-[#5A1017]"
            >
              Painel
            </Link>
          </div>

          <p className="mt-8 text-[10px] uppercase tracking-[0.28em] text-[#A1845C]">
            Madiha Maison
          </p>

          <h1 className="mt-4 max-w-4xl font-[Georgia] text-3xl font-normal leading-tight text-[#4F1720] md:text-5xl">
            {auction.name}
          </h1>

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                ID externo
              </p>

              <p className="mt-1 text-xs text-[#6E6061]">
                {auction.external_auction_id}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                Plataforma
              </p>

              <p className="mt-1 text-xs text-[#6E6061]">
                {auction.source_platform}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                Lotes
              </p>

              <p className="mt-1 text-xs text-[#6E6061]">
                {totalLots}
              </p>
            </div>

            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                Sem classificação
              </p>

              <p className="mt-1 text-xs text-[#6E6061]">
                {pendingLots}
              </p>
            </div>
          </div>
        </header>

        <section className="mt-8 flex flex-col gap-4 border border-[#5A1017]/10 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A1845C]">
              Controle administrativo
            </p>

            <p className="mt-2 text-sm font-light text-[#6E6061]">
              {totalLots} peças importadas.{' '}
              {pendingLots} ainda precisam de
              classificação administrativa.
            </p>
          </div>

          {auction.source_url && (
            <a
              href={auction.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center border border-[#5A1017]/15 px-5 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#5A1017] transition-colors hover:bg-[#F7F3EF]"
            >
              Ver leilão original
            </a>
          )}
        </section>

        {activeFilter && (
          <section className="mt-6 flex flex-col gap-4 border border-[#C7A87A]/30 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#A1845C]">
                Filtro ativo
              </p>

              <p className="mt-2 font-[Georgia] text-xl text-[#4F1720]">
                {activeFilter}
              </p>

              <p className="mt-1 text-xs text-[#7A6C6D]">
                {filteredLots.length}{' '}
                {filteredLots.length === 1
                  ? 'lote encontrado'
                  : 'lotes encontrados'}
              </p>
            </div>

            <Link
              href={`/admin/leiloes/${id}/lotes`}
              className="inline-flex min-h-[42px] items-center justify-center border border-[#5A1017]/15 px-5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#5A1017] transition-colors hover:bg-[#F7F3EF]"
            >
              Limpar filtro
            </Link>
          </section>
        )}

        <section className="mt-8">
          {filteredLots.length === 0 ? (
            <div className="border border-[#5A1017]/10 bg-white p-10 text-center">
              <p className="font-[Georgia] text-2xl text-[#4F1720]">
                Nenhum lote encontrado.
              </p>

              <p className="mt-3 text-sm font-light text-[#6E6061]">
                Não existem lotes com esta pendência neste momento.
              </p>

              <Link
                href={`/admin/leiloes/${id}/lotes`}
                className="mt-6 inline-flex min-h-[42px] items-center justify-center bg-[#5A1017] px-6 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#F7F3EF]"
              >
                Ver todos os lotes
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredLots.map((lot) => (
                <article
                  key={lot.id}
                  className="overflow-hidden border border-[#5A1017]/10 bg-white shadow-[0_14px_40px_rgba(79,23,32,0.035)]"
                >
                  <div className="relative aspect-square bg-[#F2ECE6]">
                    {lot.image_url ? (
                      <Image
                        src={lot.image_url}
                        alt={
                          lot.title ||
                          `Lote ${lot.lot_number}`
                        }
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[9px] uppercase tracking-[0.16em] text-[#9A8B8C]">
                          Sem imagem
                        </span>
                      </div>
                    )}

                    <div className="absolute left-3 top-3 bg-[#5A1017] px-3 py-2">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
                        Lote {lot.lot_number}
                      </span>
                    </div>

                    {lot.operation_type === null && (
                      <div className="absolute right-3 top-3 border border-[#C7A87A]/40 bg-[#F7F3EF] px-3 py-2">
                        <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#8A6B3E]">
                          Pendente
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                      {lot.category ??
                        'Sem categoria'}
                    </p>

                    <h2 className="mt-3 line-clamp-2 min-h-[52px] font-[Georgia] text-lg font-normal leading-snug text-[#4F1720]">
                      {lot.title}
                    </h2>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-[#7A6C6D]">
                      {lot.weight_grams !== null && (
                        <span>
                          {lot.weight_grams} g
                        </span>
                      )}

                      {lot.carats !== null && (
                        <span>
                          {lot.carats} ct
                        </span>
                      )}
                    </div>

                    <div className="mt-5 border-t border-[#5A1017]/8 pt-5">
                      <Link
                        href={`/admin/leiloes/${auction.id}/lotes/${lot.id}`}
                        className="inline-flex min-h-[42px] w-full items-center justify-center bg-[#5A1017] px-4 text-center text-[9px] font-semibold uppercase tracking-[0.17em] text-[#F7F3EF] transition-colors hover:bg-[#741722]"
                      >
                        Administrar lote
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}