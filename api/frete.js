// Função da Vercel: calcula o frete com a Melhor Envio.
// A chave (token) fica guardada nas variáveis de ambiente da Vercel, nunca na página.
//
// Variáveis de ambiente (Vercel → Settings → Environment Variables):
//   ME_TOKEN       token de acesso da Melhor Envio (permissão "shipping-calculate")
//   CEP_ORIGEM     CEP de onde as encomendas saem, só números (ex.: 01001000)
//   ME_USER_AGENT  exigido pela Melhor Envio: "Spectrart (seu-email@exemplo.com)"
//   ME_AMBIENTE    "producao" (padrão) ou "sandbox" para testes

// Peso (kg) e embalagem (cm) de cada produto.
// ATENÇÃO: valores estimados. Confirme com as embalagens reais.
const PRODUTOS = {
  ecobag:          { nome: "Ecobag",         preco: 34.99, peso: 0.20, largura: 25, altura: 3,  comprimento: 30 },
  necessaire:      { nome: "Nécessaire",     preco: 14.99, peso: 0.10, largura: 15, altura: 4,  comprimento: 20 },
  camiseta:        { nome: "Camiseta",       preco: 39.99, peso: 0.25, largura: 25, altura: 4,  comprimento: 30 },
  caneca:          { nome: "Caneca",         preco: 29.99, peso: 0.50, largura: 12, altura: 12, comprimento: 14 },
  "pano-de-prato": { nome: "Pano de prato",  preco: 3.99,  peso: 0.10, largura: 20, altura: 2,  comprimento: 25 },
  vela:            { nome: "Vela aromática", preco: 39.99, peso: 0.60, largura: 12, altura: 10, comprimento: 12 },
};

const URLS = {
  producao: "https://melhorenvio.com.br/api/v2/me/shipment/calculate",
  sandbox: "https://sandbox.melhorenvio.com.br/api/v2/me/shipment/calculate",
};

function so_numeros(v) {
  return String(v || "").replace(/\D/g, "");
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Use POST." });
  }

  const { ME_TOKEN, CEP_ORIGEM, ME_USER_AGENT } = process.env;
  const ambiente = process.env.ME_AMBIENTE === "sandbox" ? "sandbox" : "producao";
  if (!ME_TOKEN || !CEP_ORIGEM || !ME_USER_AGENT) {
    return res.status(503).json({ erro: "Cálculo de frete ainda não configurado." });
  }

  let corpo = req.body;
  if (typeof corpo === "string") {
    try { corpo = JSON.parse(corpo); } catch { corpo = {}; }
  }
  corpo = corpo || {};

  const cep = so_numeros(corpo.cep);
  const produto = PRODUTOS[corpo.produto];
  const quantidade = Math.min(Math.max(parseInt(corpo.quantidade, 10) || 1, 1), 50);

  if (cep.length !== 8) return res.status(400).json({ erro: "CEP inválido. Use 8 números." });
  if (!produto) return res.status(400).json({ erro: "Produto inválido." });

  const pedido = {
    from: { postal_code: so_numeros(CEP_ORIGEM) },
    to: { postal_code: cep },
    products: [
      {
        id: corpo.produto,
        width: produto.largura,
        height: produto.altura,
        length: produto.comprimento,
        weight: produto.peso,
        insurance_value: produto.preco,
        quantity: quantidade,
      },
    ],
    options: { receipt: false, own_hand: false },
  };

  let resposta;
  try {
    resposta = await fetch(URLS[ambiente], {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${ME_TOKEN}`,
        "User-Agent": ME_USER_AGENT,
      },
      body: JSON.stringify(pedido),
    });
  } catch {
    return res.status(502).json({ erro: "Não foi possível falar com a Melhor Envio agora." });
  }

  if (!resposta.ok) {
    return res.status(502).json({ erro: "A Melhor Envio não conseguiu calcular agora." });
  }

  const servicos = await resposta.json().catch(() => []);
  const todas = (Array.isArray(servicos) ? servicos : [])
    .filter((s) => !s.error && (s.custom_price || s.price))
    .map((s) => {
      const transportadora = s.company && s.company.name ? s.company.name : "";
      let servico = String(s.name || "").trim();
      // evita nome repetido, ex.: "Loggi" + "Loggi Ponto" → "Loggi" + "Ponto"
      if (transportadora && servico.toLowerCase().startsWith(transportadora.toLowerCase() + " ")) {
        servico = servico.slice(transportadora.length).trim();
      }
      return {
        transportadora,
        servico,
        preco: Number(s.custom_price || s.price),
        prazo: Number(s.custom_delivery_time || s.delivery_time) || null,
      };
    })
    .sort((a, b) => a.preco - b.preco);

  // As 5 mais baratas + PAC e SEDEX dos Correios sempre que estiverem disponíveis
  const ehCorreios = (o) => /correios/i.test(o.transportadora) && /^(pac|sedex)$/i.test(o.servico);
  const escolhidas = todas.slice(0, 5);
  todas.filter(ehCorreios).forEach((o) => { if (!escolhidas.includes(o)) escolhidas.push(o); });
  const opcoes = escolhidas.sort((a, b) => a.preco - b.preco);

  if (!opcoes.length) {
    return res.status(404).json({ erro: "Nenhuma opção de envio para esse CEP." });
  }
  return res.status(200).json({ produto: produto.nome, quantidade, opcoes });
}

module.exports = handler;
module.exports.PRODUTOS = PRODUTOS;
