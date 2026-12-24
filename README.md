# `@skdatalabs` / `plugin-skarbitra` (`v1.1.2` — Zero-Custody ElizaOS & TypeScript Agent Plugin)

[![npm version](https://img.shields.io/npm/v/plugin-skarbitra?color=0ea5e9&label=plugin-skarbitra)](https://www.npmjs.com/package/plugin-skarbitra)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981)](./package.json)
[![Base ERC-8004 #1234420](https://img.shields.io/badge/Base_ERC--8004-%231234420-10b981)](https://8004scan.io/agents/base/1234420)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Zero-Custody Polymarket CLOB V2 (`pUSD`), Fee-Adjusted NegRisk Arbitrage, Solana `Token-2022` Anti-Rug & Router-Allowlisted Multi-Chain Swap / Relay Bridge Plugin for ElizaOS (`v1.1.2`)**

`plugin-skarbitra` connects ElizaOS and TypeScript AI agents to **SKArbitra v8.6.0** (`https://trade.skdatalabs.com`, **`$0.00` free API**) with **zero private keys** and **zero runtime npm dependencies**. Every trade action strips secret-looking parameters before outbound calls, verifies returned EVM contract targets (`unsignedTransaction.to` and multi-step Relay `steps[]`) against hardcoded audited router addresses, and hands the user a one-click non-custodial **`browserSignUrl`** (`https://trade.skdatalabs.com/sign?...`).

## Hardcoded Client-Side Router Allowlist (`AUDITED_EVM_ROUTERS`)

Before `plugin-skarbitra` surfaces any EVM swap or cross-chain bridge payload to an agent or user, it verifies that every transaction target matches one of three audited contracts (failing closed if an unknown contract appears):

| Protocol | Canonical Contract Address | Fee & Security Verification |
| :--- | :--- | :--- |
| **Velora Augustus v6.2** | `0x6a000f20005980200259b80c5102003040001068` | `8 bps` (`0.08%`) same-chain EVM DEX aggregation |
| **KyberSwap MetaAggregationRouterV2** | `0x6131b5fae19ea4f9d964eac0408e4408b66337b5` | `8 bps` (`0.08%`) same-chain EVM DEX aggregation |
| **Relay Depository V2** | `0x4cd00e387622c35bddb9b4c962c136462338bc31` | `12 bps` (`0.12%`) cross-chain bridge; **`0 bps` (`0.00%`) on Polygon Polymarket deposits up to `$25,000`** (`12 bps` above `$25,000`), server-verified EIP-712 `orderId` + pinned solver `0xf70da97812cb96acdf810712aa562db8dfa3dbef` |

On **Polymarket CLOB V2 (`pUSD`)**, orders embed public `builderCode` `0x7074929bc31e74ccad1b34a2e0514f472762d62038ff8fbf4af266377e8bfb1d` (**`25 bps` (`0.25%`) taker / `5 bps` (`0.05%`) maker** builder fee; `$0.00` API fee) and open directly in `https://trade.skdatalabs.com/sign?venue=polymarket` for browser signing against `clob.polymarket.com`. On **Solana**, swaps and Pump.fun / PumpSwap trades carry a **`15 bps` (`0.15%`)** atomic fee with pre-sign `Token-2022` `PermanentDelegate` blocking.

## Quickstart for ElizaOS & TypeScript Agent Builders

### 1. Install (`0` Transitive Runtime Dependencies)

```bash
npm install plugin-skarbitra@1.1.2
```

### 2. Register in Your ElizaOS Character / Agent Runtime

```ts
import { skarbitraPlugin, AUDITED_EVM_ROUTERS } from "plugin-skarbitra";

export const character = {
  name: "QuantDeskAgent",
  plugins: [skarbitraPlugin],
};

console.log("Enforced EVM router allowlist:", AUDITED_EVM_ROUTERS);
```

### 3. Included Zero-Custody Agent Actions

1. **`SCAN_POLYMARKET_NEGRISK_ARB`** — Calls `/v1/polymarket/negrisk-arb` to detect closed-set multi-outcome Dutch-book discounts net of market fees and the `25 bps` builder taker fee, returning direct `/sign?venue=polymarket` execution links.
2. **`BUILD_POLYMARKET_CLOB_V2_ORDER`** — Resolves live CTF v1 markets, computes fee-inclusive `pUSD` collateral requirements (`25 bps` taker / `5 bps` maker), and returns `browserSignUrl` + `zeroFeePolygonDepositSignUrl` (`0 bps <= $25,000`).
3. **`CHECK_POLYMARKET_CLOB_V2_DOCTOR`** — Runs a read-only 15-call Polygon RPC readiness audit across `Direct EOA (0)`, `Poly Proxy (1)`, and `Gnosis Safe (2)` funders.
4. **`BUILD_VERIFIED_MULTICHAIN_SWAP`** — Requests `/v1/execute/safe-swap` or `/v1/solana/build-tx`, enforces client-side `AUDITED_EVM_ROUTERS` validation across `unsignedTransaction.to` and `steps[]` (allowing only exact `0x095ea7b3` ERC-20 `approve` on `tokenIn` plus the allowlisted router/depository), and returns `browserSignUrl`.

### 4. Execution Options After Action Output

- **Browser Wallet (Zero CLI)**: User clicks `browserSignUrl` and signs in **MetaMask / Rabby** (`Polymarket CLOB V2` & `EVM/Relay`) or **Phantom / Solflare** (`Solana`).
- **Headless Local Bot CLI**: Pair with [`skarbitra-trader@1.1.3`](https://www.npmjs.com/package/skarbitra-trader):

```bash
npx -y skarbitra-trader@1.1.3 doctor
npx -y skarbitra-trader@1.1.3 poly-order --query bitcoin --side BUY --price 0.45 --size 10
```

## Security Invariants & Verification

- **Outbound Parameter Sanitizer**: Automatically strips any key matching `/private|secret|mnemonic|seed|passphrase|apikey|token$/i` while preserving safe trade identifiers (`tokenIn`, `tokenOut`, `fundToken`, `tokenId`).
- **Run Unit Tests**: `npm test` (`4/4` Node TAP checks).

## License

MIT (`LICENSE`) — SK Data Labs (`https://skdatalabs.com` · `https://trade.skdatalabs.com`).
