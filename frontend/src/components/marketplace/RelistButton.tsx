"use client";

import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useUpdateListing } from "@/hooks/useUpdateListing";
import { formatCelo } from "@/lib/format";
import type { MaterialListing } from "@/types/listing";
import { useChainGuard } from "@/hooks/useChainGuard";

export function RelistButton({ listing }: { listing: MaterialListing }) {
    const [open, setOpen] = useState(false);
    const [price, setPrice] = useState(formatCelo(listing.price));
    const { updateListing, isPending, isConfirming } = useUpdateListing();
    const { isWrongChain } = useChainGuard();

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            await updateListing(listing.tokenId, price);
            setOpen(false);
        } catch {
            // Toast handled in the hook.
        }
    }

    const label = listing.active ? "Update price" : "Relist";

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant="secondary" disabled={isWrongChain}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    {label}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{label}</DialogTitle>
                    <DialogDescription>
                        Set a new sale price for material #{listing.tokenId.toString()}. Updating
                        a listing automatically reactivates it.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="flex flex-col gap-4">
                    <label className="text-sm">
                        <span className="mb-1 block text-muted">New price (S-CELO)</span>
                        <input
                            type="number"
                            min="0"
                            step="0.0001"
                            inputMode="decimal"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-foreground focus:border-primary focus:outline-none"
                            required
                        />
                    </label>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending || isConfirming || isWrongChain}>
                            {(isPending || isConfirming) && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            {isPending ? "Confirm in wallet…" : isConfirming ? "Mining…" : label}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
