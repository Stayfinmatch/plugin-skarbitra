// plugin-skarbitra v1.1.1 — 100% Zero-Custody ElizaOS v2 Plugin
// SECURITY INVARIANT: Zero private keys read, accepted, or stored. Zero npm dependencies.
// Calls public read-only & unsigned payload endpoints on https://trade.skdatalabs.com ($0.00 API fee).

export const SKARBITRA_TRADE_API = "https://trade.skdatalabs.com";
export const AUDITED_EVM_ROUTERS = Object.freeze({
  veloraAugustusV6_2: "0x6a000f20005980200259b80c5102003040001068",
  kyberSwapMetaRouterV2: "0x6131b5fae19ea4f9d964eac0408e4408b66337b5",
});

async function fetchTradeJson(pathname, method = "GET", bodyObj = null, fetchImpl = globalThis.fetch) {
  const url = `${SKARBITRA_TRADE_API}${pathname}`;
  const init = {
    method,
    headers: {
      Accept: "application/json",
      "User-Agent": "elizaos-plugin-skarbitra/1.1.1",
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
  const cleanParams = { collateralType: "pusd", ...params };
  for (const k of Object.keys(cleanParams)) {
    if (/key|secret|seed|mnemonic|token/i.test(k) && k !== "tokenId" && k !== "fromToken" && k !== "toToken") {
      delete cleanParams[k];
    }
  }
  return fetchTradeJson("/v1/polymarket/build-order", "POST", cleanParams, fetchImpl);
}

export async function buildVerifiedSafeSwapCalldata(params = {}, fetchImpl = globalThis.fetch) {
  const cleanParams = { ...params };
  for (const k of Object.keys(cleanParams)) {
    if (/key|secret|seed|mnemonic/i.test(k)) {
      delete cleanParams[k];
    }
  }
  const quote = await fetchTradeJson("/v1/execute/safe-swap", "POST", cleanParams, fetchImpl);
  if (quote && quote.tx && typeof quote.tx.to === "string") {
    const lowTo = quote.tx.to.toLowerCase();
    const allowlisted = Object.values(AUDITED_EVM_ROUTERS).includes(lowTo);
    quote.clientRouterAllowlistVerified = allowlisted;
  }
  return quote;
}

export const skarbitraPlugin = {
  name: "plugin-skarbitra",
  description:
    "Zero-custody Polymarket CLOB V2 (pUSD) unsigned order builder (Verified Builder SKArbitra), fee-adjusted NegRisk arbitrage scanner, and Solana Token-2022 / EVM router-allowlist swap quote plugin (0 private keys, 0 runtime dependencies).",
  privateKeyCustody: "NEVER",
  actions: [
    {
      name: "SKARBITRA_POLYMARKET_NEGRISK_ARB",
      similes: ["POLYMARKET_ARB", "NEGRISK_SCAN", "PREDICTION_MARKET_ARB"],
      description:
        "Scans live Polymarket multi-outcome NegRisk markets for fee-adjusted arbitrage dispersion ($0.00 public API, read-only).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await getPolymarketNegRiskArb(options.limit || 10);
        if (typeof callback === "function") {
          callback({ text: JSON.stringify(data, null, 2) });
        }
        return data;
      },
      examples: [],
    },
    {
      name: "SKARBITRA_POLYMARKET_ORDER_TEMPLATE",
      similes: ["POLYMARKET_ORDER_TEMPLATE", "POLYMARKET_CLOB_V2_QUOTE"],
      description:
        "Builds an unsigned Polymarket CLOB V2 (pUSD) order template and @polymarket/clob-client-v2 snippet under Verified Builder SKArbitra (0 bps extra surcharge, zero private keys).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await buildPolymarketClobV2OrderTemplate(options);
        if (typeof callback === "function") {
          callback({ text: JSON.stringify(data, null, 2) });
        }
        return data;
      },
      examples: [],
    },
    {
      name: "SKARBITRA_SAFE_SWAP_QUOTE",
      similes: ["SAFE_SWAP_QUOTE", "UNSIGNED_DEX_CALLDATA", "SOLANA_TOKEN2022_PREFLIGHT"],
      description:
        "Runs Solana Token-2022 / EVM anti-rug preflight and returns router-allowlist-verified unsigned DEX calldata (Velora Augustus v6.2 / KyberSwap MetaAggregationRouterV2; never signs or accepts keys).",
      validate: async () => true,
      handler: async (_runtime, _message, _state, options = {}, callback) => {
        const data = await buildVerifiedSafeSwapCalldata(options);
        if (typeof callback === "function") {
          callback({ text: JSON.stringify(data, null, 2) });
        }
        return data;
      },
      examples: [],
    },
  ],
};

export default skarbitraPlugin;
