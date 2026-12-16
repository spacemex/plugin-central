import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";

import {ThemeProvider} from "@/components/providers/theme-provider";

import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: {
        default: "Plugin Central",
        template: "%s | Plugin Central",
    },
    description: "Discover, download, and publish Minecraft plugins and mods.",
    applicationName: "Plugin Central",
};

export default function RootLayout({children}: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="min-h-full flex flex-col">
        <ThemeProvider>
            {children}
        </ThemeProvider>
        </body>
        </html>
    );
}
