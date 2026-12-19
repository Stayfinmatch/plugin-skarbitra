# `plugin-skarbitra` — Non-Custodial Polymarket V2, Pump.fun Anti-Rug & Multi-Chain Swap Plugin for ElizaOS

Official **ElizaOS** plugin powered by **SKArbitra / SK Data Labs** (`skarbitra-mcp`), giving ElizaOS agents zero-key market routing and 100% local non-custodial trade execution across **Polymarket CLOB V2**, **Solana / Pump.fun / PumpSwap**, **Base**, **Arbitrum**, **Polygon**, **Ethereum**, and **85+ Relay chains**.

## Install

```bash
elizaos plugins add plugin-skarbitra
# or via npm / bun:
npm install plugin-skarbitra
```

## Key Features ($0.00 API Call Cost)

- **Official Verified Polymarket Builder (`SKArbitra`):** Auto-resolves live markets, verifies Polygon V2 `pUSD` & `CTF Exchange V2` approvals, and signs CLOB V2 orders locally (`10,000` gasless relayer txs/day).
- **24/7 Polymarket 5m/15m Momentum Sniper & Stop-Loss Sidecar:** Launch companion outside-LLM watchers via `npx -y skarbitra-mcp --guard` and `npx -y skarbitra-mcp --sniper`.
- **Fail-Closed Solana `Token-2022` Anti-Rug Firewall:** Blocks `PermanentDelegate` wallet-drain hooks and `DefaultFrozen` honeypots across multi-RPC before local signing (`0.15%` atomic fee vs `1.0%` Telegram bots + `-11%` Pump.fun fee code `Skdatalabs` at `https://pump.fun/u/Skdatalabs`).
- **Strict Self-Custody:** Private keys (`EVM_PRIVATE_KEY`, `SOLANA_PRIVATE_KEY`, `POLYMARKET_PRIVATE_KEY`) remain strictly in the agent's local `.env` and are never transmitted over the network.
