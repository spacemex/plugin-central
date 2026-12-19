import type {ComponentProps} from "react";
import {cn} from "@/lib/utils";

const variants = {
    default: "bg-muted",
    primary: "bg-primary",
    success: "bg-success",
    danger: "bg-danger",
    warning: "bg-warning",
    info: "bg-info",
} as const;

export interface BadgeProps extends ComponentProps<"span"> {
    variant?: keyof typeof variants;
}

export function Badge({className, variant = "default", children, ...props}: BadgeProps) {
    return (
        <span
            className={cn("inline-flex w-fit items-center gap-1.5", "rounded-lg bg-surface px-2.5 py-1",
                "text-xs font-medium text-foreground", "whitespace-nowrap", className
            )}
            {...props}
        >
            <span
                aria-hidden="true"
                className={cn("size-2 shrink-0 rounded-full", variants[variant])}
            />
            {children}
        </span>
    );
}
