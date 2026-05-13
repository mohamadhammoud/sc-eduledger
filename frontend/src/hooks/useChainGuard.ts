"use client";

import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { TARGET_CHAIN_ID } from "@/config/chain";

/**
 * Reports whether the connected wallet is on Celo Sepolia, and exposes a
 * `switch()` function that prompts the wallet to switch (or add the chain).
 */
export function useChainGuard() {
    const { isConnected } = useAccount();
    const chainId = useChainId();
    const { switchChain, isPending } = useSwitchChain();

    const isWrongChain = isConnected && chainId !== TARGET_CHAIN_ID;

    function switchToTarget() {
        switchChain({ chainId: TARGET_CHAIN_ID });
    }

    return { isWrongChain, switchToTarget, isSwitching: isPending };
}
