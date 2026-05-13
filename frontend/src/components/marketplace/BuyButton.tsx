"use client";

import { useState } from "react";
import { Loader2, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { usePurchaseMaterial } from "@/hooks/usePurchaseMaterial";
import { formatCelo } from "@/lib/format";
import type { MaterialListing } from "@/types/listing";
import { useChainGuard } from "@/hooks/useChainGuard";

export function BuyButton({ listing }: { listing: MaterialListing }) {
    const [open, setOpen] = useState(false);
    const { purchase, isPending, isConfirming, isSuccess } = usePurchaseMaterial();
    const { isWrongChain } = useChainGuard();

    const isPrimary = !listing.soldOnce;

    // Integer-math splits — same logic as the contract (BPS / 10_000).
    const platformFee = (listing.price * 1000n) / 10_000n; // 10%
    const royalty = isPrimary ? 0n : (listing.price * 500n) / 10_000n; // 5%
    const sellerPayout = isPrimary
        ? listing.price - platformFee
        : listing.price - platformFee - royalty;

    async function onConfirm() {
        try {
            await purchase(listing.tokenId, listing.price);
            setOpen(false);
        } catch {
            // Toast handled in the hook; keep modal open for retry.
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" disabled={isWrongChain}>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Buy
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Confirm purchase</DialogTitle>
                    <DialogDescription>
                        You&apos;re about to buy material #{listing.tokenId.toString()} for{" "}
                        {formatCelo(listing.price)} S-CELO.
                    </DialogDescription>
                </DialogHeader>

                <div className="rounded-lg border border-border bg-surface-2 p-4">
                    <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
                        Where your payment goes ({isPrimary ? "primary sale" : "secondary sale"})
                    </div>

                    {/* Stacked horizontal bar — visual royalty split */}
                    <div className="mb-3 flex h-2 overflow-hidden rounded-full">
                        <div
                            className="bg-amber-400"
                            style={{ width: "10%" }}
                            title="Platform 10%"
                        />
                        {!isPrimary && (
                            <div
                                className="bg-violet-400"
                                style={{ width: "5%" }}
                                title="Creator royalty 5%"
                            />
                        )}
                        <div
                            className="bg-primary"
                            style={{ width: isPrimary ? "90%" : "85%" }}
                            title={isPrimary ? "Creator 90%" : "Seller 85%"}
                        />
                    </div>

                    <ul className="space-y-1.5 text-sm">
                        <SplitRow
                            color="bg-amber-400"
                            label="Platform fee (10%)"
                            value={platformFee}
                        />
                        {!isPrimary && (
                            <SplitRow
                                color="bg-violet-400"
                                label="Creator royalty (5%)"
                                value={royalty}
                            />
                        )}
                        <SplitRow
                            color="bg-primary"
                            label={isPrimary ? "To creator (90%)" : "To seller (85%)"}
                            value={sellerPayout}
                        />
                    </ul>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="ghost" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={onConfirm}
                        disabled={isPending || isConfirming || isSuccess || isWrongChain}
                    >
                        {(isPending || isConfirming) && <Loader2 className="h-4 w-4 animate-spin" />}
                        {isPending
                            ? "Confirm in wallet…"
                            : isConfirming
                              ? "Mining…"
                              : `Pay ${formatCelo(listing.price)} S-CELO`}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function SplitRow({
    color,
    label,
    value,
}: {
    color: string;
    label: string;
    value: bigint;
}) {
    return (
        <li className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted">
                <span className={`inline-block h-2 w-2 rounded-full ${color}`} />
                {label}
            </span>
            <span className="font-mono">{formatCelo(value)}</span>
        </li>
    );
}
