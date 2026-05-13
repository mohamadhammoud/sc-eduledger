"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { parseAbiItem, type Address, type PublicClient } from "viem";
import { eduLedgerAddress } from "@/contracts/addresses";

const MATERIAL_MINTED = parseAbiItem(
    "event MaterialMinted(uint256 indexed tokenId, address indexed creator, uint256 price, string tokenURI)"
);

const MATERIAL_PURCHASED = parseAbiItem(
    "event MaterialPurchased(uint256 indexed tokenId, address indexed buyer, address indexed seller, uint256 price, bool primary)"
);

export interface MarketplaceStats {
    totalMinted: number;
    totalSales: number;
    totalVolumeWei: bigint;
    uniqueCreators: number;
}

export function useMarketplaceStats() {
    const client = usePublicClient();

    return useQuery<MarketplaceStats>({
        queryKey: ["eduLedger", "stats", eduLedgerAddress],
        enabled: !!client,
        refetchInterval: 20_000,
        queryFn: async () => {
            if (!client) {
                return {
                    totalMinted: 0,
                    totalSales: 0,
                    totalVolumeWei: 0n,
                    uniqueCreators: 0,
                };
            }
            return await fetchStats(client, eduLedgerAddress as Address);
        },
    });
}

async function fetchStats(client: PublicClient, contract: Address): Promise<MarketplaceStats> {
    const [mints, purchases] = await Promise.all([
        client.getLogs({
            address: contract,
            event: MATERIAL_MINTED,
            fromBlock: "earliest",
            toBlock: "latest",
        }),
        client.getLogs({
            address: contract,
            event: MATERIAL_PURCHASED,
            fromBlock: "earliest",
            toBlock: "latest",
        }),
    ]);

    const creators = new Set<string>();
    for (const log of mints) {
        if (log.args.creator) creators.add(log.args.creator.toLowerCase());
    }

    let volume = 0n;
    for (const log of purchases) {
        if (log.args.price) volume += log.args.price;
    }

    return {
        totalMinted: mints.length,
        totalSales: purchases.length,
        totalVolumeWei: volume,
        uniqueCreators: creators.size,
    };
}
