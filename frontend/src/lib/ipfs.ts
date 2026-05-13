/**
 * Resolve `ipfs://CID/path` to a public gateway URL. We default to Pinata's
 * public gateway because it's fast and CORS-friendly; users can swap to
 * cloudflare-ipfs.com or w3s.link if they prefer.
 */
const DEFAULT_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

export function ipfsToHttp(uri?: string | null): string | null {
    if (!uri) return null;
    if (uri.startsWith("ipfs://")) {
        return DEFAULT_GATEWAY + uri.slice("ipfs://".length);
    }
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
        return uri;
    }
    return null;
}

export interface MaterialMetadata {
    name?: string;
    description?: string;
    image?: string;
    type?: string; // e.g. "lecture-notes", "cheatsheet"
    [k: string]: unknown;
}
