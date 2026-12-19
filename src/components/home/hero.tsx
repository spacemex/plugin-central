import Link from "next/link";
import Form from "next/form";

import {
    ArrowRight, Compass, Search, Puzzle, Box, Upload,
} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Badge} from "@/components/ui/badge";

export function Hero() {
    return (
        <Island
            padding="none"
            className="relative overflow-hidden p-5 sm:p-10 lg:p-12"
        >
            {/* Decorative background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl"
            />

            <div className="relative grid min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">

                {/* Hero content */}
                <div className="min-w-0">
                    <Badge variant="primary">
                        Built for the Minecraft community
                    </Badge>

                    <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                        Your world.
                        <span className="block text-primary">
                            Your possibilities.
                        </span>
                    </h1>

                    <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                        Discover Minecraft plugins, explore new mods,
                        and share your creations with the community.
                        Everything starts with Plugin Central.
                    </p>
                    {/* Search */}
                    <Form
                        action="/discover"
                        role="search"
                        aria-label="Homepage project search"
                        className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
                    >
                        <div className="relative min-w-0 flex-1">
                            <Search
                                size={19}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                            />

                            <Input
                                name="q"
                                type="search"
                                maxLength={100}
                                aria-label="Search plugins and mods"
                                placeholder="Find your next project..."
                                className="h-12 pl-12"
                            />
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full px-4 sm:w-auto sm:px-6"
                        >
                            Search
                        </Button>
                    </Form>

                    {/* Primary actions */}
                    <div className="mt-5 flex flex-wrap gap-3">
                        <Link
                            href="/discover"
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary
                                       px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            <Compass size={18} aria-hidden="true"/>
                            Explore projects
                        </Link>

                        <Link
                            href="/publish"
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface
                                       px-5 py-2.5 text-sm font-medium transition-colors hover:bg-surface-hover"
                        >
                            <Upload size={18} aria-hidden="true"/>
                            Start publishing
                        </Link>
                    </div>
                </div>

                {/* Decorative category display */}
                <div className="hidden flex-col gap-4 lg:flex">

                    <Island
                        variant="elevated"
                        className="rotate-2"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background">
                                <Puzzle
                                    size={32}
                                    className="text-success"
                                    aria-hidden="true"
                                />
                            </div>

                            <div>
                                <p className="font-semibold">
                                    Minecraft Plugins
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Build a better server.
                                </p>
                            </div>

                            <ArrowRight
                                size={20}
                                className="ml-auto shrink-0 text-muted"
                                aria-hidden="true"
                            />
                        </div>
                    </Island>

                    <Island
                        variant="elevated"
                        className="-rotate-2"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background">
                                <Box
                                    size={32}
                                    className="text-info"
                                    aria-hidden="true"
                                />
                            </div>

                            <div>
                                <p className="font-semibold">
                                    Minecraft Mods
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Transform your game.
                                </p>
                            </div>

                            <ArrowRight
                                size={20}
                                className="ml-auto shrink-0 text-muted"
                                aria-hidden="true"
                            />
                        </div>
                    </Island>

                    <Island variant="outline" className="text-center">
                        <p className="text-sm font-medium text-primary">
                            Create. Share. Discover.
                        </p>

                        <p className="mt-2 text-xs text-muted">
                            One platform for players and creators.
                        </p>
                    </Island>

                </div>
            </div>
        </Island>
    );
}
