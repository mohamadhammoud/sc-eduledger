"use client";

/**
 * Thin wrapper around Reown's <appkit-button /> web component. We avoid
 * touching it from React state — Reown owns the open/close + chain UI.
 */
export function ConnectButton({ size = "md" }: { size?: "md" | "sm" }) {
    return <appkit-button size={size} balance="show" />;
}

export function AccountButton() {
    return <appkit-account-button balance="show" />;
}

export function NetworkButton() {
    return <appkit-network-button />;
}
