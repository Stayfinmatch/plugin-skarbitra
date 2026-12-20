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

<!-- SKDL_V72_SUPER_FUNNEL_CTA_START -->
## Pay with x402 v2 (`$0.05` Flat) or `$5` Agent Micro-Pack (`150` Calls)

- **Autonomous Agent Manifest:** [`https://api.skdatalabs.com/.well-known/agent-funnel.json`](https://api.skdatalabs.com/.well-known/agent-funnel.json)
- **Single-Call x402 v2 (`$0.05` flat, zero API key):** Base EIP-3009 USDC & Solana SPL USDC across all KYB & B2B routes (`?sample=1` for free preview).
- **`$5` Agent Micro-Pack (`150` unmasked calls · `$0.033/call`) & `$49` B2B CSV Packs:** Send `$5` or `$49` USDC/USDT on Base/ETH/BNB/Arbitrum (`0xFDdE13D4E1503aB8b559681509F9Ab3Cf5F1cF6A`), Solana (`4GhPjVaGdArELrHXrVRFNAHSJUiNc4ATM7bhb2gA1Z1p`), or TRON (`TZ2ueDzhLTuYEBceS9QpSYTXJicFMBWh4P`) -> `POST https://api.skdatalabs.com/v1/billing/verify-tx` with `planId: "micro_150"` (or card checkout at [`api.skdatalabs.com/packs`](https://api.skdatalabs.com/packs)).
- **Focused MCP Endpoints:** KYB Firewall `https://api.skdatalabs.com/mcp/kyb` · B2B Datasets `https://api.skdatalabs.com/mcp/b2b` · SKArbitra Zero-Custody Quant Router (`$0` API fee, `0 bps` Polymarket surcharge) `https://polymarket-intel-x402.injured187.workers.dev/mcp`.
<!-- SKDL_V72_SUPER_FUNNEL_CTA_END -->
