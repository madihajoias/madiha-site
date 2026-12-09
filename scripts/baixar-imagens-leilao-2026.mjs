import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();

const JSON_PATH = path.join(
  ROOT,
  'data',
  'leilao-madiha-normalizado.json'
);

const OUTPUT_DIR = path.join(
  ROOT,
  'public',
  'leilao-2026',
  'lotes'
);

const BACKUP_PATH = path.join(
  ROOT,
  'data',
  'leilao-madiha-normalizado-backup.json'
);

async function existe(caminho) {
  try {
    await fs.access(caminho);
    return true;
  } catch {
    return false;
  }
}

async function baixarImagem(url, destino) {
  const resposta = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/158 Safari/537.36',
      Accept:
        'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    },
  });

  if (!resposta.ok) {
    throw new Error(
      `HTTP ${resposta.status} ${resposta.statusText}`
    );
  }

  const contentType =
    resposta.headers.get('content-type') || '';

  if (!contentType.startsWith('image/')) {
    throw new Error(
      `Resposta não é imagem (${contentType})`
    );
  }

  const buffer = Buffer.from(
    await resposta.arrayBuffer()
  );

  if (buffer.length < 1000) {
    throw new Error(
      `Arquivo suspeito: apenas ${buffer.length} bytes`
    );
  }

  await fs.writeFile(destino, buffer);

  return buffer.length;
}

async function main() {
  console.log('');
  console.log(
    '=============================================='
  );
  console.log(
    ' MADIHA MAISON — ACERVO LEILÃO 2026'
  );
  console.log(
    '=============================================='
  );
  console.log('');

  await fs.mkdir(OUTPUT_DIR, {
    recursive: true,
  });

  const bruto = await fs.readFile(
    JSON_PATH,
    'utf8'
  );

  const lotes = JSON.parse(bruto);

  if (!Array.isArray(lotes)) {
    throw new Error(
      'O JSON não contém uma lista de lotes.'
    );
  }

  console.log(
    `Produtos encontrados: ${lotes.length}`
  );

  if (!(await existe(BACKUP_PATH))) {
    await fs.copyFile(
      JSON_PATH,
      BACKUP_PATH
    );

    console.log(
      'Backup do JSON criado.'
    );
  }

  let baixadas = 0;
  let existentes = 0;
  let falhas = 0;
  let bytesTotais = 0;

  const erros = [];

  const novosLotes = [];

  for (
    let index = 0;
    index < lotes.length;
    index++
  ) {
    const lote = lotes[index];

    const numeroLote = String(
      lote.lote
    ).padStart(3, '0');

    const urlOriginal =
      lote.imagemPrincipal;

    if (!urlOriginal) {
      falhas++;

      erros.push({
        lote: lote.lote,
        erro: 'Sem imagemPrincipal',
      });

      console.error(
        `[${index + 1}/${lotes.length}] ❌ Lote ${lote.lote}: sem imagem`
      );

      novosLotes.push(lote);
      continue;
    }

    /*
     * Se o JSON já estiver usando imagem local,
     * apenas preservamos.
     */
    if (
      urlOriginal.startsWith(
        '/leilao-2026/'
      )
    ) {
      existentes++;

      console.log(
        `[${index + 1}/${lotes.length}] ✓ Lote ${lote.lote}: já local`
      );

      novosLotes.push(lote);
      continue;
    }

    const nomeArquivo =
      `${numeroLote}.jpg`;

    const destino = path.join(
      OUTPUT_DIR,
      nomeArquivo
    );

    const urlLocal =
      `/leilao-2026/lotes/${nomeArquivo}`;

    try {
      if (await existe(destino)) {
        const stat =
          await fs.stat(destino);

        if (stat.size > 1000) {
          existentes++;
          bytesTotais += stat.size;

          console.log(
            `[${index + 1}/${lotes.length}] ✓ Lote ${lote.lote}: arquivo existente`
          );

          novosLotes.push({
            ...lote,
            imagemPrincipal:
              urlLocal,
          });

          continue;
        }
      }

      const tamanho =
        await baixarImagem(
          urlOriginal,
          destino
        );

      baixadas++;
      bytesTotais += tamanho;

      novosLotes.push({
        ...lote,
        imagemPrincipal:
          urlLocal,
      });

      console.log(
        `[${index + 1}/${lotes.length}] ✅ Lote ${lote.lote} — ${(tamanho / 1024).toFixed(1)} KB`
      );
    } catch (erro) {
      falhas++;

      erros.push({
        lote: lote.lote,
        url: urlOriginal,
        erro:
          erro instanceof Error
            ? erro.message
            : String(erro),
      });

      novosLotes.push(lote);

      console.error(
        `[${index + 1}/${lotes.length}] ❌ Lote ${lote.lote}: ${
          erro instanceof Error
            ? erro.message
            : erro
        }`
      );
    }

    /*
     * Pequeno intervalo para não bombardear
     * o servidor externo.
     */
    await new Promise((resolve) =>
      setTimeout(resolve, 80)
    );
  }

  console.log('');
  console.log(
    '=============================================='
  );
  console.log(' RESULTADO');
  console.log(
    '=============================================='
  );

  console.log(
    `Baixadas agora: ${baixadas}`
  );

  console.log(
    `Já existentes: ${existentes}`
  );

  console.log(
    `Falhas: ${falhas}`
  );

  console.log(
    `Tamanho total: ${(bytesTotais / 1024 / 1024).toFixed(2)} MB`
  );

  /*
   * Segurança:
   * só substituímos o JSON principal se
   * TODAS as imagens estiverem disponíveis.
   */
  if (falhas === 0) {
    await fs.writeFile(
      JSON_PATH,
      JSON.stringify(
        novosLotes,
        null,
        2
      ) + '\n',
      'utf8'
    );

    console.log('');
    console.log(
      '✅ TODAS AS IMAGENS FORAM PRESERVADAS.'
    );

    console.log(
      '✅ JSON atualizado para usar somente imagens locais.'
    );

    console.log('');
    console.log(
      'O catálogo agora é independente da Bastos.'
    );
  } else {
    const ERROS_PATH =
      path.join(
        ROOT,
        'data',
        'erros-download-leilao-2026.json'
      );

    await fs.writeFile(
      ERROS_PATH,
      JSON.stringify(
        erros,
        null,
        2
      ) + '\n',
      'utf8'
    );

    console.log('');
    console.log(
      `⚠️ Houve ${falhas} falha(s).`
    );

    console.log(
      '⚠️ O JSON principal NÃO foi alterado.'
    );

    console.log(
      '⚠️ Consulte: data/erros-download-leilao-2026.json'
    );
  }
}

main().catch((erro) => {
  console.error('');
  console.error(
    'ERRO FATAL:',
    erro
  );

  process.exit(1);
});