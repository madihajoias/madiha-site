import Link from 'next/link';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

function formatStatus(status: string) {
  const statuses: Record<string, string> = {
    draft: 'Rascunho',
    importing: 'Importando',
    review: 'Em revisão',
    active: 'Ativo',
    finished: 'Finalizado',
    archived: 'Arquivado',
  };

  return statuses[status] ?? status;
}

export default async function AdminLeiloesPage() {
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
    data: auctions,
    error: auctionsError,
  } = await supabase
    .from('auctions')
    .select(
      `
        id,
        name,
        auctioneer_name,
        source_platform,
        source_url,
        external_auction_id,
        status,
        created_at
      `
    )
    .order('created_at', {
      ascending: false,
    });

  if (auctionsError) {
    throw new Error(
      `Erro ao carregar leilões: ${auctionsError.message}`
    );
  }

  const auctionsWithCounts = await Promise.all(
    (auctions ?? []).map(async (auction) => {
      const { count } = await supabase
        .from('lots')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('auction_id', auction.id);

      return {
        ...auction,
        lotsCount: count ?? 0,
      };
    })
  );

  return (
    <main className="min-h-screen bg-[#F7F3EF] px-6 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-6 border-b border-[#5A1017]/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A1845C] transition-colors hover:text-[#5A1017]"
            >
              ← Voltar ao painel
            </Link>

            <p className="mt-8 text-[10px] uppercase tracking-[0.28em] text-[#A1845C]">
              Madiha Maison
            </p>

            <h1 className="mt-4 font-[Georgia] text-4xl font-normal text-[#4F1720] md:text-5xl">
              Leilões
            </h1>

            <p className="mt-4 max-w-2xl text-sm font-light leading-6 text-[#6E6061]">
              Gestão dos leilões e respectivos lotes
              cadastrados no sistema administrativo.
            </p>
          </div>

          <div className="border border-[#5A1017]/10 bg-white px-6 py-4">
            <p className="text-[9px] uppercase tracking-[0.18em] text-[#9A8B8C]">
              Total de leilões
            </p>

            <p className="mt-2 font-[Georgia] text-3xl text-[#4F1720]">
              {auctionsWithCounts.length}
            </p>
          </div>
        </header>

        <section className="mt-10">
          {auctionsWithCounts.length === 0 ? (
            <div className="border border-[#5A1017]/10 bg-white p-10 text-center">
              <p className="font-[Georgia] text-2xl text-[#4F1720]">
                Nenhum leilão cadastrado.
              </p>

              <p className="mt-3 text-sm font-light text-[#6E6061]">
                Os leilões importados aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {auctionsWithCounts.map((auction) => (
                <article
                  key={auction.id}
                  className="border border-[#5A1017]/10 bg-white p-7 shadow-[0_18px_45px_rgba(79,23,32,0.035)] md:p-8"
                >
                  <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="border border-[#C7A87A]/35 bg-[#C7A87A]/10 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#8A6B3E]">
                          {formatStatus(auction.status)}
                        </span>

                        <span className="text-[9px] uppercase tracking-[0.16em] text-[#9A8B8C]">
                          ID externo:{' '}
                          {auction.external_auction_id ??
                            'Não informado'}
                        </span>
                      </div>

                      <h2 className="mt-5 font-[Georgia] text-2xl font-normal leading-snug text-[#4F1720] md:text-3xl">
                        {auction.name}
                      </h2>

                      <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
                        <div>
                          <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                            Plataforma
                          </p>

                          <p className="mt-1 text-xs text-[#6E6061]">
                            {auction.source_platform ??
                              auction.auctioneer_name ??
                              'Não informada'}
                          </p>
                        </div>

                        <div>
                          <p className="text-[8px] font-semibold uppercase tracking-[0.17em] text-[#A1845C]">
                            Lotes
                          </p>

                          <p className="mt-1 text-xs text-[#6E6061]">
                            {auction.lotsCount}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                      {auction.source_url && (
                        <a
                          href={auction.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[46px] items-center justify-center border border-[#5A1017]/15 px-5 text-center text-[9px] font-semibold uppercase tracking-[0.17em] text-[#5A1017] transition-colors hover:border-[#5A1017]/30 hover:bg-[#F7F3EF]"
                        >
                          Ver origem
                        </a>
                      )}

                      <Link
                        href={`/admin/leiloes/${auction.id}/lotes`}
                        className="inline-flex min-h-[46px] items-center justify-center bg-[#5A1017] px-6 text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F7F3EF] transition-colors hover:bg-[#741722]"
                      >
                        Abrir leilão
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