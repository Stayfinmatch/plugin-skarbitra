// plugin-skarbitra v1.1.2 — 100% Zero-Custody ElizaOS v2 Plugin
// SECURITY INVARIANT: Zero private keys read, accepted, or stored. Zero npm dependencies.
// Calls public read-only & unsigned payload endpoints on https://trade.skdatalabs.com ($0.00 API fee).

export const SKARBITRA_TRADE_API = "https://trade.skdatalabs.com";
export const AUDITED_EVM_ROUTERS = Object.freeze({
  veloraAugustusV6_2: "0x6a000f20005980200259b80c5102003040001068",
  kyberSwapMetaRouterV2: "0x6131b5fae19ea4f9d964eac0408e4408b66337b5",
  relayEvmDepositoryV2: "0x4cd00e387622c35bddb9b4c962c136462338bc31",
});

const SAFE_TOKEN_PARAM_KEYS = new Set([
  "tokenId",
  "tokenIn",
  "tokenOut",
  "fundToken",
  "fromToken",
  "toToken",
  "collateralToken",
]);

function stripAccidentalSecrets(params = {}) {
  const clean = { ...params };
  for (const k of Object.keys(clean)) {
    if (/key|secret|seed|mnemonic|passphrase|token/i.test(k) && !SAFE_TOKEN_PARAM_KEYS.has(k)) {
      delete clean[k];
    }
  }
  return clean;
}

async function fetchTradeJson(pathname, method = "GET", bodyObj = null, fetchImpl = globalThis.fetch) {
  const url = `${SKARBITRA_TRADE_API}${pathname}`;
  const init = {
    method,
    headers: {
      Accept: "application/json",
      "User-Agent": "elizaos-plugin-skarbitra/1.1.2",
      ...(bodyObj !== null ? { "Content-Type": "application/json" } : {}),
    },
    ...(bodyObj !== null ? { body: JSON.stringify(bodyObj) } : {}),
  };
  const resp = await fetchImpl(url, init);
  const text = await resp.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: resp.ok, status: resp.status, raw: text.slice(0, 1000) };
  }
}

export async function getPolymarketNegRiskArb(limit = 10, fetchImpl = globalThis.fetch) {
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  return fetchTradeJson(`/v1/polymarket/negrisk-arb?limit=${safeLimit}`, "GET", null, fetchImpl);
}

export async function buildPolymarketClobV2OrderTemplate(params = {}, fetchImpl = globalThis.fetch) {
  const cleanParams = stripAccidentalSecrets({ collateralType: "pusd", ...params });
  return fetchTradeJson("/v1/polymarket/build-order", "POST", cleanParams, fetchImpl);
}

export async function buildVerifiedSafeSwapCalldata(params = {}, fetchImpl = globalThis.fetch) {
  const cleanParams = stripAccidentalSecrets(params);
  const quote = await fetchTradeJson("/v1/execute/safe-swap", "POST", cleanParams, fetchImpl);
  if (quote && typeof quote === "object") {
    const allowSet = new Set(Object.values(AUDITED_EVM_ROUTERS));
    const candidateTarget =
      (quote.unsignedTransaction && typeof quote.unsignedTransaction.to === "string" && quote.unsignedTransaction.to) ||
      (quote.tx && typeof quote.tx.to === "string" && quote.tx.to) ||
      (Array.isArray(quote.steps) &&
        quote.steps
          .flatMap((s) => (Array.isArray(s?.items) ? s.items : []))
          .map((it) => it?.data?.to)
          .find((to) => typeof to === "string" && allowSet.has(to.toLowerCase()))) ||
      null;

    const verified = typeof candidateTarget === "string" && allowSet.has(candidateTarget.toLowerCase());
    quote.clientRouterAllowlistVerified = verified;
    quote.clientRouterVerified = verified;
  }
  return quote;
}

export const skarbitraPlugin = {
  name: "plugin-skarbitra",
  description:
    "Zero-custody Polymarket CLOB V2 (pUSD) unsigned order builder (SKArbitra Builder: 25 bps taker / 5 bps maker, $0.00 API fee), fee-adjusted NegRisk arbitrage scanner, and Solana Token-2022 / EVM router-allowlist swap & Relay bridge plugin (0 private keys, 0 runtime dependencies).",
  privateKeyCustody: "NEVER",
  actions: [
    {
      name: "SKARBITRA_POLYMARKET_NEGRISK_ARB",
      similes: ["POLYMARKET_ARB", "NEGRISK_SCAN", "PREDICTION_MARKET_ARB"],
      description:
        "Scans live Polymarket multi-outcome NegRisk markets for fee-adjusted arbitrage dispersion net of Polymarket exchange & 25 bps builder taker fees ($0.00 public API, read-only).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await getPolymarketNegRiskArb(options.limit || 10);
        if (typeof callback === "function") callback({ text: JSON.stringify(data, null, 2) });
        return data;
      },
      examples: [],
    },
    {
      name: "SKARBITRA_POLYMARKET_ORDER_TEMPLATE",
      similes: ["POLYMARKET_ORDER_TEMPLATE", "POLYMARKET_CLOB_V2_QUOTE"],
      description:
        "Builds an unsigned Polymarket CLOB V2 (pUSD) order template, 1-click browserSignUrl (/sign?venue=polymarket), and @polymarket/client snippet (25 bps taker / 5 bps maker builder fee, $0.00 API fee, zero private keys).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await buildPolymarketClobV2OrderTemplate(options);
        if (typeof callback === "function") callback({ text: JSON.stringify(data, null, 2) });
        return data;
      },
      examples: [],
    },
    {
      name: "SKARBITRA_SAFE_SWAP_QUOTE",
      similes: ["SAFE_SWAP_QUOTE", "UNSIGNED_DEX_CALLDATA", "SOLANA_TOKEN2022_PREFLIGHT"],
      description:
        "Runs Solana Token-2022 / EVM anti-rug preflight and returns router-allowlist-verified unsigned DEX or Relay bridge calldata + browserSignUrl (Velora v6.2 / KyberSwap v2 / RelayDepository; never signs or accepts keys).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await buildVerifiedSafeSwapCalldata(options);
        if (typeof callback === "function") callback({ text: JSON.stringify(data, null, 2) });
        return data;
      },
      examples: [],
    },
  ],
};

export default skarbitraPlugin;
