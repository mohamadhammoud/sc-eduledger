"use client";

import { useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { parseEther } from "viem";
import toast from "react-hot-toast";

import { eduLedgerAddress } from "@/contracts/addresses";
import { EduLedgerNFTAbi } from "@/contracts/EduLedgerNFTAbi";
import { decodeWriteError } from "./useMintMaterial";

export function useUpdateListing() {
    const queryClient = useQueryClient();
    const { writeContractAsync, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess) {
            toast.success("Listing updated");
            queryClient.invalidateQueries({ queryKey: ["eduLedger", "listings"] });
        }
    }, [isSuccess, queryClient]);

    async function updateListing(tokenId: bigint, newPriceCelo: string) {
        try {
            return await writeContractAsync({
                address: eduLedgerAddress,
                abi: EduLedgerNFTAbi,
                functionName: "updateListing",
                args: [tokenId, parseEther(newPriceCelo)],
            });
        } catch (err) {
            toast.error(decodeWriteError(err, "Update failed"));
            throw err;
        }
    }

    return { updateListing, hash, isPending, isConfirming, isSuccess };
}
