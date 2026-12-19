import type {ComponentProps} from "react";
import {cn} from "@/lib/utils";

const variants = {
    default: "bg-mantle",
    elevated: "bg-surface",
    outline: "border border-border bg-mantle",
} as const;

const paddingSizes = {
    none: "",
    sm: "p-3",
    md: "p-5",
    lg: "p-8",
} as const;

export interface IslandProps extends ComponentProps<"div"> {
    variant?: keyof typeof variants;
    padding?: keyof typeof paddingSizes;
}

export function Island({className, variant = "default", padding = "md", ...props}: IslandProps) {
    return (
        <div
            className={cn("rounded-2xl", variants[variant], paddingSizes[padding], className)}
            {...props}
        />
    );
}

export function IslandHeader({className, ...props}: ComponentProps<"div">) {
    return (
        <div
            className={cn("mb-4 flex flex-col gap-1", className)}
            {...props}
        />
    );
}

export function IslandTitle({className, ...props}: ComponentProps<"h2">) {
    return (
        <h2
            className={cn("text-xl font-semibold text-foreground", className)}
            {...props}
        />
    );
}

export function IslandDescription({className, ...props}: ComponentProps<"p">) {
    return (
        <p
            className={cn("text-sm text-muted", className)}
            {...props}
        />
    );
}
