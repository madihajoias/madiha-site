import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';
import { logout } from './logout/actions';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function formatMoney(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect('/admin/login');
  }

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from('profiles')
    .select('id, full_name, role, active')
    .eq('id', user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.active
  ) {
    redirect(
      '/admin/login?error=Usuário sem acesso ao administrativo'
    );
  }

  const [
    auctionsResult,
    lotsResult,
    salesResult,
    costsResult,
    partnershipsResult,
  ] = await Promise.all([
    supabase
      .from('auctions')
      .select('id'),

    supabase
      .from('lots')
      .select(`
        id,
        operation_type,
        product_status
      `),

    supabase
      .from('sales')
      .select(`
        lot_id,
        sale_value,
        sale_date,
        sale_status,
        payment_status
      `),

    supabase
      .from('lot_costs')
      .select(`
        lot_id,
        purchase_cost,
        auctioneer_commission,
        payment_fee,
        shipping_cost,
        packaging_cost,
        partner_cost,
        other_costs
      `),

    supabase
      .from('lot_partnerships')
      .select(`
        lot_id,
        partner_name,
        partner_percentage,
        fixed_partner_value
      `),
  ]);

  if (auctionsResult.error) {
    throw new Error(
      `Erro ao carregar leilões: ${auctionsResult.error.message}`
    );
  }

  if (lotsResult.error) {
    throw new Error(
      `Erro ao carregar lotes: ${lotsResult.error.message}`
    );
  }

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

  const auctions =
    auctionsResult.data ?? [];

  const lots =
    lotsResult.data ?? [];

  const sales =
    salesResult.data ?? [];

  const costs =
    costsResult.data ?? [];

  const partnerships =
    partnershipsResult.data ?? [];

  /*
   * LEILÃO PRINCIPAL ATUAL
   */

  const primaryAuctionId =
    auctions[0]?.id ?? null;

  function filtroHref(
    filtro: string
  ) {
    if (!primaryAuctionId) {
      return '/admin/leiloes';
    }

    return `/admin/leiloes/${primaryAuctionId}/lotes?filtro=${filtro}`;
  }

  /*
   * MAPAS POR LOTE
   */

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

  /*
   * CONTADORES PRINCIPAIS
   */

  const auctionsCount =
    auctions.length;

  const lotsCount =
    lots.length;

  const soldCount =
    lots.filter(
      (lot) =>
        lot.product_status === 'sold'
    ).length;

  /*
   * RECEITA
   */

  const revenue = sales.reduce(
    (total, sale) => {
      const value =
        Number(sale.sale_value);

      return (
        total +
        (Number.isFinite(value)
          ? value
          : 0)
      );
    },
    0
  );

  /*
   * CUSTOS
   */

  const registeredCosts =
    costs.reduce(
      (total, cost) => {
        const values = [
          cost.purchase_cost,
          cost.auctioneer_commission,
          cost.payment_fee,
          cost.shipping_cost,
          cost.packaging_cost,
          cost.partner_cost,
          cost.other_costs,
        ];

        const costTotal =
          values.reduce(
            (
              subtotal: number,
              value
            ) => {
              const number =
                Number(value);

              return (
                subtotal +
                (Number.isFinite(number)
                  ? number
                  : 0)
              );
            },
            0
          );

        return total + costTotal;
      },
      0
    );

  const estimatedResult =
    revenue - registeredCosts;

  /*
   * PENDÊNCIAS REAIS
   */

  const semClassificacao =
    lots.filter(
      (lot) =>
        lot.operation_type === null
    );

  /*
   * NULL = custo ainda não confirmado.
   * 0 = custo confirmado como zero.
   */

  const semCusto =
    lots.filter((lot) => {
      const cost =
        costsMap.get(lot.id);

      return (
        !cost ||
        cost.purchase_cost === null
      );
    });

  const vendidosSemValor =
    lots.filter((lot) => {
      const sale =
        salesMap.get(lot.id);

      const vendido =
        lot.product_status === 'sold' ||
        sale?.sale_status === 'sold';

      return (
        vendido &&
        (
          sale?.sale_value === null ||
          sale?.sale_value === undefined
        )
      );
    });

  const vendidosSemData =
    lots.filter((lot) => {
      const sale =
        salesMap.get(lot.id);

      const vendido =
        lot.product_status === 'sold' ||
        sale?.sale_status === 'sold';

      return (
        vendido &&
        !sale?.sale_date
      );
    });

  const pagamentosPendentes =
    sales.filter(
      (sale) =>
        sale.payment_status === 'pending' ||
        sale.payment_status === 'partial' ||
        sale.payment_status === 'overdue'
    );

  const parceriasIncompletas =
    lots.filter((lot) => {
      if (
        lot.operation_type !==
        'partnership'
      ) {
        return false;
      }

      const partnership =
        partnershipsMap.get(lot.id);

      if (!partnership) {
        return true;
      }

      const semParceiro =
        !partnership.partner_name;

      const semRegraFinanceira =
        partnership.partner_percentage ===
          null &&
        partnership.fixed_partner_value ===
          null;

      return (
        semParceiro ||
        semRegraFinanceira
      );
    });

  /*
   * TOTAL DE LOTES COM PELO MENOS
   * UMA PENDÊNCIA
   */

  const pendingLotIds =
    new Set<string>();

  semClassificacao.forEach(
    (lot) =>
      pendingLotIds.add(lot.id)
  );

  semCusto.forEach(
    (lot) =>
      pendingLotIds.add(lot.id)
  );

  vendidosSemValor.forEach(
    (lot) =>
      pendingLotIds.add(lot.id)
  );

  vendidosSemData.forEach(
    (lot) =>
      pendingLotIds.add(lot.id)
  );

  parceriasIncompletas.forEach(
    (lot) =>
      pendingLotIds.add(lot.id)
  );

  pagamentosPendentes.forEach(
    (sale) =>
      pendingLotIds.add(
        sale.lot_id
      )
  );

  const pendingCount =
    pendingLotIds.size;

  const pendingCardClass =
    'block border border-[#5A1017]/10 bg-[#FCFAF7] p-5 transition-all duration-200 hover:-translate-y-[1px] hover:border-[#C7A87A] hover:bg-white hover:shadow-[0_12px_35px_rgba(79,23,32,0.06)]';

  return (
    <main className="min-h-screen bg-[#F7F3EF] px-6 pb-16 pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-[#5A1017]/10 pb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#A1845C]">
                Madiha Maison
              </p>

              <h1 className="mt-4 font-[Georgia] text-4xl font-normal text-[#4F1720] md:text-5xl">
                Administrativo
              </h1>

              <p className="mt-4 text-sm font-light text-[#6E6061]">
                Bem-vindo,{' '}
                <strong className="font-medium text-[#4F1720]">
                  {profile.full_name}
                </strong>
                .
              </p>

              <p className="mt-2 text-[9px] uppercase tracking-[0.16em] text-[#9A8B8C]">
                Perfil: {profile.role}
              </p>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center border border-[#5A1017]/15 bg-white px-6 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#5A1017] transition-colors hover:border-[#5A1017]/30 hover:bg-[#FCFAF7]"
              >
                Sair
              </button>
            </form>
          </div>
        </header>

        {/* INDICADORES PRINCIPAIS */}

        <section className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <article className="border border-[#5A1017]/10 bg-white p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
              Leilões
            </p>

            <p className="mt-4 font-[Georgia] text-4xl text-[#4F1720]">
              {auctionsCount}
            </p>

            <p className="mt-3 text-xs font-light text-[#7A6C6D]">
              Leilões cadastrados.
            </p>
          </article>

          <article className="border border-[#5A1017]/10 bg-white p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
              Lotes
            </p>

            <p className="mt-4 font-[Georgia] text-4xl text-[#4F1720]">
              {lotsCount}
            </p>

            <p className="mt-3 text-xs font-light text-[#7A6C6D]">
              Peças administradas.
            </p>
          </article>

          <article className="border border-[#5A1017]/10 bg-white p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
              Vendidos
            </p>

            <p className="mt-4 font-[Georgia] text-4xl text-[#4F1720]">
              {soldCount}
            </p>

            <p className="mt-3 text-xs font-light text-[#7A6C6D]">
              Peças marcadas como vendidas.
            </p>
          </article>

          <article className="border border-[#5A1017]/10 bg-white p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
              Receita registrada
            </p>

            <p className="mt-4 font-[Georgia] text-3xl text-[#4F1720]">
              {formatMoney(revenue)}
            </p>

            <p className="mt-3 text-xs font-light text-[#7A6C6D]">
              Valores de venda informados.
            </p>
          </article>

          <article className="border border-[#5A1017]/10 bg-white p-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
              Custos registrados
            </p>

            <p className="mt-4 font-[Georgia] text-3xl text-[#4F1720]">
              {formatMoney(
                registeredCosts
              )}
            </p>

            <p className="mt-3 text-xs font-light text-[#7A6C6D]">
              Custos informados nos lotes.
            </p>
          </article>

          <article className="border border-[#5A1017]/10 bg-[#4F1720] p-7 text-[#F7F3EF]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D1B68D]">
              Resultado estimado
            </p>

            <p className="mt-4 font-[Georgia] text-3xl">
              {formatMoney(
                estimatedResult
              )}
            </p>

            <p className="mt-3 text-xs font-light text-[#E4D9D2]/70">
              Receita menos custos já registrados.
            </p>
          </article>
        </section>

        {/* PENDÊNCIAS */}

        <section className="mt-8 border border-[#5A1017]/10 bg-white p-7 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A1845C]">
                Pendências administrativas
              </p>

              <p className="mt-3 font-[Georgia] text-4xl text-[#4F1720]">
                {pendingCount}
              </p>

              <p className="mt-2 text-xs font-light text-[#7A6C6D]">
                Lotes com pelo menos uma informação necessária ainda pendente.
              </p>
            </div>

            <Link
              href="/admin/leiloes"
              className="inline-flex min-h-[44px] items-center justify-center bg-[#5A1017] px-6 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#F7F3EF]"
            >
              Ver lotes
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href={filtroHref(
                'sem-classificacao'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Sem classificação
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {semClassificacao.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Tipo de operação não definido.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>

            <Link
              href={filtroHref(
                'sem-custo'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Sem custo da peça
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {semCusto.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Custo ainda não confirmado.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>

            <Link
              href={filtroHref(
                'vendido-sem-valor'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Vendido sem valor
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {vendidosSemValor.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Venda concluída sem valor informado.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>

            <Link
              href={filtroHref(
                'venda-sem-data'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Venda sem data
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {vendidosSemData.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Venda concluída sem data registrada.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>

            <Link
              href={filtroHref(
                'pagamento-pendente'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Pagamentos pendentes
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {pagamentosPendentes.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Pagamento pendente, parcial ou em atraso.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>

            <Link
              href={filtroHref(
                'parceria-incompleta'
              )}
              className={
                pendingCardClass
              }
            >
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[#A1845C]">
                Parcerias incompletas
              </p>

              <p className="mt-3 font-[Georgia] text-3xl text-[#4F1720]">
                {parceriasIncompletas.length}
              </p>

              <p className="mt-2 text-xs text-[#7A6C6D]">
                Parceiro ou regra financeira ainda não informados.
              </p>

              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5A1017]">
                Ver pendências →
              </p>
            </Link>
          </div>
        </section>

        {/* ACESSO À OPERAÇÃO */}

        <section className="mt-8 border border-[#5A1017]/10 bg-white p-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A1845C]">
            Operação
          </p>

          <h2 className="mt-4 font-[Georgia] text-2xl font-normal text-[#4F1720]">
            Gestão dos leilões
          </h2>

          <p className="mt-4 max-w-3xl text-sm font-light leading-7 text-[#6E6061]">
            Complete as informações pendentes dos lotes
            para chegar ao resultado financeiro real do
            leilão.
          </p>

          <Link
            href="/admin/leiloes"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center bg-[#5A1017] px-7 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F7F3EF] transition-colors hover:bg-[#741722]"
          >
            Abrir leilões
          </Link>
        </section>
      </div>
    </main>
  );
}