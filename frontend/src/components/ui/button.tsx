"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                primary:
                    "bg-primary text-primary-foreground hover:bg-primary-soft active:scale-[0.98]",
                secondary:
                    "bg-surface-2 text-foreground border border-border hover:border-primary/40",
                ghost: "text-foreground hover:bg-surface-2",
                outline:
                    "border border-border bg-transparent text-foreground hover:bg-surface-2",
                danger: "bg-danger text-foreground hover:bg-danger/90",
            },
            size: {
                sm: "h-8 px-3 text-sm rounded-md",
                md: "h-10 px-4 text-sm rounded-lg",
                lg: "h-12 px-6 text-base rounded-xl",
                icon: "h-9 w-9 rounded-md",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "md",
        },
    }
);

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                ref={ref}
                className={cn(buttonVariants({ variant, size, className }))}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { buttonVariants };
