"use client";

import {useSyncExternalStore} from "react";
import {useTheme} from "next-themes";

const themeOptions = [
    {value: "light", label: "Light"},
    {value: "dark", label: "Dark"},
    {value: "system", label: "System"},
] as const;

function subscribe() {
    return () => undefined;
}

function getSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

export function ThemeSwitcher() {
    const {theme, setTheme} = useTheme();

    const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot,);

    return (
        <div role="group" aria-label="Color theme" className="inline-flex gap-1 rounded-xl bg-surface p-1">
            {themeOptions.map((option) => {
                const isActive = mounted && theme === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        disabled={!mounted}
                        aria-pressed={isActive}
                        onClick={() => setTheme(option.value)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed
                            ${isActive ? "bg-primary text-primary-foreground" : "text-muted hover:bg-surface-hover hover:text-foreground"}`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
