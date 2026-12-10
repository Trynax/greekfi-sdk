import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CHAINS, DEPLOYMENT_BLOCKS, RETIRED_RELEASES, alchemyUrl, getChain, rpcUrls } from "../src";

test("every token address is a valid, unique address on its chain", () => {
  for (const chain of CHAINS) {
    const seen = new Set<string>();
    for (const t of chain.tokens) {
      assert.match(t.address, /^0x[0-9a-fA-F]{40}$/, `${chain.key} ${t.symbol}`);
      assert.ok(!seen.has(t.address.toLowerCase()), `${chain.key} ${t.symbol} duplicated`);
      seen.add(t.address.toLowerCase());
      assert.ok(Number.isInteger(t.decimals) && t.decimals >= 0 && t.decimals <= 36, `${chain.key} ${t.symbol} decimals`);
    }
  }
});

test("Alchemy comes first when a key is given, then the public fallbacks", () => {
  const [base] = CHAINS;
  assert.deepEqual(rpcUrls(base), base.rpc.fallback);
  assert.deepEqual(rpcUrls(base, "k"), ["https://base-mainnet.g.alchemy.com/v2/k", ...base.rpc.fallback]);
});

test("Hemi skips Alchemy and uses dRPC when its key is given", () => {
  const hemi = getChain(43111);
  assert.equal(hemi.rpc.alchemy, undefined);
  assert.deepEqual(rpcUrls(hemi, "a"), hemi.rpc.fallback);
  assert.deepEqual(rpcUrls(hemi, "a", "d"), ["https://lb.drpc.live/hemi/d", ...hemi.rpc.fallback]);
  assert.throws(() => alchemyUrl(hemi, "a"));
});

test("every registered deployment has a chain file, and every chain file is registered", () => {
  assert.deepEqual(
    CHAINS.map(c => c.id).sort((a, b) => a - b),
    Object.keys(DEPLOYMENT_BLOCKS).map(Number).sort((a, b) => a - b),
  );
});

test("each chain's quote token is a listed stablecoin; stock tickers are well formed", () => {
  for (const chain of CHAINS) {
    const quote = chain.tokens.find(t => t.symbol === chain.quote);
    assert.equal(quote?.kind, "stable", `${chain.key} quote ${chain.quote}`);
    for (const t of chain.tokens) if (t.ticker) assert.match(t.ticker, /^[A-Z]{1,5}$/, `${chain.key} ${t.symbol}`);
  }
});

test("v1.3 chains carry the v1.3 retired deployment with exact blocks before v1.4", () => {
  const v13 = JSON.parse(readFileSync(new URL("../deployments/v1.3.json", import.meta.url), "utf8")) as {
    templates: { Option: string; Receipt: string };
    chains: Record<string, { deploymentBlock: number }>;
  };
  const v13Factory = "0x9999999999906A9a5B3CFB1151Ac6812B3042191";
  for (const chainId of [8453, 1, 56, 4663, 43111]) {
    const chain = getChain(chainId);
    const expectedBlock = v13.chains[String(chainId)].deploymentBlock;
    assert.equal(chain.retiredDeployments.length, 1, `${chain.key} retired count`);
    const [retired] = chain.retiredDeployments;
    assert.equal(retired.release, "v1.3", `${chain.key} release`);
    assert.equal(retired.factory, v13Factory, `${chain.key} factory`);
    assert.equal(retired.optionTemplate, v13.templates.Option, `${chain.key} optionTemplate`);
    assert.equal(retired.receiptTemplate, v13.templates.Receipt, `${chain.key} receiptTemplate`);
    assert.equal(retired.deploymentBlock, expectedBlock, `${chain.key} deploymentBlock`);
    assert.ok(retired.deploymentBlock < chain.deployment.deploymentBlock, `${chain.key} v1.3 < v1.4 block`);
  }
});

test("Ink has no retired deployments", () => {
  assert.deepEqual(getChain(57073).retiredDeployments, []);
});

test("superseded v2.0 and v1.2 releases are excluded from retired deployments", () => {
  const excludedTags = new Set(["v2.0", "v1.2"]);
  const excludedFactories = new Set(["0x9999999999995aa18a8944e311ce792a9b90a8b1"]);
  for (const r of RETIRED_RELEASES) {
    assert.ok(!excludedTags.has(r.release), `excluded tag ${r.release}`);
    assert.ok(!excludedFactories.has(r.factory.toLowerCase()), `excluded factory ${r.factory}`);
  }
  for (const chain of CHAINS) {
    for (const d of chain.retiredDeployments) {
      assert.ok(!excludedTags.has(d.release), `${chain.key} excluded tag ${d.release}`);
      assert.ok(!excludedFactories.has(d.factory.toLowerCase()), `${chain.key} excluded factory ${d.factory}`);
    }
  }
});
