"use client";

import Image from "next/image";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { ExternalLink, User } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTokenMetadata } from "@/hooks/useTokenMetadata";
import { ipfsToHttp } from "@/lib/ipfs";
import { formatCelo, shortAddress } from "@/lib/format";
import { explorerAddressUrl } from "@/config/chain";
import type { MaterialListing } from "@/types/listing";
import { BuyButton } from "./BuyButton";
import { RelistButton } from "./RelistButton";

export function MaterialCard({ listing }: { listing: MaterialListing }) {
    const { address } = useAccount();
    const { data: meta, isLoading } = useTokenMetadata(listing.tokenURI);

    const isOwner = address?.toLowerCase() === listing.owner.toLowerCase();
    const imgUrl = meta?.image ? ipfsToHttp(meta.image) : null;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
        >
            <Card className="flex flex-col overflow-hidden transition-colors hover:border-primary/40">
                {/* Cover */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2">
                    {isLoading ? (
                        <Skeleton className="absolute inset-0 rounded-none" />
                    ) : imgUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={imgUrl}
                            alt={meta?.name ?? `Material #${listing.tokenId}`}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = "none";
                            }}
                        />
                    ) : (
                        <GeneratedCover seed={listing.tokenId} />
                    )}

                    <div className="absolute left-3 top-3 flex gap-2">
                        <Badge variant="primary">#{listing.tokenId.toString()}</Badge>
                        {!listing.soldOnce ? (
                            <Badge variant="success">Primary</Badge>
                        ) : (
                            <Badge variant="default">Resale</Badge>
                        )}
                        {!listing.active && <Badge variant="muted">Inactive</Badge>}
                    </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col gap-3 p-4">
                    <div>
                        <h3 className="line-clamp-1 text-sm font-semibold">
                            {meta?.name ?? `Material #${listing.tokenId}`}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                            {meta?.description ?? "No description provided."}
                        </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted">
                        <a
                            className="flex items-center gap-1 hover:text-foreground"
                            href={explorerAddressUrl(listing.creator)}
                            target="_blank"
                            rel="noreferrer"
                            title="Original creator"
                        >
                            <User className="h-3 w-3" />
                            {shortAddress(listing.creator)}
                        </a>
                        <a
                            className="flex items-center gap-1 hover:text-foreground"
                            href={ipfsToHttp(listing.tokenURI) ?? "#"}
                            target="_blank"
                            rel="noreferrer"
                            title="Token URI"
                        >
                            URI <ExternalLink className="h-3 w-3" />
                        </a>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3">
                        <div>
                            <div className="text-[10px] uppercase tracking-wide text-muted">
                                Price
                            </div>
                            <div className="text-base font-semibold">
                                {formatCelo(listing.price)} <span className="text-muted">S-CELO</span>
                            </div>
                        </div>
                        {isOwner ? (
                            <RelistButton listing={listing} />
                        ) : listing.active ? (
                            <BuyButton listing={listing} />
                        ) : (
                            <Badge variant="muted">Awaiting relist</Badge>
                        )}
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}

function GeneratedCover({ seed }: { seed: bigint }) {
    // Deterministic pastel gradient from tokenId — works without external assets.
    const hue = Number(seed % 360n);
    return (
        <div
            className="flex h-full w-full items-center justify-center text-2xl font-semibold text-foreground/70"
            style={{
                background: `linear-gradient(135deg, hsl(${hue} 70% 45% / 0.5), hsl(${(hue + 60) % 360} 70% 35% / 0.5))`,
            }}
        >
            #{seed.toString()}
        </div>
    );
}
