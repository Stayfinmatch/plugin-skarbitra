export declare const SKARBITRA_TRADE_API = "https://trade.skdatalabs.com";
export declare const AUDITED_EVM_ROUTERS: Readonly<{
  veloraAugustusV6_2: string;
  kyberSwapMetaRouterV2: string;
  relayEvmDepositoryV2: string;
}>;
export declare function getPolymarketNegRiskArb(limit?: number, fetchImpl?: typeof fetch): Promise<Record<string, unknown>>;
export declare function buildPolymarketClobV2OrderTemplate(params?: Record<string, unknown>, fetchImpl?: typeof fetch): Promise<Record<string, unknown>>;
export declare function buildVerifiedSafeSwapCalldata(params?: Record<string, unknown>, fetchImpl?: typeof fetch): Promise<Record<string, unknown>>;
export declare const skarbitraPlugin: {
  name: string;
  description: string;
  privateKeyCustody: "NEVER";
  actions: Array<{
    name: string;
    similes: string[];
    description: string;
    validate: () => Promise<boolean>;
    handler: (
      runtime: unknown,
      message: unknown,
      state: unknown,
      options?: Record<string, unknown>,
      callback?: (res: { text: string }) => void
    ) => Promise<Record<string, unknown>>;
    examples: unknown[];
  }>;
};
export default skarbitraPlugin;
