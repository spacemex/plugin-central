import Link from "next/link";
import {Puzzle, Box, ArrowRight} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";

const categories = {
    plugin: {
        title: "Minecraft Plugins",
        description: "Customize your server with new commands, mechanics, moderation tools, and powerful utilities.",
        href: "/plugins",
        action: "Explore plugins",
        badge: "Free & Premium",
        icon: Puzzle,
        color: "text-success",
        background: "bg-success/10",
    },
    mod: {
        title: "Minecraft Mods",
        description: "Transform your Minecraft experience with new worlds, features, items, and gameplay mechanics.",
        href: "/mods",
        action: "Explore mods",
        badge: "Always Free",
        icon: Box,
        color: "text-info",
        background: "bg-info/10",
    },
} as const;

interface CategoryCardProps {
    type: keyof typeof categories;
}

export function CategoryCard({type}: CategoryCardProps) {
    const category = categories[type];
    const Icon = category.icon;

    return (
        <Link
            href={category.href}
            className="group block rounded-2xl"
        >
            <Island
                variant="outline"
                padding="none"
                className="flex h-full min-w-0 flex-col gap-4 p-5 transition-colors hover:border-primary sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">

                    <div
                        className={cn("flex size-14 items-center", "justify-center rounded-2xl",
                            category.background, category.color
                        )}
                    >
                        <Icon size={28} aria-hidden="true"/>
                    </div>

                    <Badge
                        variant={type === "plugin" ? "primary" : "success"}
                    >
                        {category.badge}
                    </Badge>
                </div>

                <h3 className="text-xl font-bold sm:text-2xl">
                    {category.title}
                </h3>

                <p className="leading-relaxed text-muted">
                    {category.description}
                </p>

                <div
                    className={cn(
                        "mt-auto flex items-center gap-2", "pt-2 text-sm font-semibold",
                        category.color
                    )}
                >
                    {category.action}

                    <ArrowRight
                        size={18}
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                    />
                </div>
            </Island>
        </Link>
    );
}
