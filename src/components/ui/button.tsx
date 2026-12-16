import type {ComponentProps} from "react";
import {cn} from "@/lib/utils";

const variants = {
    primary: "bg-primary text-primary-foreground hover:opacity-90",
    secondary: "bg-surface text-foreground hover:bg-surface-hover",
    outline: "border border-border text-foreground hover:bg-surface",
    ghost: "text-muted hover:bg-surface hover:text-foreground",
    danger: "border border-danger text-danger hover:bg-danger/10",
} as const;

const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
    icon: "size-10",
} as const;

export interface ButtonProps extends ComponentProps<"button"> {
    variant?: keyof typeof variants;
    size?: keyof typeof sizes;
}

export function Button({className, variant = "primary", size = "md", type = "button", ...props}: ButtonProps) {
    return (
        <button
            type={type}
            className={cn("inline-flex items-center justify-center gap-2", "shrink-0 rounded-xl font-medium", "whitespace-nowrap transition-colors",
                "disabled:pointer-events-none disabled:opacity-50", variants[variant], sizes[size], className
            )}
            {...props}
        />
    );
}
