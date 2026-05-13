"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useMintMaterial } from "@/hooks/useMintMaterial";
import { useChainGuard } from "@/hooks/useChainGuard";

export function MintDialog() {
    const [open, setOpen] = useState(false);
    const [tokenURI, setTokenURI] = useState("");
    const [price, setPrice] = useState("0.001");
    const { mint, isPending, isConfirming } = useMintMaterial();
    const { isWrongChain } = useChainGuard();

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            await mint(tokenURI.trim(), price);
            setOpen(false);
            setTokenURI("");
        } catch {
            // Toast handled in the hook.
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="md" disabled={isWrongChain}>
                    <Plus className="h-4 w-4" />
                    Mint Material
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Mint a new academic material</DialogTitle>
                    <DialogDescription>
                        Paste an IPFS or HTTPS URL to your metadata JSON. The contract will mint
                        you a fresh ERC-721 and create an active listing in one transaction.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={onSubmit} className="flex flex-col gap-4">
                    <label className="text-sm">
                        <span className="mb-1 block text-muted">Metadata URI</span>
                        <input
                            type="text"
                            placeholder="ipfs://bafy.../metadata.json"
                            value={tokenURI}
                            onChange={(e) => setTokenURI(e.target.value)}
                            className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-foreground focus:border-primary focus:outline-none"
                            required
                        />
                        <p className="mt-1 text-xs text-muted">
                            Tip: any JSON with{" "}
                            <code className="rounded bg-surface px-1">name</code>,{" "}
                            <code className="rounded bg-surface px-1">description</code>,{" "}
                            <code className="rounded bg-surface px-1">image</code> fields works.
                        </p>
                    </label>
                    <label className="text-sm">
                        <span className="mb-1 block text-muted">Initial price (S-CELO)</span>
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
                            {isPending ? "Confirm in wallet…" : isConfirming ? "Mining…" : "Mint"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
