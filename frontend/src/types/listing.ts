/** A live listing materialized from on-chain reads. All bigints are wei. */
export interface MaterialListing {
    tokenId: bigint;
    price: bigint;
    active: boolean;
    soldOnce: boolean;
    owner: `0x${string}`;
    creator: `0x${string}`;
    tokenURI: string;
}
