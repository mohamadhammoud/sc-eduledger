// Reown AppKit ships web components — give TS the JSX types so we can use them.
import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
    namespace JSX {
        interface IntrinsicElements {
            "appkit-button": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
                size?: "md" | "sm";
                label?: string;
                balance?: "show" | "hide";
                disabled?: boolean;
                loadingLabel?: string;
                namespace?: string;
            };
            "appkit-account-button": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
                disabled?: boolean;
                balance?: "show" | "hide";
            };
            "appkit-network-button": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
                disabled?: boolean;
            };
        }
    }
}
