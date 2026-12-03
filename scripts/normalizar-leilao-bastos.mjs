import fs from "node:fs/promises";
import path from "node:path";

const INPUT_FILE = path.resolve(
  "data",
  "leilao-bastos-66208-completo.json"
);

const OUTPUT_FILE = path.resolve(
  "data",
  "leilao-madiha-normalizado.json"
);

const URL_LEILAO =
  "https://www.bastosleiloes.com.br/catalogo.asp?Num=66208&Nav=lista&Sec=Catalogo&Pag=1&Srt=0";

const WHATSAPP_MADIHA = "5521993530012";

const ID_LEILAO = "66208";

const BASE_IMAGEM =
  "https://d1o6h00a1h5k7q.cloudfront.net/imagens/img_m";

const CORRECOES_CATEGORIA = {
  55: "Brincos",
};

function limparTexto(texto = "") {
  return String(texto)
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function removerAcentos(texto = "") {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function cortarSemQuebrarPalavra(
  texto,
  limite = 150
) {
  const limpo = limparTexto(texto);

  if (limpo.length <= limite) {
    return limpo;
  }

  const trecho = limpo.slice(
    0,
    limite
  );

  const ultimoEspaco =
    trecho.lastIndexOf(" ");

  if (ultimoEspaco > 60) {
    return trecho
      .slice(
        0,
        ultimoEspaco
      )
      .trim();
  }

  return trecho.trim();
}

function criarTituloCurto(
  descricao = ""
) {
  const texto =
    limparTexto(descricao);

  const primeiroPeriodo =
    texto.split(
      /(?<=[.!?])\s+/
    )[0];

  if (
    primeiroPeriodo.length >= 25 &&
    primeiroPeriodo.length <= 150
  ) {
    return primeiroPeriodo;
  }

  const marcadores = [
    " Peso ",
    " Peso total ",
    " Peso aproximado ",
    " Comprimento ",
    " Tamanho ",
    " Dimensões ",
    " Dimensão ",
    " Medidas ",
    " Medindo ",
    " medindo ",
    " pesando ",
  ];

  for (
    const marcador
    of marcadores
  ) {
    const posicao =
      texto.indexOf(
        marcador
      );

    if (posicao > 25) {
      const titulo =
        texto
          .slice(
            0,
            posicao
          )
          .trim();

      if (
        titulo.length >= 30 &&
        titulo.length <= 180
      ) {
        return titulo;
      }
    }
  }

  return cortarSemQuebrarPalavra(
    texto,
    150
  );
}

function detectarCategoria(
  texto = ""
) {
  const t =
    removerAcentos(
      texto.toLowerCase()
    );

  if (
    t.includes("brinco") ||
    t.includes("argola")
  ) {
    return "Brincos";
  }

  if (
    t.includes("anel") ||
    t.includes("aneis") ||
    t.includes("alianca")
  ) {
    return "Anéis";
  }

  if (
    t.includes("pulseira") ||
    t.includes("bracelete")
  ) {
    return "Pulseiras";
  }

  if (
    t.includes("pingente") ||
    t.includes("pendente")
  ) {
    if (
      t.includes("corrente")
    ) {
      return "Colares";
    }

    return "Pingentes";
  }

  if (
    t.includes("colar") ||
    t.includes("gargantilha") ||
    t.includes("cordao") ||
    t.includes("escapulario")
  ) {
    return "Colares";
  }

  if (
    t.includes("corrente")
  ) {
    return "Correntes";
  }

  if (
    t.includes("relogio")
  ) {
    return "Relógios";
  }

  if (
    t.includes("broche")
  ) {
    return "Broches";
  }

  if (
    t.includes("diamante")
  ) {
    return "Diamantes";
  }

  return "Outros";
}

function detectarMarca(
  texto = ""
) {
  const marcas = [
    "Monte Carlo",
    "H. Stern",
    "H Stern",
    "Vivara",
    "Cartier",
    "Bulgari",
    "Bvlgari",
    "Tiffany & Co.",
    "Tiffany",
    "Rolex",
    "Omega",
    "Chopard",
    "Piaget",
    "Van Cleef & Arpels",
    "Van Cleef",
    "Patek Philippe",
    "Audemars Piguet",
    "TAG Heuer",
    "Tag Heuer",
    "Breitling",
    "IWC",
    "Gucci",
    "Louis Vuitton",
    "Christian Dior",
    "Dior",
    "Hermès",
    "Hermes",
    "Lisht",
  ];

  const textoLower =
    texto.toLowerCase();

  for (
    const marca
    of marcas
  ) {
    if (
      textoLower.includes(
        marca.toLowerCase()
      )
    ) {
      return marca;
    }
  }

  return null;
}

function extrairPeso(
  texto = ""
) {
  const padroes = [
    /peso\s+total\s+(?:aproximado\s+)?(?:de\s+)?(\d+(?:[.,]\d+)?)\s*g\b/i,

    /peso\s+(?:total\s+)?(?:aproximado\s+)?(?:de\s+)?(\d+(?:[.,]\d+)?)\s*g\b/i,

    /pesando\s+(?:aproximadamente\s+)?(\d+(?:[.,]\d+)?)\s*g\b/i,

    /\b(\d+(?:[.,]\d+)?)\s*g\b/i,
  ];

  for (
    const padrao
    of padroes
  ) {
    const match =
      texto.match(
        padrao
      );

    if (match) {
      return `${match[1]} g`;
    }
  }

  return null;
}

function extrairQuilates(
  texto = ""
) {
  const textoSemOuro =
    texto.replace(
      /ouro[^.,;]{0,40}\b\d+(?:[.,]\d+)?\s*quilates?\b/gi,
      ""
    );

  const match =
    textoSemOuro.match(
      /\b(\d+(?:[.,]\d+)?)\s*(?:ct|cts|quilates?)\b/i
    );

  if (!match) {
    return null;
  }

  return `${match[1]} ct`;
}

function extrairMedidas(
  texto = ""
) {
  const padroes = [
    /(?:tamanho|dimens[oõ]es?|medidas?)\s*(?:aproximad[oa]s?:?\s*)?(\d+(?:[.,]\d+)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*cm)/i,

    /(?:comprimento|medindo|mede)\s+(?:aproximad[oa]mente\s+)?(?:de\s+)?(\d+(?:[.,]\d+)?)\s*cm/i,

    /di[aâ]metro\s+(?:de\s+)?(\d+(?:[.,]\d+)?)\s*cm/i,
  ];

  for (
    const padrao
    of padroes
  ) {
    const match =
      texto.match(
        padrao
      );

    if (match) {
      return match[1]
        .replace(
          "×",
          "x"
        )
        .trim();
    }
  }

  return null;
}

function extrairValorInicial(
  item = {}
) {
  const fontes = [
    item.contextoOriginal,
    item.textoCompleto,

    ...(Array.isArray(
      item.elementosPossiveis
    )
      ? item.elementosPossiveis
      : []),
  ]
    .filter(Boolean)
    .map(
      (valor) =>
        String(valor)
    );

  for (
    const texto
    of fontes
  ) {
    const match =
      texto.match(
        /Valor inicial:\s*R\$\s*([\d.]+)\s*,\s*(\d{2})/i
      );

    if (match) {
      return `R$ ${match[1]},${match[2]}`;
    }
  }

  if (
    Array.isArray(
      item.valores
    )
  ) {
    const candidato =
      item.valores.find(
        (valor) =>
          /^R\$\s*[\d.]+,\d{2}$/i.test(
            String(valor)
              .replace(
                /\s+/g,
                " "
              )
              .trim()
          )
      );

    if (candidato) {
      return String(
        candidato
      )
        .replace(
          /\s+/g,
          " "
        )
        .trim();
    }
  }

  return null;
}

function detectarMateriais(
  texto = ""
) {
  const encontrados = [];

  const regras = [
    [
      "Ouro amarelo 18k",
      /ouro amarelo\s*(?:de\s*)?(?:18k|18\s*quilates?|750)/i,
    ],

    [
      "Ouro branco 18k",
      /ouro branco\s*(?:de\s*)?(?:18k|18\s*quilates?|750)/i,
    ],

    [
      "Ouro rosé 18k",
      /ouro ros[eé]\s*(?:de\s*)?(?:18k|18\s*quilates?|750)/i,
    ],

    [
      "Ouro 18k",
      /\bouro\s*(?:de\s*)?(?:18k|18\s*quilates?|750)\b/i,
    ],

    [
      "Paládio",
      /\bpal[aá]dio\b/i,
    ],

    [
      "Platina",
      /\bplatina\b/i,
    ],

    [
      "Prata",
      /\bprata\b/i,
    ],
  ];

  for (
    const [nome, regex]
    of regras
  ) {
    if (
      regex.test(texto)
    ) {
      encontrados.push(
        nome
      );
    }
  }

  const possuiOuroEspecifico =
    encontrados.some(
      (item) =>
        item ===
          "Ouro amarelo 18k" ||
        item ===
          "Ouro branco 18k" ||
        item ===
          "Ouro rosé 18k"
    );

  if (
    possuiOuroEspecifico
  ) {
    return [
      ...new Set(
        encontrados.filter(
          (item) =>
            item !==
            "Ouro 18k"
        )
      ),
    ];
  }

  return [
    ...new Set(
      encontrados
    ),
  ];
}

function detectarPedras(
  texto = ""
) {
  const encontrados = [];

  const regras = [
    [
      "Diamante",
      /\bdiamantes?\b/i,
    ],

    [
      "Brilhante",
      /\bbrilhantes?\b/i,
    ],

    [
      "Rubi",
      /\brubis?\b|\brubi\b/i,
    ],

    [
      "Esmeralda",
      /\besmeraldas?\b/i,
    ],

    [
      "Safira",
      /\bsafiras?\b/i,
    ],

    [
      "Turmalina Paraíba",
      /turmalina\s+para[ií]ba/i,
    ],

    [
      "Turmalina",
      /\bturmalinas?\b/i,
    ],

    [
      "Quartzo fumê",
      /quartzo fum[eê]/i,
    ],

    [
      "Topázio",
      /\btop[aá]zios?\b/i,
    ],

    [
      "Água-marinha",
      /[áa]gua[- ]marinhas?/i,
    ],

    [
      "Ametista",
      /\bam[eé]tistas?\b/i,
    ],

    [
      "Pérola",
      /\bp[eé]rolas?\b/i,
    ],

    [
      "Citrino",
      /\bcitrinos?\b/i,
    ],

    [
      "Opala",
      /\bopalas?\b/i,
    ],

    [
      "Granada",
      /\bgranadas?\b/i,
    ],

    [
      "Lápis-lazúli",
      /l[aá]pis[- ]laz[uú]li/i,
    ],

    [
      "Moissanita",
      /\bmoissanitas?\b/i,
    ],

    [
      "Zircônia",
      /\bzirc[oô]nias?\b|\bzirc[oó]nias?\b|\bzirconias?\b/i,
    ],

    [
      "Cristal",
      /\bcristais?\b|\bcristal\b/i,
    ],
  ];

  for (
    const [nome, regex]
    of regras
  ) {
    if (
      regex.test(texto)
    ) {
      encontrados.push(
        nome
      );
    }
  }

  if (
    encontrados.includes(
      "Turmalina Paraíba"
    )
  ) {
    return [
      ...new Set(
        encontrados.filter(
          (item) =>
            item !==
            "Turmalina"
        )
      ),
    ];
  }

  return [
    ...new Set(
      encontrados
    ),
  ];
}

function escolherImagemPrincipal(
  item
) {
  const id =
    String(
      item.idBastos || ""
    ).trim();

  if (id) {
    return (
      `${BASE_IMAGEM}/` +
      `${ID_LEILAO}/` +
      `${id}.jpg`
    );
  }

  const todas = [
    ...(Array.isArray(
      item.imagensProvaveisDaPeca
    )
      ? item.imagensProvaveisDaPeca
      : []),

    ...(Array.isArray(
      item.imagens
    )
      ? item.imagens
      : []),
  ];

  const candidatos =
    todas
      .filter(
        (img) =>
          img &&
          img.src
      )
      .filter(
        (img) => {
          const src =
            String(
              img.src
            ).toLowerCase();

          const ignorar = [
            "logo",
            "banner",
            "icon",
            "icone",
            "sprite",
            "facebook",
            "instagram",
            "youtube",
            "whatsapp",
            "avatar",
            "loading",
            "menu",
            "header",
            "footer",
            "eopiniao.com.br",
            "medalhas",
            "header-bg",
            "favicon",
          ];

          return !ignorar.some(
            (termo) =>
              src.includes(
                termo
              )
          );
        }
      );

  return (
    candidatos[0]?.src ||
    null
  );
}

function criarMensagemWhatsApp(
  lote,
  titulo
) {
  let mensagem =
    `Olá, tenho interesse no lote ${lote} do leilão da Madiha Maison`;

  if (titulo) {
    mensagem +=
      ` — ${titulo}`;
  }

  mensagem =
    mensagem.replace(
      /[.]+$/,
      ""
    );

  mensagem +=
    ". Gostaria de orientação para dar um lance.";

  return mensagem;
}

function criarUrlWhatsApp(
  mensagem
) {
  return (
    `https://wa.me/${WHATSAPP_MADIHA}` +
    `?text=${encodeURIComponent(
      mensagem
    )}`
  );
}

async function main() {
  console.log("");
  console.log(
    "========================================"
  );

  console.log(
    " NORMALIZADOR LEILÃO MADIHA - V6"
  );

  console.log(
    "========================================"
  );

  console.log("");

  const conteudo =
    await fs.readFile(
      INPUT_FILE,
      "utf8"
    );

  const lotes =
    JSON.parse(
      conteudo
    );

  if (
    !Array.isArray(
      lotes
    )
  ) {
    throw new Error(
      "O JSON de entrada não contém uma lista válida."
    );
  }

  console.log(
    `Lotes encontrados: ${lotes.length}`
  );

  const normalizados =
    lotes.map(
      (item) => {
        const descricao =
          limparTexto(
            item.tituloDocumento ||
            ""
          );

        const titulo =
          criarTituloCurto(
            descricao
          );

        let categoria =
          detectarCategoria(
            descricao
          );

        if (
          CORRECOES_CATEGORIA[
            item.lote
          ]
        ) {
          categoria =
            CORRECOES_CATEGORIA[
              item.lote
            ];
        }

        const marca =
          detectarMarca(
            descricao
          );

        const materiais =
          detectarMateriais(
            descricao
          );

        const pedras =
          detectarPedras(
            descricao
          );

        const peso =
          extrairPeso(
            descricao
          );

        const quilates =
          extrairQuilates(
            descricao
          );

        const medidas =
          extrairMedidas(
            descricao
          );

        const valorInicial =
          extrairValorInicial(
            item
          );

        const imagemPrincipal =
          escolherImagemPrincipal(
            item
          );

        const mensagemWhatsApp =
          criarMensagemWhatsApp(
            item.lote,
            titulo
          );

        return {
          lote:
            item.lote,

          idBastos:
            item.idBastos,

          titulo,

          descricao,

          categoria,

          marca,

          materiais,

          pedras,

          peso,

          quilates,

          medidas,

          valorInicial,

          imagemPrincipal,

          urlLeilao:
            URL_LEILAO,

          mensagemWhatsApp,

          urlWhatsApp:
            criarUrlWhatsApp(
              mensagemWhatsApp
            ),
        };
      }
    );

  normalizados.sort(
    (a, b) =>
      a.lote - b.lote
  );

  await fs.writeFile(
    OUTPUT_FILE,

    JSON.stringify(
      normalizados,
      null,
      2
    ),

    "utf8"
  );

  console.log("");

  console.log(
    `Produtos normalizados: ${normalizados.length}`
  );

  const comImagem =
    normalizados.filter(
      (item) =>
        item.imagemPrincipal
    );

  const semImagem =
    normalizados.filter(
      (item) =>
        !item.imagemPrincipal
    );

  console.log(
    `Com imagem principal: ${comImagem.length}`
  );

  console.log(
    `Sem imagem principal: ${semImagem.length}`
  );

  const comValorInicial =
    normalizados.filter(
      (item) =>
        item.valorInicial
    );

  const semValorInicial =
    normalizados.filter(
      (item) =>
        !item.valorInicial
    );

  console.log(
    `Com valor inicial: ${comValorInicial.length}`
  );

  console.log(
    `Sem valor inicial: ${semValorInicial.length}`
  );

  const imagensUnicas =
    new Set(
      comImagem.map(
        (item) =>
          item.imagemPrincipal
      )
    );

  console.log(
    `Imagens principais únicas: ${imagensUnicas.size}`
  );

  const categorias = {};

  for (
    const item
    of normalizados
  ) {
    categorias[
      item.categoria
    ] =
      (
        categorias[
          item.categoria
        ] || 0
      ) + 1;
  }

  console.log("");
  console.log(
    "Categorias detectadas:"
  );

  for (
    const [
      categoria,
      quantidade,
    ]
    of Object.entries(
      categorias
    )
  ) {
    console.log(
      `- ${categoria}: ${quantidade}`
    );
  }

  const outros =
    normalizados.filter(
      (item) =>
        item.categoria ===
        "Outros"
    );

  console.log("");

  console.log(
    `Itens ainda em Outros: ${outros.length}`
  );

  if (
    outros.length > 0
  ) {
    for (
      const item
      of outros
    ) {
      console.log(
        `- Lote ${item.lote}: ${item.titulo}`
      );
    }
  }

  const mapaImagens =
    new Map();

  for (
    const item
    of normalizados
  ) {
    const imagem =
      item.imagemPrincipal;

    if (!imagem) {
      continue;
    }

    if (
      !mapaImagens.has(
        imagem
      )
    ) {
      mapaImagens.set(
        imagem,
        []
      );
    }

    mapaImagens
      .get(
        imagem
      )
      .push(
        item.lote
      );
  }

  const duplicadas = [
    ...mapaImagens.entries(),
  ].filter(
    ([, lotesImagem]) =>
      lotesImagem.length >
      1
  );

  console.log("");

  console.log(
    `Imagens duplicadas: ${duplicadas.length}`
  );

  if (
    duplicadas.length > 0
  ) {
    for (
      const [
        imagem,
        lotesImagem,
      ]
      of duplicadas
    ) {
      console.log(
        `- Lotes ${lotesImagem.join(", ")}`
      );

      console.log(
        `  ${imagem}`
      );
    }
  }

  const lotesVerificacao =
    normalizados.filter(
      (item) =>
        item.lote === 55 ||
        item.lote === 92 ||
        item.lote === 198
    );

  console.log("");
  console.log(
    "Verificação dos lotes 55, 92 e 198:"
  );

  for (
    const item
    of lotesVerificacao
  ) {
    console.log(
      `- Lote ${item.lote}`
    );

    console.log(
      `  Categoria: ${item.categoria}`
    );

    console.log(
      `  Imagem: ${item.imagemPrincipal}`
    );
  }

  console.log("");
  console.log(
    "Arquivo gerado:"
  );

  console.log(
    OUTPUT_FILE
  );

  console.log("");

  console.log(
    "✓ NORMALIZAÇÃO V6 CONCLUÍDA"
  );

  console.log("");
}

main().catch(
  (error) => {
    console.error("");

    console.error(
      "ERRO NA NORMALIZAÇÃO:"
    );

    console.error(
      error
    );

    process.exit(1);
  }
);