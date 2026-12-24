import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import skarbitraPlugin, {
  SKARBITRA_TRADE_API,
  AUDITED_EVM_ROUTERS,
  getPolymarketNegRiskArb,
  buildPolymarketClobV2OrderTemplate,
  buildVerifiedSafeSwapCalldata,
} from "../dist/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("package.json, elizaos.plugin.json, and LICENSE metadata match v1.1.2 with zero dependencies", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "elizaos.plugin.json"), "utf8"));
  const license = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8");

  assert.equal(pkg.name, "plugin-skarbitra");
  assert.equal(pkg.version, "1.1.2");
  assert.equal(pkg.license, "MIT");
  assert.deepEqual(pkg.dependencies || {}, {});
  assert.equal(manifest.version, "1.1.2");
  assert.deepEqual(manifest.configSchema.properties, {});
  assert.match(license, /^MIT License/);
});

test("zero private-key custody invariant & honest 25/5 bps Polymarket disclosure", () => {
  assert.equal(skarbitraPlugin.privateKeyCustody, "NEVER");
  assert.equal(SKARBITRA_TRADE_API, "https://trade.skdatalabs.com");
  assert.equal(skarbitraPlugin.description.includes("25 bps taker / 5 bps maker"), true);
  assert.equal(skarbitraPlugin.description.includes("0 bps extra"), false);

  for (const rel of ["dist/index.js", "src/index.ts", "elizaos.plugin.json", "README.md"]) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const forbidden of [
      "EVM_" + "PRIVATE_KEY",
      "SOLANA_" + "PRIVATE_KEY",
      "POLYMARKET_" + "PRIVATE_KEY",
      "privateKey" + "ToAccount",
      "eth_sendRawTransaction",
      "signTransaction",
    ]) {
      assert.equal(content.includes(forbidden), false, `${rel} must not contain ${forbidden}`);
    }
  }
});

test("sanitizer preserves tokenIn, tokenOut, fundToken, tokenId while stripping secrets", async () => {
  let capturedBody = null;
  const mockFetch = async (_url, init) => {
    capturedBody = init && init.body ? JSON.parse(init.body) : null;
    return new Response(
      JSON.stringify({
        ok: true,
        browserSignUrl: "https://trade.skdatalabs.com/sign?venue=polymarket&assetId=12345",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  const orderRes = await buildPolymarketClobV2OrderTemplate(
    {
      tokenId: "12345",
      fundToken: "USDC",
      price: 0.52,
      size: 20,
      accidentalPrivateKey: "STRIP_ME",
      apiTokenSecret: "STRIP_ME",
    },
    mockFetch
  );
  assert.equal(orderRes.ok, true);
  assert.equal(capturedBody.tokenId, "12345");
  assert.equal(capturedBody.fundToken, "USDC");
  assert.equal("accidentalPrivateKey" in capturedBody, false);
  assert.equal("apiTokenSecret" in capturedBody, false);
});

test("verifies real production unsignedTransaction.to AND Relay steps against AUDITED_EVM_ROUTERS", async () => {
  let capturedSwapBody = null;
  const mockVeloraFetch = async (_url, init) => {
    capturedSwapBody = JSON.parse(init.body);
    return new Response(
      JSON.stringify({
        ok: true,
        unsignedTransaction: { to: "0x6A000F20005980200259B80c5102003040001068", data: "0x1234" },
        browserSignUrl: "https://trade.skdatalabs.com/sign?chain=base&in=USDC&out=ETH",
      }),
      { status: 200 }
    );
  };

  const veloraRes = await buildVerifiedSafeSwapCalldata(
    { originChain: "base", tokenIn: "USDC", tokenOut: "ETH", amount: "10000000", secretMnemonic: "STRIP_ME" },
    mockVeloraFetch
  );
  assert.equal(capturedSwapBody.tokenIn, "USDC");
  assert.equal(capturedSwapBody.tokenOut, "ETH");
  assert.equal("secretMnemonic" in capturedSwapBody, false);
  assert.equal(veloraRes.clientRouterAllowlistVerified, true);
  assert.equal(veloraRes.clientRouterVerified, true);

  // Relay deposit verified response (steps[0]=approve ERC20, steps[1]=deposit into RelayDepository)
  const mockRelayFetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        unsignedTransaction: null,
        steps: [
          { id: "approve", items: [{ data: { to: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", data: "0x095ea7b3" } }] },
          { id: "deposit", items: [{ data: { to: AUDITED_EVM_ROUTERS.relayEvmDepositoryV2, data: "0xabcdef" } }] },
        ],
      }),
      { status: 200 }
    );
  const relayRes = await buildVerifiedSafeSwapCalldata({ originChain: "base", destinationChain: "polygon" }, mockRelayFetch);
  assert.equal(relayRes.clientRouterAllowlistVerified, true);

  // Unlisted malicious router MUST set clientRouterAllowlistVerified = false!
  const mockEvilFetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        unsignedTransaction: { to: "0x1111111111111111111111111111111111111111", data: "0xdeadbeef" },
      }),
      { status: 200 }
    );
  const evilRes = await buildVerifiedSafeSwapCalldata({ originChain: "base" }, mockEvilFetch);
  assert.equal(evilRes.clientRouterAllowlistVerified, false);
  assert.equal(evilRes.clientRouterVerified, false);
});
