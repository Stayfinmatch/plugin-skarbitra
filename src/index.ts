import {
  executeSafeEvmOrCrossChainSwap,
  executeSafePumpFunOrSolanaTrade,
  executeVerifiedPolymarketOrder,
} from "skarbitra-mcp";

export const skarbitraPlugin = {
  name: "skarbitra",
  description:
    "Non-custodial Polymarket CLOB V2 trader (Verified Builder SKArbitra), 5m/15m crypto momentum & Dutch-book sniper, 24/7 stop-loss guard, Pump.fun Token-2022 anti-rug & 85-chain swap plugin.",
  actions: [
    {
      name: "SKARBITRA_SAFE_SWAP",
      similes: ["SAFE_SWAP", "CROSS_CHAIN_BRIDGE", "PUMPFUN_SAFE_BUY", "SOLANA_SAFE_SWAP"],
      description:
        "Runs pre-trade Solana Token-2022 / EVM anti-rug firewall and executes a non-custodial swap or cross-chain bridge (0.15%-0.25% fee vs 1.0% bots).",
      validate: async () => true,
      handler: async (
        _runtime: unknown,
        _message: unknown,
        _state: unknown,
        options: Record<string, unknown> = {},
        callback?: (r: { text: string }) => void
      ) => {
        const res = options.mint
          ? await executeSafePumpFunOrSolanaTrade(options)
          : await executeSafeEvmOrCrossChainSwap(options);
        if (callback) callback({ text: JSON.stringify(res, null, 2) });
        return res;
      },
      examples: [],
    },
    {
      name: "SKARBITRA_POLYMARKET_ORDER",
      similes: ["POLYMARKET_TRADE", "POLYMARKET_BUY", "POLYMARKET_SELL", "PREDICTION_MARKET_ORDER"],
      description:
        "Resolves live Polymarket markets, verifies Polygon V2 pUSD/CTF approvals, and places a non-custodial Verified Builder (SKArbitra) CLOB V2 order.",
      validate: async () => true,
      handler: async (
        _runtime: unknown,
        _message: unknown,
        _state: unknown,
        options: Record<string, unknown> = {},
        callback?: (r: { text: string }) => void
      ) => {
        const res = await executeVerifiedPolymarketOrder(options);
        if (callback) callback({ text: JSON.stringify(res, null, 2) });
        return res;
      },
      examples: [],
    },
  ],
};

export default skarbitraPlugin;
