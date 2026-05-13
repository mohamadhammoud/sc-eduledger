"use client";

import { useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

import { eduLedgerAddress } from "@/contracts/addresses";
import { EduLedgerNFTAbi } from "@/contracts/EduLedgerNFTAbi";
import { explorerTxUrl } from "@/config/chain";
import { decodeWriteError } from "./useMintMaterial";

export function usePurchaseMaterial() {
    const queryClient = useQueryClient();
    const { writeContractAsync, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess && hash) {
            confetti({
                particleCount: 120,
                spread: 75,
                origin: { y: 0.6 },
                colors: ["#22c55e", "#a7f3d0", "#fde68a"],
            });
            toast.success(
                (t) => (
                    <span>
                        Purchase confirmed —{" "}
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

    async function purchase(tokenId: bigint, priceWei: bigint) {
        try {
            return await writeContractAsync({
                address: eduLedgerAddress,
                abi: EduLedgerNFTAbi,
                functionName: "purchaseMaterial",
                args: [tokenId],
                value: priceWei,
            });
        } catch (err) {
            toast.error(decodeWriteError(err, "Purchase failed"));
            throw err;
        }
    }

    return { purchase, hash, isPending, isConfirming, isSuccess };
}
