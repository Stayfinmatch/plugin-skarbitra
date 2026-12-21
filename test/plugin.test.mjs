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

test("package.json, elizaos.plugin.json, and LICENSE metadata match 1:1 with zero dependencies", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "elizaos.plugin.json"), "utf8"));
  const license = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8");

  assert.equal(pkg.name, "plugin-skarbitra");
  assert.equal(pkg.version, "1.1.1");
  assert.equal(pkg.license, "MIT");
  assert.deepEqual(pkg.dependencies || {}, {});
  assert.equal(manifest.name, pkg.name);
  assert.equal(manifest.version, pkg.version);
  assert.equal(manifest.license, "MIT");
  assert.deepEqual(manifest.configSchema.properties, {});
  assert.match(license, /^MIT License/);
});

test("zero private-key custody invariant across source, dist, and manifest", () => {
  assert.equal(skarbitraPlugin.privateKeyCustody, "NEVER");
  assert.equal(SKARBITRA_TRADE_API, "https://trade.skdatalabs.com");
  assert.equal(skarbitraPlugin.actions.length, 3);

  for (const rel of ["dist/index.js", "src/index.ts", "elizaos.plugin.json"]) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const forbidden of [
      "EVM_PRIVATE_KEY",
      "SOLANA_PRIVATE_KEY",
      "POLYMARKET_PRIVATE_KEY",
      "privateKeyToAccount",
      "eth_sendRawTransaction",
      "signTransaction",
    ]) {
      assert.equal(content.includes(forbidden), false, `${rel} must not contain ${forbidden}`);
    }
  }
});

test("actions strip accidental secret fields and verify audited router allowlist", async () => {
  let capturedBody = null;
  const mockFetch = async (_url, init) => {
    capturedBody = init && init.body ? JSON.parse(init.body) : null;
    return new Response(
      JSON.stringify({
        ok: true,
        unsignedOnly: true,
        tx: { to: AUDITED_EVM_ROUTERS.veloraAugustusV6_2, data: "0x" },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  const orderRes = await buildPolymarketClobV2OrderTemplate(
    { tokenId: "12345", price: 0.52, size: 20, accidentalPrivateKey: "SHOULD_BE_STRIPPED" },
    mockFetch
  );
  assert.equal(orderRes.ok, true);
  assert.equal(capturedBody.tokenId, "12345");
  assert.equal("accidentalPrivateKey" in capturedBody, false);

  const swapRes = await buildVerifiedSafeSwapCalldata(
    { chainId: 8453, fromToken: "USDC", toToken: "WETH", secretSeed: "SHOULD_BE_STRIPPED" },
    mockFetch
  );
  assert.equal(swapRes.clientRouterAllowlistVerified, true);
  assert.equal("secretSeed" in capturedBody, false);

  const arbRes = await getPolymarketNegRiskArb(5, mockFetch);
  assert.equal(arbRes.ok, true);
});
