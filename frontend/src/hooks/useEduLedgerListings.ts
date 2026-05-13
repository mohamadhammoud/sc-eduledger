"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { parseAbiItem, type Address, type PublicClient } from "viem";

import { eduLedgerAddress } from "@/contracts/addresses";
import { EduLedgerNFTAbi } from "@/contracts/EduLedgerNFTAbi";
import type { MaterialListing } from "@/types/listing";

const MATERIAL_MINTED_EVENT = parseAbiItem(
    "event MaterialMinted(uint256 indexed tokenId, address indexed creator, uint256 price, string tokenURI)"
);

/**
 * Returns every material ever minted, materialized with its current owner +
 * listing state. Token IDs come from MaterialMinted logs (the canonical source);
 * per-token state comes from a multicall round-trip.
 *
 * Refreshes every 15s and on-demand via the returned `refetch`.
 */
export function useEduLedgerListings() {
    const client = usePublicClient();

    return useQuery<MaterialListing[]>({
        queryKey: ["eduLedger", "listings", eduLedgerAddress],
        enabled: !!client,
        refetchInterval: 15_000,
        queryFn: async () => {
            if (!client) return [];
            return await fetchAllListings(client, eduLedgerAddress as Address);
        },
    });
}

async function fetchAllListings(
    client: PublicClient,
    contract: Address
): Promise<MaterialListing[]> {
    // 1. Discover all token IDs from MaterialMinted logs.
    const logs = await client.getLogs({
        address: contract,
        event: MATERIAL_MINTED_EVENT,
        fromBlock: "earliest",
        toBlock: "latest",
    });

    if (logs.length === 0) return [];

    const tokenIds = logs.map((log) => log.args.tokenId).filter((x): x is bigint => x != null);

    // 2. Multicall the per-token state in one round-trip.
    const calls = tokenIds.flatMap((tokenId) => [
        {
            address: contract,
            abi: EduLedgerNFTAbi,
            functionName: "listings" as const,
            args: [tokenId] as const,
        },
        {
            address: contract,
            abi: EduLedgerNFTAbi,
            functionName: "ownerOf" as const,
            args: [tokenId] as const,
        },
        {
            address: contract,
            abi: EduLedgerNFTAbi,
            functionName: "creators" as const,
            args: [tokenId] as const,
        },
        {
            address: contract,
            abi: EduLedgerNFTAbi,
            functionName: "tokenURI" as const,
            args: [tokenId] as const,
        },
    ]);

    const results = await client.multicall({
        contracts: calls,
        allowFailure: true,
    });

    // 3. Stitch four results per tokenId into one MaterialListing.
    const listings: MaterialListing[] = [];
    for (let i = 0; i < tokenIds.length; i++) {
        const offset = i * 4;
        const listingResult = results[offset];
        const ownerResult = results[offset + 1];
        const creatorResult = results[offset + 2];
        const uriResult = results[offset + 3];

        if (
            listingResult.status !== "success" ||
            ownerResult.status !== "success" ||
            creatorResult.status !== "success" ||
            uriResult.status !== "success"
        ) {
            continue; // burned token or RPC hiccup — skip silently
        }

        const [price, active, soldOnce] = listingResult.result as [bigint, boolean, boolean];

        listings.push({
            tokenId: tokenIds[i],
            price,
            active,
            soldOnce,
            owner: ownerResult.result as `0x${string}`,
            creator: creatorResult.result as `0x${string}`,
            tokenURI: uriResult.result as string,
        });
    }

    // Newest first.
    return listings.sort((a, b) => Number(b.tokenId - a.tokenId));
}
