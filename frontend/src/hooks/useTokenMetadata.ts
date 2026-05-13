"use client";

import { useQuery } from "@tanstack/react-query";
import { ipfsToHttp, type MaterialMetadata } from "@/lib/ipfs";

/**
 * Fetch + cache JSON metadata for a tokenURI. Returns null if the URI is
 * unreachable or invalid — the UI is expected to fall back to a generated
 * placeholder cover.
 */
export function useTokenMetadata(tokenURI: string | undefined) {
    return useQuery<MaterialMetadata | null>({
        queryKey: ["metadata", tokenURI],
        enabled: !!tokenURI,
        staleTime: 5 * 60_000, // metadata is immutable for a given URI
        retry: 1,
        queryFn: async () => {
            const url = ipfsToHttp(tokenURI);
            if (!url) return null;
            try {
                const res = await fetch(url, { signal: AbortSignal.timeout(8_000) });
                if (!res.ok) return null;
                const ct = res.headers.get("content-type") ?? "";
                if (!ct.includes("json")) return null;
                return (await res.json()) as MaterialMetadata;
            } catch {
                return null;
            }
        },
    });
}
