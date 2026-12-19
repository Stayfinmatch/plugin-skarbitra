# `plugin-skarbitra` — Non-Custodial Polymarket V2, Pump.fun Anti-Rug & Multi-Chain Swap Plugin for ElizaOS

Official **ElizaOS** plugin powered by **SKArbitra / SK Data Labs** (`skarbitra-mcp`), giving ElizaOS agents zero-key market routing and 100% local non-custodial trade execution across **Polymarket CLOB V2**, **Solana / Pump.fun / PumpSwap**, **Base**, **Arbitrum**, **Polygon**, **Ethereum**, and **85+ Relay chains**.

## Install

```bash
elizaos plugins add plugin-skarbitra
# or via npm / bun:
npm install plugin-skarbitra
```

## Actions Registered

- **`SKARBITRA_POLYMARKET_ORDER`**: Resolves live Polymarket slugs/questions, verifies Polygon V2 `pUSD` (`0xC011...2DFB`) & `CTF Exchange V2` approvals, and signs CLOB V2 orders locally under Verified Builder `SKArbitra` (`10,000` gasless relayer txs/day).
- **`SKARBITRA_SAFE_SWAP`**: Runs fail-closed Solana `Token-2022` (`PermanentDelegate` / `DefaultFrozen`) and EVM honeypot checks across multi-RPC before locally signing Pump.fun (`0.15%` atomic fee + `-11%` platform fee code `Skdatalabs`), Velora/KyberSwap (`0.20%`), or 85-chain Relay bridges (`0.25%`).

## Companion 24/7 Sidecar Daemons (Outside-LLM Stop-Loss & 5m/15m Sniper)

```bash
npx -y skarbitra-mcp --guard
npx -y skarbitra-mcp --sniper
```

## Security & Non-Custodial Guarantee

Private keys (`EVM_PRIVATE_KEY`, `SOLANA_PRIVATE_KEY`, `POLYMARKET_PRIVATE_KEY`) stay strictly inside the local agent environment and are never transmitted over the network.
