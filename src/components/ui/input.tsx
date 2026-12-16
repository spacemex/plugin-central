import type {ComponentProps} from "react";
import {cn} from "@/lib/utils";

export type InputProps = ComponentProps<"input">;

export function Input({className, type = "text", ...props}: InputProps) {
    return (
        <input
            type={type}
            className={cn(
                "flex h-10 w-full min-w-0", "rounded-xl border border-border", "bg-background px-3 py-2",
                "text-sm text-foreground", "placeholder:text-muted", "transition-colors",
                "hover:border-muted", "focus-visible:border-primary", "focus-visible:outline-none",
                "focus-visible:ring-2", "focus-visible:ring-primary/30", "disabled:cursor-not-allowed",
                "disabled:opacity-50", "aria-invalid:border-danger", "aria-invalid:ring-danger/30", className
            )}
            {...props}
        />
    );
}
