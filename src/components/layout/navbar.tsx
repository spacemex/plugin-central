"use client";

import {useRef, useState} from "react";
import Link from "next/link";
import Form from "next/form";
import {usePathname} from "next/navigation";

import {
    Puzzle, Compass, Box, Upload, Search, Menu, X, LogIn,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Island} from "@/components/ui/island";
import {ThemeSwitcher} from "@/components/ui/theme-switcher";
import {cn} from "@/lib/utils";

const navigation = [
    {
        label: "Discover",
        href: "/discover",
        icon: Compass,
    },
    {
        label: "Plugins",
        href: "/plugins",
        icon: Puzzle,
    },
    {
        label: "Mods",
        href: "/mods",
        icon: Box,
    },
    {
        label: "Publish",
        href: "/publish",
        icon: Upload,
    },
] as const;

export function Navbar() {
    const pathname = usePathname();

    return (
        <NavbarContent
            key={pathname}
            pathname={pathname}
        />
    );
}

function NavbarContent({pathname}: { pathname: string }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    function closeMenu() {
        setMenuOpen(false);
    }

    return (
        <header
            className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6"
            onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) {
                    closeMenu();
                    menuButtonRef.current?.focus();
                }
            }}
        >
            <Island
                padding="sm"
                className="flex flex-col gap-3"
            >
                {/* Branding and desktop actions */}
                <div className="flex items-center justify-between gap-3">

                    <Link
                        href="/"
                        onClick={closeMenu}
                        aria-current={pathname === "/" ? "page" : undefined}
                        className="flex min-w-0 items-center gap-3"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center
                                        rounded-xl bg-primary text-primary-foreground">
                            <Puzzle size={23} aria-hidden="true"/>
                        </div>

                        <span className="truncate text-lg font-bold">
                            Plugin Central
                        </span>
                    </Link>

                    {/* Desktop controls */}
                    <div className="hidden items-center gap-3 lg:flex">
                        <ThemeSwitcher compact/>

                        <SignInLink
                            active={pathname === "/sign-in"}
                            onClick={closeMenu}
                        />
                    </div>

                    {/* Mobile menu toggle */}
                    <Button
                        ref={menuButtonRef}
                        variant="secondary"
                        size="icon"
                        className="lg:hidden"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="main-navigation"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen
                            ? <X size={20} aria-hidden="true"/> : <Menu size={20} aria-hidden="true"/>}
                    </Button>
                </div>

                {/* Navigation and search */}
                <div
                    id="main-navigation"
                    className={cn(
                        "flex-col gap-3 border-t border-border/50 pt-3",
                        "lg:flex lg:flex-row lg:items-center",
                        menuOpen ? "flex" : "hidden"
                    )}
                >
                    <nav
                        aria-label="Main navigation"
                        className="flex flex-col gap-1 sm:flex-row sm:flex-wrap"
                    >
                        {navigation.map((item) => {
                            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={closeMenu}
                                    aria-current={
                                        active ? "page" : undefined
                                    }
                                    className={cn(
                                        "inline-flex items-center gap-2",
                                        "rounded-xl px-3 py-2.5", "text-sm font-medium transition-colors",
                                        active ? "bg-surface text-primary" : "text-muted hover:bg-surface hover:text-foreground"
                                    )}
                                >
                                    <Icon
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Global search */}
                    <Form
                        action="/discover"
                        role="search"
                        aria-label="Project search"
                        onSubmit={closeMenu}
                        className="flex min-w-0 flex-1 gap-2 lg:ml-auto lg:max-w-sm"
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search
                                size={17}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                            />

                            <Input
                                name="q"
                                type="search"
                                maxLength={100}
                                aria-label="Search projects"
                                placeholder="Search projects..."
                                className="pl-10"
                            />
                        </div>

                        <Button
                            type="submit" variant="secondary" size="icon" aria-label="Submit search"
                        >
                            <Search size={17} aria-hidden="true"/>
                        </Button>
                    </Form>

                    {/* Mobile controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
                        <ThemeSwitcher compact/>
                        <SignInLink
                            active={pathname === "/sign-in"}
                            onClick={closeMenu}
                        />
                    </div>
                </div>
            </Island>
        </header>
    );
}

function SignInLink({active, onClick,}: {
    active: boolean;
    onClick: () => void;
}) {
    return (
        <Link
            href="/sign-in"
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
            <LogIn size={17} aria-hidden="true"/>
            Sign in
        </Link>
    );
}
