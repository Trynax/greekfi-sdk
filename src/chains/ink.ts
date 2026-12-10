import type { Chain } from "../types";
import { DEPLOYMENT_BLOCKS, RELEASE, retiredDeployments } from "../generated/deployments";

export const ink: Chain = {
  id: 57073,
  key: "ink",
  name: "Ink",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  explorer: "https://explorer.inkonchain.com",
  rpc: {
    alchemy: "ink-mainnet",
    fallback: ["https://rpc-gel.inkonchain.com"],
  },
  deployment: { ...RELEASE, deploymentBlock: DEPLOYMENT_BLOCKS[57073] },
  retiredDeployments: retiredDeployments(57073),
  quote: "USDC",
  tokens: [
    { symbol: "WETH", name: "Wrapped Ether", decimals: 18, kind: "underlying", address: "0x4200000000000000000000000000000000000006" },
    { symbol: "USDC", name: "USD Coin", decimals: 6, kind: "stable", address: "0x2D270e6886d130D724215A266106e6832161EAEd" },
    { symbol: "USDT0", name: "USDT0", decimals: 6, kind: "stable", address: "0x0200C29006150606B650577BBE7B6248F58470c1" },
    { symbol: "USDG", name: "Global Dollar", decimals: 6, kind: "stable", address: "0xe343167631d89B6Ffc58B88d6b7fB0228795491D" },
  ],
};
