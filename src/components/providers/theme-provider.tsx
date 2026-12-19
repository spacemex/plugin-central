"use client";

import type {ReactNode} from "react";
import {ThemeProvider as NextThemesProvider} from "next-themes";

interface ThemeProviderProps {
    children: ReactNode;
}

export function ThemeProvider({children}: ThemeProviderProps) {
    return (
        <NextThemesProvider
            attribute="data-theme"
            defaultTheme="system"
            themes={["light", "dark"]}
            enableSystem
            enableColorScheme
            disableTransitionOnChange
            storageKey="plugin-central-theme"
        >
            {children}
        </NextThemesProvider>
    );
}
