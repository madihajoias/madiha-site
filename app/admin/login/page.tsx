import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import { login } from './actions';

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, role, active')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.active) {
      redirect('/admin');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F3EF] px-6 py-12">
      <div className="w-full max-w-[430px]">
        <div className="mb-10 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#A1845C]">
            Madiha Maison
          </p>

          <h1 className="mt-4 font-[Georgia] text-4xl font-normal text-[#4F1720]">
            Administrativo
          </h1>

          <p className="mt-4 text-sm font-light leading-6 text-[#6E6061]">
            Acesso reservado à gestão de leilões.
          </p>
        </div>

        <div className="border border-[#5A1017]/10 bg-white p-8 shadow-[0_24px_70px_rgba(79,23,32,0.08)] md:p-10">
          <form
            action={login}
            className="space-y-6"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#755F61]"
              >
                E-mail
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="min-h-[52px] w-full border border-[#5A1017]/15 bg-[#FCFAF7] px-4 text-sm text-[#4F1720] outline-none transition-colors focus:border-[#C7A87A]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#755F61]"
              >
                Senha
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="min-h-[52px] w-full border border-[#5A1017]/15 bg-[#FCFAF7] px-4 text-sm text-[#4F1720] outline-none transition-colors focus:border-[#C7A87A]"
              />
            </div>

            {params.error && (
              <div className="border border-[#8B2735]/15 bg-[#8B2735]/5 px-4 py-3">
                <p className="text-center text-xs text-[#7A1E2A]">
                  {params.error}
                </p>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[52px] w-full items-center justify-center bg-[#5A1017] px-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F7F3EF] transition-colors hover:bg-[#741722]"
            >
              Entrar
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-[9px] uppercase tracking-[0.14em] text-[#887B7C]">
          Ambiente privado
        </p>
      </div>
    </main>
  );
}