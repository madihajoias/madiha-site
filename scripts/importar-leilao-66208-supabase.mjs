import fs from 'node:fs/promises';
import path from 'node:path';

import { createClient } from '@supabase/supabase-js';

const ROOT = process.cwd();

const JSON_PATH = path.join(
  ROOT,
  'data',
  'leilao-madiha-normalizado.json'
);

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL;

const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY;

const OFFICIAL_AUCTION_NAME =
  process.env.AUCTION_66208_NAME;

const EXTERNAL_AUCTION_ID = '66208';

const SOURCE_PLATFORM = 'Bastos Leilões';

const SOURCE_URL =
  'https://www.bastosleiloes.com.br/leilao.asp?Num=66208';


if (!SUPABASE_URL) {
  throw new Error(
    'NEXT_PUBLIC_SUPABASE_URL não encontrada.'
  );
}

if (!SUPABASE_SECRET_KEY) {
  throw new Error(
    'SUPABASE_SECRET_KEY não encontrada.'
  );
}

if (
  !OFFICIAL_AUCTION_NAME ||
  OFFICIAL_AUCTION_NAME.includes(
    'COLE_AQUI'
  )
) {
  throw new Error(
    'Defina AUCTION_66208_NAME no .env.local com o nome oficial exato do leilão.'
  );
}


const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SECRET_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);


function numeroBrasileiro(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ''
  ) {
    return null;
  }

  if (typeof valor === 'number') {
    return Number.isFinite(valor)
      ? valor
      : null;
  }

  const texto = String(valor)
    .trim()
    .replace(/\s+/g, '')
    .replace(/R\$/gi, '')
    .replace(/[^\d,.-]/g, '');

  if (!texto) {
    return null;
  }

  let normalizado = texto;

  if (
    texto.includes('.') &&
    texto.includes(',')
  ) {
    normalizado = texto
      .replace(/\./g, '')
      .replace(',', '.');
  } else if (texto.includes(',')) {
    normalizado =
      texto.replace(',', '.');
  }

  const numero =
    Number.parseFloat(normalizado);

  return Number.isFinite(numero)
    ? numero
    : null;
}


function extrairNumero(valor) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ''
  ) {
    return null;
  }

  if (typeof valor === 'number') {
    return Number.isFinite(valor)
      ? valor
      : null;
  }

  const match = String(valor).match(
    /-?\d+(?:[.,]\d+)?/
  );

  if (!match) {
    return null;
  }

  return numeroBrasileiro(match[0]);
}


function paraArray(valor) {
  if (!valor) {
    return null;
  }

  if (Array.isArray(valor)) {
    const limpo = valor
      .map((item) =>
        String(item).trim()
      )
      .filter(Boolean);

    return limpo.length
      ? limpo
      : null;
  }

  const limpo = String(valor)
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean);

  return limpo.length
    ? limpo
    : null;
}


async function carregarLotes() {
  const bruto = await fs.readFile(
    JSON_PATH,
    'utf8'
  );

  const dados = JSON.parse(bruto);

  if (!Array.isArray(dados)) {
    throw new Error(
      'leilao-madiha-normalizado.json não contém um array.'
    );
  }

  if (dados.length !== 233) {
    throw new Error(
      `Esperávamos 233 lotes, mas encontramos ${dados.length}.`
    );
  }

  return dados;
}


async function obterOuCriarLeilao() {
  const {
    data: existente,
    error: buscaError,
  } = await supabase
    .from('auctions')
    .select('id, name, external_auction_id')
    .eq(
      'external_auction_id',
      EXTERNAL_AUCTION_ID
    )
    .maybeSingle();

  if (buscaError) {
    throw buscaError;
  }

  if (existente) {
    if (
      existente.name !==
      OFFICIAL_AUCTION_NAME
    ) {
      const {
        data: atualizado,
        error: updateError,
      } = await supabase
        .from('auctions')
        .update({
          name:
            OFFICIAL_AUCTION_NAME,
          auctioneer_name:
            SOURCE_PLATFORM,
          source_platform:
            SOURCE_PLATFORM,
          source_url:
            SOURCE_URL,
          status: 'finished',
        })
        .eq('id', existente.id)
        .select('id, name')
        .single();

      if (updateError) {
        throw updateError;
      }

      console.log(
        `Leilão existente atualizado: ${atualizado.name}`
      );

      return atualizado;
    }

    console.log(
      `Leilão já cadastrado: ${existente.name}`
    );

    return existente;
  }

  const {
    data: criado,
    error: insertError,
  } = await supabase
    .from('auctions')
    .insert({
      name:
        OFFICIAL_AUCTION_NAME,

      auctioneer_name:
        SOURCE_PLATFORM,

      source_platform:
        SOURCE_PLATFORM,

      source_url:
        SOURCE_URL,

      external_auction_id:
        EXTERNAL_AUCTION_ID,

      status: 'finished',

      notes:
        'Leilão histórico importado do catálogo oficial e preservado pela Madiha Maison.',
    })
    .select('id, name')
    .single();

  if (insertError) {
    throw insertError;
  }

  console.log('');
  console.log(
    `✅ Leilão criado: ${criado.name}`
  );

  return criado;
}


function converterLote(
  lote,
  auctionId
) {
  return {
    auction_id: auctionId,

    external_id:
      lote.idBastos
        ? String(lote.idBastos)
        : null,

    lot_number:
      String(lote.lote),

    quantity: 1,

    title:
      lote.titulo ||
      `Lote ${lote.lote}`,

    description:
      lote.descricao || null,

    category:
      lote.categoria || null,

    weight_grams:
      extrairNumero(lote.peso),

    carats:
      extrairNumero(
        lote.quilates
      ),

    materials:
      paraArray(
        lote.materiais
      ),

    stones:
      paraArray(
        lote.pedras
      ),

    initial_value:
      numeroBrasileiro(
        lote.valorInicial
      ),

    image_url:
      lote.imagemPrincipal ||
      null,

    source_url:
      lote.urlLeilao ||
      SOURCE_URL,

    operation_type: null,

    product_status:
      'registered',

    notes: null,

    /*
     * Preservamos exatamente o registro
     * original que veio do scraper.
     */
    source_data: lote,
  };
}


async function importarLotes(
  auctionId,
  lotes
) {
  let criados = 0;
  let atualizados = 0;
  let falhas = 0;

  for (
    let i = 0;
    i < lotes.length;
    i++
  ) {
    const origem = lotes[i];

    const registro =
      converterLote(
        origem,
        auctionId
      );

    const {
      data: existente,
      error: buscaError,
    } = await supabase
      .from('lots')
      .select('id')
      .eq(
        'auction_id',
        auctionId
      )
      .eq(
        'lot_number',
        registro.lot_number
      )
      .maybeSingle();

    if (buscaError) {
      falhas++;

      console.error(
        `❌ Lote ${origem.lote}:`,
        buscaError.message
      );

      continue;
    }

    if (existente) {
      /*
       * Atualizamos SOMENTE os dados
       * provenientes da plataforma.
       *
       * Não tocamos em venda, custos,
       * pagamentos ou parceria.
       */
      const {
        error: updateError,
      } = await supabase
        .from('lots')
        .update({
          external_id:
            registro.external_id,

          title:
            registro.title,

          description:
            registro.description,

          category:
            registro.category,

          weight_grams:
            registro.weight_grams,

          carats:
            registro.carats,

          materials:
            registro.materials,

          stones:
            registro.stones,

          initial_value:
            registro.initial_value,

          image_url:
            registro.image_url,

          source_url:
            registro.source_url,

          source_data:
            registro.source_data,
        })
        .eq('id', existente.id);

      if (updateError) {
        falhas++;

        console.error(
          `❌ Lote ${origem.lote}:`,
          updateError.message
        );

        continue;
      }

      atualizados++;

      console.log(
        `[${i + 1}/${lotes.length}] ↻ Lote ${origem.lote} atualizado`
      );

      continue;
    }

    const {
      error: insertError,
    } = await supabase
      .from('lots')
      .insert(registro);

    if (insertError) {
      falhas++;

      console.error(
        `❌ Lote ${origem.lote}:`,
        insertError.message
      );

      continue;
    }

    criados++;

    console.log(
      `[${i + 1}/${lotes.length}] ✅ Lote ${origem.lote}`
    );
  }

  return {
    criados,
    atualizados,
    falhas,
  };
}


async function conferir(
  auctionId
) {
  const {
    count,
    error,
  } = await supabase
    .from('lots')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq(
      'auction_id',
      auctionId
    );

  if (error) {
    throw error;
  }

  return count ?? 0;
}


async function main() {
  console.log('');
  console.log(
    '=========================================='
  );
  console.log(
    ' MADIHA MAISON — IMPORTAÇÃO SUPABASE'
  );
  console.log(
    '=========================================='
  );

  console.log('');
  console.log(
    `Leilão: ${OFFICIAL_AUCTION_NAME}`
  );

  console.log(
    `ID externo: ${EXTERNAL_AUCTION_ID}`
  );

  console.log(
    `Plataforma: ${SOURCE_PLATFORM}`
  );

  const lotes =
    await carregarLotes();

  console.log('');
  console.log(
    `Lotes no JSON: ${lotes.length}`
  );

  const auction =
    await obterOuCriarLeilao();

  console.log('');
  console.log(
    'Importando lotes...'
  );
  console.log('');

  const resultado =
    await importarLotes(
      auction.id,
      lotes
    );

  const totalBanco =
    await conferir(
      auction.id
    );

  console.log('');
  console.log(
    '=========================================='
  );
  console.log(
    ' RESULTADO'
  );
  console.log(
    '=========================================='
  );

  console.log(
    `Criados: ${resultado.criados}`
  );

  console.log(
    `Atualizados: ${resultado.atualizados}`
  );

  console.log(
    `Falhas: ${resultado.falhas}`
  );

  console.log(
    `Total no banco: ${totalBanco}`
  );

  if (
    resultado.falhas === 0 &&
    totalBanco === 233
  ) {
    console.log('');
    console.log(
      '✅ IMPORTAÇÃO CONCLUÍDA.'
    );

    console.log(
      '✅ 1 leilão + 233 lotes cadastrados.'
    );

    console.log(
      '✅ Dados administrativos permanecem separados.'
    );
  } else {
    console.log('');
    console.log(
      '⚠️ Confira as mensagens acima antes de continuar.'
    );

    process.exitCode = 1;
  }
}


main().catch((error) => {
  console.error('');
  console.error(
    'ERRO FATAL:'
  );

  console.error(error);

  process.exit(1);
});