import Image from 'next/image';
import Link from 'next/link';
import {
  notFound,
  redirect,
} from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import { salvarLote } from './actions';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type PageProps = {
  params: Promise<{
    id: string;
    lotId: string;
  }>;

  searchParams: Promise<{
    saved?: string;
  }>;
};

function money(value: number | null) {
  if (value === null) {
    return '—';
  }

  return new Intl.NumberFormat(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    }
  ).format(value);
}

export default async function AdminLotePage({
  params,
  searchParams,
}: PageProps) {
  const { id, lotId } = await params;
  const query = await searchParams;

  const supabase =
    await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: profile } =
    await supabase
      .from('profiles')
      .select(
        'id, full_name, role, active'
      )
      .eq('id', user.id)
      .maybeSingle();

  if (!profile?.active) {
    redirect('/admin/login');
  }

  /*
   * LEILÃO
   */

  const { data: auction } =
    await supabase
      .from('auctions')
      .select(
        'id, name, external_auction_id'
      )
      .eq('id', id)
      .maybeSingle();

  if (!auction) {
    notFound();
  }

  /*
   * LOTE ATUAL
   */

  const {
    data: lot,
    error: lotError,
  } = await supabase
    .from('lots')
    .select('*')
    .eq('id', lotId)
    .eq('auction_id', id)
    .maybeSingle();

  if (lotError || !lot) {
    notFound();
  }

  /*
   * DADOS ADMINISTRATIVOS
   * DO LOTE ATUAL
   */

  const [
    costResult,
    saleResult,
    partnershipResult,
  ] = await Promise.all([
    supabase
      .from('lot_costs')
      .select('*')
      .eq('lot_id', lotId)
      .limit(1)
      .maybeSingle(),

    supabase
      .from('sales')
      .select('*')
      .eq('lot_id', lotId)
      .maybeSingle(),

    supabase
      .from('lot_partnerships')
      .select('*')
      .eq('lot_id', lotId)
      .limit(1)
      .maybeSingle(),
  ]);

  const cost = costResult.data;
  const sale = saleResult.data;
  const partnership =
    partnershipResult.data;

  /*
   * TODOS OS LOTES DO LEILÃO
   *
   * Usados para navegação e para
   * encontrar o próximo lote pendente.
   */

  const {
    data: auctionLotsData,
    error: auctionLotsError,
  } = await supabase
    .from('lots')
    .select(`
      id,
      lot_number,
      operation_type,
      product_status
    `)
    .eq('auction_id', id);

  if (auctionLotsError) {
    throw new Error(
      `Erro ao carregar navegação dos lotes: ${auctionLotsError.message}`
    );
  }

  const auctionLots = [
    ...(auctionLotsData ?? []),
  ].sort(
    (a, b) =>
      Number(a.lot_number) -
      Number(b.lot_number)
  );

  const auctionLotIds =
    auctionLots.map(
      (item) => item.id
    );

  const [
    allSalesResult,
    allCostsResult,
    allPartnershipsResult,
  ] = auctionLotIds.length
    ? await Promise.all([
        supabase
          .from('sales')
          .select(`
            lot_id,
            sale_value,
            sale_date,
            sale_status,
            payment_status
          `)
          .in(
            'lot_id',
            auctionLotIds
          ),

        supabase
          .from('lot_costs')
          .select(`
            lot_id,
            purchase_cost
          `)
          .in(
            'lot_id',
            auctionLotIds
          ),

        supabase
          .from('lot_partnerships')
          .select(`
            lot_id,
            partner_name,
            partner_percentage,
            fixed_partner_value
          `)
          .in(
            'lot_id',
            auctionLotIds
          ),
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

  if (allSalesResult.error) {
    throw new Error(
      `Erro ao carregar vendas: ${allSalesResult.error.message}`
    );
  }

  if (allCostsResult.error) {
    throw new Error(
      `Erro ao carregar custos: ${allCostsResult.error.message}`
    );
  }

  if (
    allPartnershipsResult.error
  ) {
    throw new Error(
      `Erro ao carregar parcerias: ${allPartnershipsResult.error.message}`
    );
  }

  const allSalesMap = new Map(
    (allSalesResult.data ?? []).map(
      (item) => [
        item.lot_id,
        item,
      ]
    )
  );

  const allCostsMap = new Map(
    (allCostsResult.data ?? []).map(
      (item) => [
        item.lot_id,
        item,
      ]
    )
  );

  const allPartnershipsMap =
    new Map(
      (
        allPartnershipsResult.data ??
        []
      ).map((item) => [
        item.lot_id,
        item,
      ])
    );

  /*
   * MESMA REGRA DE PENDÊNCIAS
   * UTILIZADA NO DASHBOARD
   */

  function loteTemPendencia(
    item: (typeof auctionLots)[number]
  ) {
    const itemSale =
      allSalesMap.get(item.id);

    const itemCost =
      allCostsMap.get(item.id);

    const itemPartnership =
      allPartnershipsMap.get(
        item.id
      );

    const vendido =
      item.product_status ===
        'sold' ||
      itemSale?.sale_status ===
        'sold';

    const semClassificacao =
      item.operation_type === null;

    const semCusto =
      !itemCost ||
      itemCost.purchase_cost ===
        null;

    const vendidoSemValor =
      vendido &&
      (
        itemSale?.sale_value ===
          null ||
        itemSale?.sale_value ===
          undefined
      );

    const vendidoSemData =
      vendido &&
      !itemSale?.sale_date;

    const pagamentoPendente =
      itemSale?.payment_status ===
        'pending' ||
      itemSale?.payment_status ===
        'partial' ||
      itemSale?.payment_status ===
        'overdue';

    let parceriaIncompleta =
      false;

    if (
      item.operation_type ===
      'partnership'
    ) {
      if (!itemPartnership) {
        parceriaIncompleta = true;
      } else {
        const semParceiro =
          !itemPartnership.partner_name;

        const semRegraFinanceira =
          itemPartnership
            .partner_percentage ===
            null &&
          itemPartnership
            .fixed_partner_value ===
            null;

        parceriaIncompleta =
          semParceiro ||
          semRegraFinanceira;
      }
    }

    return (
      semClassificacao ||
      semCusto ||
      vendidoSemValor ||
      vendidoSemData ||
      pagamentoPendente ||
      parceriaIncompleta
    );
  }

  const currentIndex =
    auctionLots.findIndex(
      (item) =>
        item.id === lotId
    );

  const previousLot =
    currentIndex > 0
      ? auctionLots[
          currentIndex - 1
        ]
      : null;

  const nextLot =
    currentIndex >= 0 &&
    currentIndex <
      auctionLots.length - 1
      ? auctionLots[
          currentIndex + 1
        ]
      : null;

  /*
   * PROCURA O PRÓXIMO PENDENTE
   * DEPOIS DO LOTE ATUAL
   */

  const nextPendingLot =
    currentIndex >= 0
      ? auctionLots
          .slice(
            currentIndex + 1
          )
          .find(
            loteTemPendencia
          ) ?? null
      : null;

  /*
   * FINANCEIRO DO LOTE
   */

  const totalCosts =
    [
      cost?.purchase_cost,
      cost?.auctioneer_commission,
      cost?.payment_fee,
      cost?.shipping_cost,
      cost?.packaging_cost,
      cost?.partner_cost,
      cost?.other_costs,
    ].reduce(
      (total, value) =>
        total +
        (
          typeof value ===
          'number'
            ? value
            : 0
        ),
      0
    );

  const saleValue =
    typeof sale?.sale_value ===
    'number'
      ? sale.sale_value
      : null;

  const estimatedProfit =
    saleValue !== null
      ? saleValue - totalCosts
      : null;

  const inputClass =
    'min-h-[46px] w-full border border-[#5A1017]/15 bg-[#FCFAF7] px-3 text-sm text-[#4F1720] outline-none focus:border-[#C7A87A]';

  const labelClass =
    'mb-2 block text-[8px] font-semibold uppercase tracking-[0.16em] text-[#8A7375]';

  return (
    <main className="min-h-screen bg-[#F7F3EF] px-5 pb-10 pt-24 md:px-6 md:pb-14 md:pt-28">
      <div className="mx-auto max-w-7xl">

        {/* NAVEGAÇÃO SUPERIOR */}

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/admin/leiloes/${id}/lotes`}
            className="relative z-20 inline-flex min-h-[36px] items-center text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A1845C] transition-colors hover:text-[#5A1017]"
          >
            ← Voltar aos lotes
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {previousLot && (
              <Link
                href={`/admin/leiloes/${id}/lotes/${previousLot.id}`}
                className="inline-flex min-h-[38px] items-center justify-center border border-[#5A1017]/15 bg-white px-4 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#5A1017] transition-colors hover:bg-[#F7F3EF]"
              >
                ← Lote{' '}
                {previousLot.lot_number}
              </Link>
            )}

            {nextLot && (
              <Link
                href={`/admin/leiloes/${id}/lotes/${nextLot.id}`}
                className="inline-flex min-h-[38px] items-center justify-center border border-[#5A1017]/15 bg-white px-4 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#5A1017] transition-colors hover:bg-[#F7F3EF]"
              >
                Lote{' '}
                {nextLot.lot_number} →
              </Link>
            )}
          </div>
        </div>

        <header className="border-b border-[#5A1017]/10 pb-8">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#A1845C]">
            {auction.name}
          </p>

          <h1 className="mt-4 font-[Georgia] text-4xl font-normal text-[#4F1720]">
            Lote {lot.lot_number}
          </h1>

          <p className="mt-3 max-w-3xl text-sm font-light leading-6 text-[#6E6061]">
            {lot.title}
          </p>
        </header>

        {query.saved === '1' && (
          <div className="mt-6 border border-green-700/15 bg-green-700/5 px-5 py-4 text-sm text-green-800">
            Dados salvos com sucesso.
          </div>
        )}

        {/* PRÓXIMO PENDENTE */}

        {nextPendingLot && (
          <section className="mt-6 flex flex-col gap-4 border border-[#C7A87A]/30 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#A1845C]">
                Fila de trabalho
              </p>

              <p className="mt-2 text-sm text-[#6E6061]">
                Próximo lote com
                pendência administrativa:
                {' '}
                <strong className="font-medium text-[#4F1720]">
                  Lote{' '}
                  {nextPendingLot.lot_number}
                </strong>
              </p>
            </div>

            <Link
              href={`/admin/leiloes/${id}/lotes/${nextPendingLot.id}`}
              className="inline-flex min-h-[44px] items-center justify-center bg-[#5A1017] px-6 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#F7F3EF] transition-colors hover:bg-[#741722]"
            >
              Próximo pendente →
            </Link>
          </section>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
          <aside>
            <div className="overflow-hidden border border-[#5A1017]/10 bg-white">
              <div className="relative aspect-square bg-[#F2ECE6]">
                {lot.image_url ? (
                  <Image
                    src={lot.image_url}
                    alt={lot.title}
                    fill
                    sizes="320px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#9A8B8C]">
                    Sem imagem
                  </div>
                )}
              </div>

              <div className="p-6">
                <p className="text-[8px] uppercase tracking-[0.17em] text-[#A1845C]">
                  Dados da Bastos
                </p>

                <dl className="mt-5 space-y-4 text-xs">
                  <div>
                    <dt className="text-[#9A8B8C]">
                      Categoria
                    </dt>

                    <dd className="mt-1 text-[#4F1720]">
                      {lot.category ??
                        '—'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[#9A8B8C]">
                      Peso
                    </dt>

                    <dd className="mt-1 text-[#4F1720]">
                      {lot.weight_grams !==
                      null
                        ? `${lot.weight_grams} g`
                        : '—'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[#9A8B8C]">
                      Quilates
                    </dt>

                    <dd className="mt-1 text-[#4F1720]">
                      {lot.carats !== null
                        ? `${lot.carats} ct`
                        : '—'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[#9A8B8C]">
                      Valor inicial
                    </dt>

                    <dd className="mt-1 text-[#4F1720]">
                      {money(
                        lot.initial_value
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-5 border border-[#5A1017]/10 bg-[#4F1720] p-6 text-[#F7F3EF]">
              <p className="text-[8px] uppercase tracking-[0.18em] text-[#D1B68D]">
                Resultado estimado
              </p>

              <p className="mt-5 text-xs opacity-70">
                Venda
              </p>

              <p className="mt-1 font-[Georgia] text-2xl">
                {money(saleValue)}
              </p>

              <p className="mt-5 text-xs opacity-70">
                Custos registrados
              </p>

              <p className="mt-1 font-[Georgia] text-xl">
                {money(totalCosts)}
              </p>

              <p className="mt-5 text-xs opacity-70">
                Resultado
              </p>

              <p className="mt-1 font-[Georgia] text-2xl">
                {money(
                  estimatedProfit
                )}
              </p>
            </div>
          </aside>

          <form
            action={salvarLote}
            className="space-y-7"
          >
            <input
              type="hidden"
              name="auction_id"
              value={id}
            />

            <input
              type="hidden"
              name="lot_id"
              value={lotId}
            />

            {/* CONTROLE ADMINISTRATIVO */}

            <section className="border border-[#5A1017]/10 bg-white p-6 md:p-8">
              <h2 className="font-[Georgia] text-2xl text-[#4F1720]">
                Controle administrativo
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Tipo de operação
                  </label>

                  <select
                    name="operation_type"
                    defaultValue={
                      lot.operation_type ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="">
                      Não definido
                    </option>

                    <option value="own">
                      Peça própria
                    </option>

                    <option value="partnership">
                      Parceria
                    </option>

                    <option value="private_sale">
                      Venda particular
                    </option>

                    <option value="exchange">
                      Troca
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Status do produto
                  </label>

                  <select
                    name="product_status"
                    defaultValue={
                      lot.product_status
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="registered">
                      Cadastrado
                    </option>

                    <option value="available">
                      Disponível
                    </option>

                    <option value="sold">
                      Vendido
                    </option>

                    <option value="not_sold">
                      Não vendido
                    </option>

                    <option value="exchange">
                      Troca
                    </option>

                    <option value="cancelled">
                      Cancelado
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  className={
                    labelClass
                  }
                >
                  Observações do lote
                </label>

                <textarea
                  name="lot_notes"
                  defaultValue={
                    lot.notes ?? ''
                  }
                  rows={3}
                  className={`${inputClass} py-3`}
                />
              </div>
            </section>

            {/* CUSTOS */}

            <section className="border border-[#5A1017]/10 bg-white p-6 md:p-8">
              <h2 className="font-[Georgia] text-2xl text-[#4F1720]">
                Custos
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {[
                  [
                    'purchase_cost',
                    'Custo da peça',
                    cost?.purchase_cost,
                  ],
                  [
                    'auctioneer_commission',
                    'Comissão do leiloeiro',
                    cost?.auctioneer_commission,
                  ],
                  [
                    'payment_fee',
                    'Taxa de pagamento',
                    cost?.payment_fee,
                  ],
                  [
                    'shipping_cost',
                    'Frete',
                    cost?.shipping_cost,
                  ],
                  [
                    'packaging_cost',
                    'Embalagem',
                    cost?.packaging_cost,
                  ],
                  [
                    'partner_cost',
                    'Custo do parceiro',
                    cost?.partner_cost,
                  ],
                  [
                    'other_costs',
                    'Outros custos',
                    cost?.other_costs,
                  ],
                ].map(
                  ([
                    name,
                    label,
                    value,
                  ]) => (
                    <div
                      key={String(
                        name
                      )}
                    >
                      <label
                        className={
                          labelClass
                        }
                      >
                        {String(
                          label
                        )}
                      </label>

                      <input
                        name={String(
                          name
                        )}
                        type="number"
                        step="0.01"
                        min="0"
                        defaultValue={
                          value === null ||
                          value ===
                            undefined
                            ? ''
                            : String(
                                value
                              )
                        }
                        className={
                          inputClass
                        }
                      />
                    </div>
                  )
                )}
              </div>
            </section>

            {/* VENDA */}

            <section className="border border-[#5A1017]/10 bg-white p-6 md:p-8">
              <h2 className="font-[Georgia] text-2xl text-[#4F1720]">
                Venda
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Valor de venda
                  </label>

                  <input
                    name="sale_value"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={
                      sale?.sale_value ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Data da venda
                  </label>

                  <input
                    name="sale_date"
                    type="date"
                    defaultValue={
                      sale?.sale_date ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Cliente
                  </label>

                  <input
                    name="customer_name"
                    defaultValue={
                      sale?.customer_name ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Forma de pagamento
                  </label>

                  <select
                    name="payment_method"
                    defaultValue={
                      sale?.payment_method ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="">
                      Não definida
                    </option>

                    <option value="pix">
                      PIX
                    </option>

                    <option value="cash">
                      Dinheiro
                    </option>

                    <option value="credit_card">
                      Cartão de crédito
                    </option>

                    <option value="debit_card">
                      Cartão de débito
                    </option>

                    <option value="bank_transfer">
                      Transferência
                    </option>

                    <option value="other">
                      Outro
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Parcelas
                  </label>

                  <input
                    name="installments"
                    type="number"
                    min="1"
                    defaultValue={
                      sale?.installments ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Status da venda
                  </label>

                  <select
                    name="sale_status"
                    defaultValue={
                      sale?.sale_status ??
                      'pending'
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="pending">
                      Pendente
                    </option>

                    <option value="sold">
                      Vendido
                    </option>

                    <option value="cancelled">
                      Cancelado
                    </option>

                    <option value="refunded">
                      Reembolsado
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Pagamento
                  </label>

                  <select
                    name="payment_status"
                    defaultValue={
                      sale?.payment_status ??
                      'pending'
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="pending">
                      Pendente
                    </option>

                    <option value="partial">
                      Parcial
                    </option>

                    <option value="paid">
                      Pago
                    </option>

                    <option value="overdue">
                      Em atraso
                    </option>

                    <option value="cancelled">
                      Cancelado
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Entrega
                  </label>

                  <select
                    name="delivery_status"
                    defaultValue={
                      sale?.delivery_status ??
                      'pending'
                    }
                    className={
                      inputClass
                    }
                  >
                    <option value="pending">
                      Pendente
                    </option>

                    <option value="preparing">
                      Preparando
                    </option>

                    <option value="ready">
                      Pronto
                    </option>

                    <option value="shipped">
                      Enviado
                    </option>

                    <option value="delivered">
                      Entregue
                    </option>

                    <option value="collected">
                      Retirado
                    </option>

                    <option value="cancelled">
                      Cancelado
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label
                  className={
                    labelClass
                  }
                >
                  Observações da venda
                </label>

                <textarea
                  name="sale_notes"
                  defaultValue={
                    sale?.notes ?? ''
                  }
                  rows={3}
                  className={`${inputClass} py-3`}
                />
              </div>
            </section>

            {/* PARCERIA */}

            <section className="border border-[#5A1017]/10 bg-white p-6 md:p-8">
              <h2 className="font-[Georgia] text-2xl text-[#4F1720]">
                Parceria
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Parceiro
                  </label>

                  <input
                    name="partner_name"
                    defaultValue={
                      partnership
                        ?.partner_name ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Percentual %
                  </label>

                  <input
                    name="partner_percentage"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    defaultValue={
                      partnership
                        ?.partner_percentage ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>

                <div>
                  <label
                    className={
                      labelClass
                    }
                  >
                    Valor fixo
                  </label>

                  <input
                    name="fixed_partner_value"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={
                      partnership
                        ?.fixed_partner_value ??
                      ''
                    }
                    className={
                      inputClass
                    }
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  className={
                    labelClass
                  }
                >
                  Observações da parceria
                </label>

                <textarea
                  name="partner_notes"
                  defaultValue={
                    partnership?.notes ??
                    ''
                  }
                  rows={3}
                  className={`${inputClass} py-3`}
                />
              </div>
            </section>

            <div className="sticky bottom-4 z-10 flex justify-end">
              <button
                type="submit"
                className="min-h-[52px] bg-[#5A1017] px-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F7F3EF] shadow-xl transition-colors hover:bg-[#741722]"
              >
                Salvar lote
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}