import { chromium } from "playwright";

const LOTES = [
  {
    lote: 92,
    id: "33150940",
    url: "https://www.bastosleiloes.com.br/peca.asp?id=33150940",
  },
  {
    lote: 198,
    id: "33152615",
    url: "https://www.bastosleiloes.com.br/peca.asp?id=33152615",
  },
];

async function main() {
  const browser = await chromium.launch({
    headless: false,
  });

  const context = await browser.newContext({
    locale: "pt-BR",
    viewport: {
      width: 1440,
      height: 1000,
    },
  });

  for (const lote of LOTES) {
    const page = await context.newPage();

    console.log("");
    console.log("=======================================");
    console.log(` LOTE ${lote.lote} - ID ${lote.id}`);
    console.log("=======================================");

    const recursos = new Set();

    page.on("request", (request) => {
      const url = request.url();

      if (
        /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url) ||
        url.includes("cloudfront") ||
        url.includes("/imagens/")
      ) {
        recursos.add(url);
      }
    });

    await page.goto(lote.url, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Espera apenas alguns segundos.
    await page.waitForTimeout(5000);

    const resultado = await page.evaluate(() => {
      const dados = [];

      for (const el of document.querySelectorAll("*")) {
        const attrs = {};

        for (const attr of el.attributes || []) {
          if (
            attr.name.includes("src") ||
            attr.name.includes("href") ||
            attr.name.includes("image") ||
            attr.name.includes("background") ||
            attr.name.includes("data") ||
            attr.name.includes("onclick")
          ) {
            attrs[attr.name] = attr.value;
          }
        }

        const style = getComputedStyle(el);

        if (
          style.backgroundImage &&
          style.backgroundImage !== "none"
        ) {
          attrs.computedBackground =
            style.backgroundImage;
        }

        if (Object.keys(attrs).length) {
          dados.push({
            tag: el.tagName,
            attrs,
          });
        }
      }

      return {
        dados,
        html: document.documentElement.innerHTML,
      };
    });

    console.log("");
    console.log("---- REFERÊNCIAS AO ID DA PEÇA ----");

    const relacionados = resultado.dados.filter((item) =>
      JSON.stringify(item)
        .toLowerCase()
        .includes(lote.id.toLowerCase())
    );

    if (relacionados.length) {
      for (const item of relacionados) {
        console.log(JSON.stringify(item, null, 2));
      }
    } else {
      console.log("Nenhuma referência direta ao ID encontrada.");
    }

    console.log("");
    console.log("---- URLs DE IMAGEM CARREGADAS ----");

    for (const url of recursos) {
      console.log(url);
    }

    console.log("");
    console.log("---- POSSÍVEIS JPG/JPEG NO HTML ----");

    const urls =
      resultado.html.match(
        /(?:https?:)?\/\/[^"'<> ]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'<> ]*)?/gi
      ) || [];

    const unicas = [...new Set(urls)];

    for (const url of unicas) {
      console.log(url);
    }

    console.log("");
    console.log("Página analisada.");

    await page.close();
  }

  await browser.close();

  console.log("");
  console.log("DIAGNÓSTICO FINALIZADO.");
}

main().catch((error) => {
  console.error("ERRO:");
  console.error(error);
  process.exit(1);
});