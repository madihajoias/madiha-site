import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";

const INPUT_FILE = path.resolve(
  "data",
  "leilao-bastos-66208.json"
);

const OUTPUT_FILE = path.resolve(
  "data",
  "leilao-bastos-66208-completo.json"
);

const ERROR_FILE = path.resolve(
  "data",
  "leilao-bastos-66208-erros.json"
);

const CHECKPOINT_FILE = path.resolve(
  "data",
  "leilao-bastos-66208-checkpoint.json"
);

// Intervalo entre páginas.
// Mantemos propositalmente moderado para não sobrecarregar o site.
const ESPERA_ENTRE_LOTES = 1800;

function limparTexto(texto = "") {
  return String(texto)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

function extrairIdBastos(url = "") {
  try {
    const parsed = new URL(url);

    return (
      parsed.searchParams.get("id") ||
      parsed.searchParams.get("Id") ||
      null
    );
  } catch {
    const match = url.match(/[?&]id=(\d+)/i);
    return match ? match[1] : null;
  }
}

function normalizarUrlBastos(url = "") {
  try {
    const parsed = new URL(url);

    parsed.protocol = "https:";
    parsed.hostname = "www.bastosleiloes.com.br";
    parsed.hash = "";

    const id = extrairIdBastos(url);

    if (id) {
      return `https://www.bastosleiloes.com.br/peca.asp?id=${id}`;
    }

    return parsed.toString();
  } catch {
    return url;
  }
}

function urlEhImagem(url = "") {
  return /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(url);
}

function removerDuplicados(array) {
  return [...new Set(array.filter(Boolean))];
}

async function lerJsonSeguro(arquivo, fallback = []) {
  try {
    const conteudo = await fs.readFile(arquivo, "utf8");
    return JSON.parse(conteudo);
  } catch {
    return fallback;
  }
}

async function salvarJson(arquivo, dados) {
  await fs.writeFile(
    arquivo,
    JSON.stringify(dados, null, 2),
    "utf8"
  );
}

async function extrairDadosPagina(page, loteOriginal) {
  const dados = await page.evaluate(() => {
    function limpar(texto = "") {
      return String(texto)
        .replace(/\u00a0/g, " ")
        .replace(/[ \t]+/g, " ")
        .replace(/\n\s*\n\s*\n+/g, "\n\n")
        .trim();
    }

    const bodyText = limpar(
      document.body?.innerText ||
      document.body?.textContent ||
      ""
    );

    const tituloDocumento =
      document.title || "";

    const metaDescription =
      document
        .querySelector('meta[name="description"]')
        ?.getAttribute("content") || "";

    const canonical =
      document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href") || "";

    /*
     * Todos os títulos visíveis.
     */
    const headings = [
      ...document.querySelectorAll(
        "h1, h2, h3, h4, h5, h6"
      ),
    ]
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        texto: limpar(
          el.innerText ||
          el.textContent ||
          ""
        ),
      }))
      .filter((item) => item.texto);

    /*
     * Parágrafos.
     */
    const paragrafos = [
      ...document.querySelectorAll("p"),
    ]
      .map((el) =>
        limpar(
          el.innerText ||
          el.textContent ||
          ""
        )
      )
      .filter(Boolean);

    /*
     * Células de tabelas.
     * Sites antigos frequentemente usam tabelas
     * para organizar dados de produto/lote.
     */
    const tabelas = [
      ...document.querySelectorAll("table"),
    ].map((table, index) => {
      const linhas = [
        ...table.querySelectorAll("tr"),
      ]
        .map((tr) => {
          return [
            ...tr.querySelectorAll(
              "th, td"
            ),
          ]
            .map((cell) =>
              limpar(
                cell.innerText ||
                cell.textContent ||
                ""
              )
            )
            .filter(Boolean);
        })
        .filter(
          (linha) =>
            linha.length > 0
        );

      return {
        indice: index,
        linhas,
      };
    });

    /*
     * Listas.
     */
    const listas = [
      ...document.querySelectorAll(
        "ul, ol"
      ),
    ]
      .map((lista) =>
        [
          ...lista.querySelectorAll(
            ":scope > li"
          ),
        ]
          .map((li) =>
            limpar(
              li.innerText ||
              li.textContent ||
              ""
            )
          )
          .filter(Boolean)
      )
      .filter(
        (lista) =>
          lista.length > 0
      );

    /*
     * Imagens.
     */
    const imagens = [
      ...document.querySelectorAll("img"),
    ]
      .map((img) => ({
        src:
          img.currentSrc ||
          img.src ||
          "",
        alt:
          img.alt || "",
        title:
          img.title || "",
        width:
          img.naturalWidth ||
          img.width ||
          null,
        height:
          img.naturalHeight ||
          img.height ||
          null,
      }))
      .filter(
        (img) =>
          img.src
      );

    /*
     * Links.
     */
    const links = [
      ...document.querySelectorAll(
        "a[href]"
      ),
    ]
      .map((a) => ({
        texto: limpar(
          a.innerText ||
          a.textContent ||
          ""
        ),
        href:
          a.href || "",
      }))
      .filter(
        (link) =>
          link.href
      );

    /*
     * Elementos que provavelmente contêm informações
     * comerciais ou técnicas.
     */
    const palavrasChave = [
      "lote",
      "ouro",
      "diamante",
      "brilhante",
      "rub",
      "esmeralda",
      "safira",
      "peso",
      "grama",
      "quilate",
      "ct",
      "anel",
      "brinco",
      "colar",
      "pulseira",
      "relógio",
      "relogio",
      "marca",
      "lance",
      "valor",
      "avaliação",
      "avaliacao",
    ];

    const elementosPossiveis = [
      ...document.querySelectorAll(
        "div, span, td, p, strong, b"
      ),
    ]
      .map((el) =>
        limpar(
          el.innerText ||
          el.textContent ||
          ""
        )
      )
      .filter(
        (texto) =>
          texto &&
          texto.length <= 1200
      )
      .filter((texto) => {
        const lower =
          texto.toLowerCase();

        return palavrasChave.some(
          (palavra) =>
            lower.includes(palavra)
        );
      });

    return {
      tituloDocumento,
      metaDescription,
      canonical,
      bodyText,
      headings,
      paragrafos,
      tabelas,
      listas,
      imagens,
      links,
      elementosPossiveis,
    };
  });

  /*
   * Normaliza imagens e remove duplicatas.
   */
  const imagensMap = new Map();

  for (const img of dados.imagens) {
    if (!img.src) continue;

    if (!imagensMap.has(img.src)) {
      imagensMap.set(
        img.src,
        img
      );
    }
  }

  const imagens = [
    ...imagensMap.values(),
  ];

  /*
   * Tentativa de identificar imagens provavelmente
   * relacionadas à peça.
   *
   * NÃO descartamos as outras ainda.
   */
  const imagensProvaveisDaPeca =
    imagens.filter((img) => {
      const src =
        img.src.toLowerCase();

      const alt =
        (img.alt || "")
          .toLowerCase();

      const pequena =
        img.width &&
        img.height &&
        img.width < 150 &&
        img.height < 150;

      if (pequena) {
        return false;
      }

      const ignorar = [
        "logo",
        "banner",
        "facebook",
        "instagram",
        "whatsapp",
        "youtube",
        "icone",
        "icon",
        "sprite",
        "loading",
      ];

      if (
        ignorar.some(
          (termo) =>
            src.includes(termo) ||
            alt.includes(termo)
        )
      ) {
        return false;
      }

      return true;
    });

  /*
   * Procura algumas informações através do texto,
   * mas mantém o texto original para podermos
   * conferir depois.
   */
  const textoCompleto =
    dados.bodyText;

  const loteEncontrado =
    textoCompleto.match(
      /\bLOTE\s*[:#º°-]?\s*(\d+)/i
    );

  const pesoEncontrado =
    textoCompleto.match(
      /\b(?:peso\s*[:\-]?\s*)?(\d+(?:[.,]\d+)?)\s*(?:g|gr|gramas?)\b/i
    );

  const quilatesEncontrado =
    textoCompleto.match(
      /\b(\d+(?:[.,]\d+)?)\s*(?:ct|cts|quilates?)\b/i
    );

  /*
   * Possíveis valores monetários.
   * Apenas coletamos; ainda não decidimos semanticamente
   * se é lance, avaliação, estimativa etc.
   */
  const valores =
    removerDuplicados(
      textoCompleto.match(
        /R\$\s*[\d.]+(?:,\d{2})?/g
      ) || []
    );

  return {
    lote:
      loteOriginal.lote,

    idBastos:
      extrairIdBastos(
        loteOriginal.urlBastos
      ),

    urlBastos:
      normalizarUrlBastos(
        loteOriginal.urlBastos
      ),

    paginaCatalogo:
      loteOriginal.paginaCatalogo ??
      null,

    loteDetectadoNaPagina:
      loteEncontrado
        ? Number(
            loteEncontrado[1]
          )
        : null,

    tituloDocumento:
      limparTexto(
        dados.tituloDocumento
      ),

    metaDescription:
      limparTexto(
        dados.metaDescription
      ),

    canonical:
      dados.canonical || null,

    headings:
      dados.headings,

    paragrafos:
      removerDuplicados(
        dados.paragrafos.map(
          limparTexto
        )
      ),

    tabelas:
      dados.tabelas,

    listas:
      dados.listas,

    imagens,

    imagensProvaveisDaPeca,

    valores,

    pesoPossivel:
      pesoEncontrado
        ? pesoEncontrado[0]
        : null,

    quilatesPossivel:
      quilatesEncontrado
        ? quilatesEncontrado[0]
        : null,

    elementosPossiveis:
      removerDuplicados(
        dados.elementosPossiveis.map(
          limparTexto
        )
      ),

    textoCompleto:
      limparTexto(
        dados.bodyText
      ),
  };
}

async function main() {
  console.log("");
  console.log(
    "======================================="
  );
  console.log(
    " EXTRATOR BASTOS - VERSÃO 2"
  );
  console.log(
    " DADOS COMPLETOS DOS LOTES"
  );
  console.log(
    "======================================="
  );
  console.log("");

  /*
   * Lê resultado da primeira etapa.
   */
  const dadosOriginais =
    await lerJsonSeguro(
      INPUT_FILE
    );

  if (
    !Array.isArray(
      dadosOriginais
    ) ||
    dadosOriginais.length === 0
  ) {
    throw new Error(
      `Arquivo de entrada vazio ou inválido: ${INPUT_FILE}`
    );
  }

  /*
   * Mantém somente registros que possuem lote.
   *
   * Isso remove automaticamente aqueles 10
   * registros com lote:null.
   */
  const comNumeroDeLote =
    dadosOriginais.filter(
      (item) =>
        Number.isInteger(
          item.lote
        )
    );

  /*
   * Remove duplicatas pelo ID da Bastos.
   */
  const mapaPorId =
    new Map();

  for (
    const item of comNumeroDeLote
  ) {
    const id =
      extrairIdBastos(
        item.urlBastos
      );

    if (!id) {
      continue;
    }

    if (!mapaPorId.has(id)) {
      mapaPorId.set(
        id,
        {
          ...item,
          urlBastos:
            normalizarUrlBastos(
              item.urlBastos
            ),
        }
      );
    }
  }

  const lotes = [
    ...mapaPorId.values(),
  ].sort(
    (a, b) =>
      a.lote - b.lote
  );

  console.log(
    `Lotes válidos encontrados: ${lotes.length}`
  );

  if (lotes.length !== 233) {
    console.log("");
    console.log(
      "ATENÇÃO:"
    );
    console.log(
      `Esperávamos 233 lotes, mas encontramos ${lotes.length}.`
    );
    console.log(
      "O script continuará, mas confira o resultado."
    );
    console.log("");
  } else {
    console.log(
      "✓ 233 lotes confirmados."
    );
  }

  /*
   * Carrega checkpoint existente.
   *
   * Assim, se o programa for interrompido no lote 100,
   * na próxima execução ele continua sem refazer
   * necessariamente tudo.
   */
  const checkpoint =
    await lerJsonSeguro(
      CHECKPOINT_FILE
    );

  const resultados =
    Array.isArray(checkpoint)
      ? checkpoint
      : [];

  const idsJaProcessados =
    new Set(
      resultados
        .map(
          (item) =>
            String(
              item.idBastos ||
              ""
            )
        )
        .filter(Boolean)
    );

  const erros =
    await lerJsonSeguro(
      ERROR_FILE
    );

  const listaErros =
    Array.isArray(erros)
      ? erros
      : [];

  console.log(
    `Já processados: ${idsJaProcessados.size}`
  );

  console.log("");

  const browser =
    await chromium.launch({
      headless: false,
    });

  const context =
    await browser.newContext({
      locale: "pt-BR",

      viewport: {
        width: 1440,
        height: 1000,
      },
    });

  const page =
    await context.newPage();

  /*
   * Evita baixar alguns recursos que não precisamos,
   * mas mantém imagens porque queremos descobrir
   * seus URLs e dimensões.
   */
  await page.route(
    "**/*",
    async (route) => {
      const tipo =
        route.request()
          .resourceType();

      if (
        tipo === "media" ||
        tipo === "font"
      ) {
        await route.abort();
        return;
      }

      await route.continue();
    }
  );

  let processadosNestaExecucao =
    0;

  for (
    let index = 0;
    index < lotes.length;
    index++
  ) {
    const item =
      lotes[index];

    const id =
      extrairIdBastos(
        item.urlBastos
      );

    if (
      idsJaProcessados.has(
        String(id)
      )
    ) {
      console.log(
        `[${index + 1}/${lotes.length}] Lote ${item.lote} já processado.`
      );

      continue;
    }

    console.log("");
    console.log(
      "---------------------------------------"
    );

    console.log(
      `[${index + 1}/${lotes.length}] Lote ${item.lote}`
    );

    console.log(
      item.urlBastos
    );

    try {
      const response =
        await page.goto(
          item.urlBastos,
          {
            waitUntil:
              "domcontentloaded",

            timeout:
              60_000,
          }
        );

      const status =
        response?.status();

      console.log(
        `HTTP: ${status ?? "desconhecido"}`
      );

      if (status === 429) {
        console.log("");
        console.log(
          "HTTP 429 detectado."
        );

        console.log(
          "O script será encerrado para evitar insistir no servidor."
        );

        break;
      }

      if (
        status &&
        status >= 400
      ) {
        throw new Error(
          `HTTP ${status}`
        );
      }

      /*
       * Aguarda conteúdo adicional da página.
       */
      await page.waitForTimeout(
        1800
      );

      const dados =
        await extrairDadosPagina(
          page,
          item
        );

      resultados.push(
        dados
      );

      idsJaProcessados.add(
        String(id)
      );

      processadosNestaExecucao++;

      console.log(
        `Título: ${dados.tituloDocumento}`
      );

      console.log(
        `Imagens encontradas: ${dados.imagens.length}`
      );

      console.log(
        `Imagens prováveis da peça: ${dados.imagensProvaveisDaPeca.length}`
      );

      console.log(
        `Valores encontrados: ${dados.valores.length}`
      );

      console.log(
        `Texto: ${dados.textoCompleto.length} caracteres`
      );

      /*
       * Salva após CADA lote.
       * Isso protege o trabalho se houver queda,
       * fechamento ou erro posterior.
       */
      resultados.sort(
        (a, b) =>
          a.lote - b.lote
      );

      await salvarJson(
        CHECKPOINT_FILE,
        resultados
      );

      /*
       * Atualizamos também o arquivo final progressivamente.
       */
      await salvarJson(
        OUTPUT_FILE,
        resultados
      );
    } catch (error) {
      console.error(
        `ERRO no lote ${item.lote}: ${error.message}`
      );

      listaErros.push({
        lote:
          item.lote,

        idBastos:
          id,

        urlBastos:
          item.urlBastos,

        erro:
          error.message,

        data:
          new Date()
            .toISOString(),
      });

      await salvarJson(
        ERROR_FILE,
        listaErros
      );
    }

    /*
     * Pausa antes do próximo lote.
     */
    await page.waitForTimeout(
      ESPERA_ENTRE_LOTES
    );
  }

  resultados.sort(
    (a, b) =>
      a.lote - b.lote
  );

  await salvarJson(
    OUTPUT_FILE,
    resultados
  );

  await salvarJson(
    CHECKPOINT_FILE,
    resultados
  );

  await salvarJson(
    ERROR_FILE,
    listaErros
  );

  await browser.close();

  console.log("");
  console.log(
    "======================================="
  );

  console.log(
    " EXTRAÇÃO ENCERRADA"
  );

  console.log(
    "======================================="
  );

  console.log("");

  console.log(
    `Processados nesta execução: ${processadosNestaExecucao}`
  );

  console.log(
    `Total salvo: ${resultados.length}`
  );

  console.log(
    `Erros registrados: ${listaErros.length}`
  );

  console.log("");

  console.log(
    `Arquivo completo:`
  );

  console.log(
    OUTPUT_FILE
  );

  console.log("");

  console.log(
    `Checkpoint:`
  );

  console.log(
    CHECKPOINT_FILE
  );

  console.log("");

  if (
    resultados.length === 233
  ) {
    console.log(
      "✓ TODOS OS 233 LOTES FORAM PROCESSADOS."
    );
  } else {
    console.log(
      `Faltam ${233 - resultados.length} lotes para completar os 233.`
    );
  }

  console.log("");
}

main().catch(
  (error) => {
    console.error("");
    console.error(
      "ERRO FATAL:"
    );

    console.error(
      error
    );

    process.exit(1);
  }
);