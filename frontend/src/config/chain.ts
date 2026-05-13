import { celoSepolia } from "viem/chains";

/**
 * Single source of truth for the only chain this dApp targets.
 * Re-exported with a stable name so other modules don't import viem directly.
 */
export const targetChain = celoSepolia;

export const TARGET_CHAIN_ID = celoSepolia.id; // 11142220

export const explorerTxUrl = (hash: `0x${string}`) =>
    `${celoSepolia.blockExplorers.default.url}tx/${hash}`;

export const explorerAddressUrl = (address: `0x${string}`) =>
    `${celoSepolia.blockExplorers.default.url}address/${address}`;
