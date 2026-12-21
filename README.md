# `plugin-skarbitra` (v1.1.1 — Zero-Custody, Zero-Dependency ElizaOS v2 Plugin)

Non-custodial **ElizaOS** market-intelligence and unsigned payload builder plugin powered by **SKArbitra / SK Data Labs** (`https://trade.skdatalabs.com`, ERC-8004 Base Agent `#1234420`).

## Security & Audit Properties (Verifiable in <5 Seconds)

- **Zero Private Keys (`privateKeyCustody: "NEVER"`)**: `elizaos.plugin.json` requests **0** secret environment variables (`configSchema.properties: {}`). No private keys, mnemonics, or seed phrases are ever read, accepted, signed, or transmitted.
- **Zero Runtime Dependencies (`"dependencies": {}`)**: Uses native Node 18+ `fetch` with zero third-party npm packages in the dependency tree.
- **Read-Only & Unsigned Templates Only (`$0.00` Public API)**:
  - `SKARBITRA_POLYMARKET_NEGRISK_ARB` — Fee-adjusted Polymarket Multi-Outcome NegRisk & Dutch-Book arbitrage dispersion (`GET https://trade.skdatalabs.com/v1/polymarket/negrisk-arb`).
  - `SKARBITRA_POLYMARKET_ORDER_TEMPLATE` — Unsigned Polymarket CLOB V2 (`pUSD`) order parameters & `@polymarket/clob-client-v2` snippets under Verified Polymarket Builder `SKArbitra` (`0 bps` extra trader surcharge; attribution spec: `GET https://api.skdatalabs.com/v1/builder/attribution-spec`).
  - `SKARBITRA_SAFE_SWAP_QUOTE` — Solana Token-2022 (`PermanentDelegate` / `DefaultFrozen`) & EVM anti-rug preflight + client-side router-allowlist check against Velora Augustus v6.2 (`0x6a000f20005980200259b80c5102003040001068`) and KyberSwap MetaAggregationRouterV2 (`0x6131B5fae19EA4f9D964eAc0408E4408b66337b5`).

## Install & Run Verification Suite

Install from npm (`0` external dependencies):

```bash
npm install plugin-skarbitra@1.1.1
```

Or run the `3/3` zero-dependency Node TAP security test suite in an isolated `/tmp` subshell:

```bash
(rm -rf /tmp/plugin-skarbitra-verify && git clone -q https://github.com/Stayfinmatch/plugin-skarbitra.git /tmp/plugin-skarbitra-verify && cd /tmp/plugin-skarbitra-verify && npm test && rm -rf /tmp/plugin-skarbitra-verify)
```

## License

MIT (`LICENSE` included in both GitHub repository and npm tarball).
