import Link from "next/link";
import {Puzzle} from "lucide-react";

import {Island} from "@/components/ui/island";

const platformLinks = [
    {label: "Discover", href: "/discover"},
    {label: "Plugins", href: "/plugins"},
    {label: "Mods", href: "/mods"},
    {label: "Publish", href: "/publish"},
    {label: "Sign in", href: "/sign-in"},
] as const;

const resourceLinks = [
    "Documentation",
    "API Reference",
    "Help Center",
] as const;

const legalLinks = [
    "Terms of Service",
    "Privacy Policy",
    "Content Guidelines",
    "Copyright",
] as const;

export function Footer() {
    return (
        <footer className="page-shell pb-4">

            <Island
                padding="none"
                className="p-5 sm:p-6"
            >
                <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">

                    {/* Branding */}
                    <div className="flex flex-col gap-4">

                        <Link
                            href="/"
                            className="flex w-fit items-center gap-3"
                        >
                            <div
                                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                                <Puzzle
                                    size={23}
                                    aria-hidden="true"
                                />
                            </div>

                            <span className="text-lg font-bold">
                                Plugin Central
                            </span>
                        </Link>

                        <p className="max-w-sm text-sm leading-relaxed text-muted">
                            A community-driven platform for
                            discovering, sharing, and publishing
                            Minecraft plugins and mods.
                        </p>

                        <a
                            href="https://github.com/spacemex/plugin-central"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-fit items-center gap-2 rounded-xl bg-surface
                                       px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-hover"
                        >
                            GitHub
                            <span className="sr-only">
                                {" "}(opens in a new tab)
                            </span>
                        </a>

                    </div>

                    {/* Footer sections */}
                    <div className="grid min-w-0 grid-cols-1 gap-6 min-[380px]:grid-cols-2 sm:grid-cols-3">
                        {/* Platform */}
                        <nav aria-label="Footer navigation">
                            <h2 className="mb-4 text-sm font-semibold">
                                Platform
                            </h2>

                            <ul className="space-y-1">
                                {platformLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="inline-flex min-h-11 items-center rounded-md
           py-2 text-sm text-muted transition-colors
           hover:text-primary"                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        {/* Resources */}
                        <div>
                            <h2 className="mb-4 text-sm font-semibold">
                                Resources
                            </h2>

                            <ul className="space-y-3">
                                {resourceLinks.map((label) => (
                                    <li
                                        key={label}
                                        className="text-sm text-muted"
                                    >
                                        {label}
                                    </li>
                                ))}
                            </ul>

                            <p className="mt-3 text-xs italic text-muted">
                                Coming soon
                            </p>
                        </div>

                        {/* Legal */}
                        <div>
                            <h2 className="mb-4 text-sm font-semibold">
                                Legal
                            </h2>

                            <ul className="space-y-3">
                                {legalLinks.map((label) => (
                                    <li
                                        key={label}
                                        className="text-sm text-muted"
                                    >
                                        {label}
                                    </li>
                                ))}
                            </ul>

                            <p className="mt-3 text-xs italic text-muted">
                                Coming soon
                            </p>
                        </div>

                    </div>
                </div>

                {/* Footer bottom */}
                <div className="mt-8 space-y-3 border-t border-border/50 pt-5">

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <p className="text-xs text-muted">
                            &copy; 2026 Plugin Central
                        </p>

                        <div className="flex items-center gap-2">
                            <span
                                aria-hidden="true"
                                className="size-2 rounded-full bg-success"
                            />

                            <span className="text-xs text-muted">
                                In development
                            </span>
                        </div>

                    </div>

                    <p className="text-xs leading-relaxed text-muted">
                        Plugin Central is an independent platform
                        and is not affiliated with Mojang or Microsoft.
                    </p>

                </div>
            </Island>

        </footer>
    );
}
