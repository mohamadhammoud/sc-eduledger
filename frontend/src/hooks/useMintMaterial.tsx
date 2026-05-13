"use client";

import { useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { parseEther } from "viem";
import toast from "react-hot-toast";

import { eduLedgerAddress } from "@/contracts/addresses";
import { EduLedgerNFTAbi } from "@/contracts/EduLedgerNFTAbi";
import { explorerTxUrl } from "@/config/chain";

export function useMintMaterial() {
    const queryClient = useQueryClient();
    const { writeContractAsync, data: hash, isPending, reset } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess && hash) {
            toast.success(
                (t) => (
                    <span>
                        Mint confirmed —{" "}
                        <a
                            href={explorerTxUrl(hash)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline"
                            onClick={() => toast.dismiss(t.id)}
                        >
                            view on Blockscout
                        </a>
                    </span>
                ),
                { duration: 6000 }
            );
            queryClient.invalidateQueries({ queryKey: ["eduLedger", "listings"] });
        }
    }, [isSuccess, hash, queryClient]);

    async function mint(tokenURI: string, priceCelo: string) {
        try {
            return await writeContractAsync({
                address: eduLedgerAddress,
                abi: EduLedgerNFTAbi,
                functionName: "mintMaterial",
                args: [tokenURI, parseEther(priceCelo)],
            });
        } catch (err) {
            toast.error(decodeWriteError(err, "Mint failed"));
            throw err;
        }
    }

    return { mint, hash, isPending, isConfirming, isSuccess, reset };
}

export function decodeWriteError(err: unknown, fallback: string): string {
    if (err instanceof Error) {
        // wagmi/viem put the user-facing reason on `shortMessage`.
        const sm = (err as { shortMessage?: string }).shortMessage;
        return sm ?? err.message ?? fallback;
    }
    return fallback;
}
