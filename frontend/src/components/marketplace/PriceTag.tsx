import { formatCelo } from "@/lib/format";

export function PriceTag({ wei, label }: { wei: bigint; label?: string }) {
    return (
        <div className="flex items-baseline gap-1.5">
            {label && <span className="text-xs text-muted">{label}</span>}
            <span className="text-base font-semibold">{formatCelo(wei)}</span>
            <span className="text-xs text-muted">S-CELO</span>
        </div>
    );
}
