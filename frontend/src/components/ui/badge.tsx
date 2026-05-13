import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
    {
        variants: {
            variant: {
                default: "border-border bg-surface-2 text-foreground",
                primary:
                    "border-primary/40 bg-primary/15 text-primary",
                muted: "border-border bg-surface text-muted",
                success: "border-success/40 bg-success/15 text-success",
                warning: "border-warning/40 bg-warning/15 text-warning",
            },
        },
        defaultVariants: { variant: "default" },
    }
);

export interface BadgeProps
    extends HTMLAttributes<HTMLSpanElement>,
        VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
