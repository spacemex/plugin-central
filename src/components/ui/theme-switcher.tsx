"use client";

import {useSyncExternalStore} from "react";
import {useTheme} from "next-themes";
import {Sun, Moon, Monitor} from "lucide-react";

import {cn} from "@/lib/utils";

const themeOptions = [
    {value: "light", label: "Light", icon: Sun},
    {value: "dark", label: "Dark", icon: Moon},
    {value: "system", label: "System", icon: Monitor},
] as const;

interface ThemeSwitcherProps {
    compact?: boolean;
    className?: string;
}

function subscribe() {
    return () => undefined;
}

function getSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

export function ThemeSwitcher({compact = false, className,}: ThemeSwitcherProps) {
    const {theme, setTheme} = useTheme();
    const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot,);

    return (
        <div
            role="group"
            aria-label="Color theme"
            className={cn("inline-flex w-fit gap-1 rounded-xl bg-surface p-1", className
            )}
        >
            {themeOptions.map((option) => {
                const isActive = mounted && theme === option.value;

                const Icon = option.icon;

                return (
                    <button
                        key={option.value}
                        type="button"
                        disabled={!mounted}
                        aria-pressed={isActive}
                        aria-label={`${option.label} theme`}
                        title={`${option.label} theme`}
                        onClick={() => setTheme(option.value)}
                        className={cn(
                            "inline-flex items-center justify-center gap-2",
                            "rounded-lg text-sm font-medium transition-colors", "disabled:cursor-not-allowed",
                            compact ? "size-11" : "min-h-11 px-3 py-2",
                            isActive ? "bg-primary text-primary-foreground" : "text-muted hover:bg-surface-hover hover:text-foreground")}
                    >
                        <Icon size={16} aria-hidden="true"/>
                        {!compact && option.label}
                    </button>
                );
            })}
        </div>
    );
}
