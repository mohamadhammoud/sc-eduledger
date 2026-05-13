import { formatUnits } from "viem";

export function shortAddress(addr?: string | null): string {
    if (!addr) return "—";
    return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

/** Format wei → CELO with up to 4 decimal places, trimming trailing zeros. */
export function formatCelo(wei: bigint, maxDecimals = 4): string {
    const formatted = formatUnits(wei, 18);
    const [intPart, decPart = ""] = formatted.split(".");
    const trimmed = decPart.slice(0, maxDecimals).replace(/0+$/, "");
    return trimmed ? `${intPart}.${trimmed}` : intPart;
}
