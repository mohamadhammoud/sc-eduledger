import { TARGET_CHAIN_ID } from "@/config/chain";

/**
 * Per-chain contract address map. We only target one chain today, but the
 * shape leaves room for additional networks later without API churn.
 */
export const ADDRESSES = {
    [TARGET_CHAIN_ID]: {
        eduLedger: "0xbB9a78128CfFd8Fd07Da1530678F662B61f01A7D" as const,
    },
} as const;

export const eduLedgerAddress = ADDRESSES[TARGET_CHAIN_ID].eduLedger;
