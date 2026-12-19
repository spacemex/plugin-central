import type {Metadata} from "next";
import {Suspense} from "react";
import {Geist, Geist_Mono} from "next/font/google";

import {ThemeProvider} from "@/components/providers/theme-provider";
import {Navbar} from "@/components/layout/navbar";
import {Footer} from "@/components/layout/footer";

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
        <body className="page-shell pt-4">
        <ThemeProvider>
            <a href="#main-content" className="skip-link">
                Skip to main content
            </a>

            <Suspense fallback={
                           <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
                              <div className="h-16 rounded-2xl bg-mantle lg:h-28"/>
                          </div>
                      }>
                <Navbar/>
            </Suspense>

            <div
                id="main-content"
                tabIndex={-1}
                className="flex min-w-0 flex-1 flex-col"
            >
                {children}
            </div>

            <Footer/>
        </ThemeProvider>
        </body>
        </html>
    );
}
