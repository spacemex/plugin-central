import {
    Box, Puzzle, Download, Heart,
} from "lucide-react";

import Link from "next/link";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";

export interface ProjectCardProps {
    authorUsername?: string;
    name: string;
    author: string;
    summary: string;
    downloads: number | bigint;
    likes: number;
    tags?: string[];
    type: "plugin" | "mod";
    price?: number;
}

const numberFormatter = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
});

const priceFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export function ProjectCard({authorUsername, name, author, summary, downloads, likes, tags = [], type, price = 0}: ProjectCardProps) {
    const isPlugin = type === "plugin";
    const isPremium = isPlugin && price > 0;
    const ProjectIcon = isPlugin ? Puzzle : Box;

    return (
        <Island
            variant="outline"
            className="flex h-full min-w-0 flex-col gap-4"
        >
            {/* Project information */}
            <div className="flex items-start gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface sm:size-16">
                    <ProjectIcon
                        size={30}
                        className="text-primary"
                        aria-hidden="true"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 wrap-anywhere text-base font-semibold sm:text-lg">
                        {name}
                    </h3>

                    <p className="line-clamp-1 wrap-anywhere text-sm text-muted">
                        by{" "}
                        {authorUsername ? (
                            <Link
                                href={`/users/${encodeURIComponent(authorUsername)}`}
                                className="hover:text-primary hover:underline"
                            >
                                {author}
                            </Link>
                        ) : (
                            author
                        )}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant={isPlugin ? "success" : "info"}>
                            {isPlugin ? "Plugin" : "Mod"}
                        </Badge>

                        <Badge variant={isPremium ? "primary" : "default"}>
                            {isPremium ? "Premium" : "Free"}
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Project description */}
            <p className="line-clamp-3 wrap-anywhere text-sm text-muted">
                {summary}
            </p>

            {/* Project tags */}
            <div className="flex flex-wrap gap-2">
                {tags.slice(0, 4).map((tag) => (
                    <span
                        key={tag}
                        className="max-w-full truncate rounded-lg bg-surface px-2.5 py-1 text-xs text-muted"
                    >
                        {tag}
                    </span>
                ))}
            </div>


            {/* Statistics */}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">

                    <div className="flex items-center gap-1.5 text-sm text-muted">
                        <Download
                            size={16}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            {numberFormatter.format(downloads)}{" "}
                            {Number(downloads) === 1 ? "download" : "downloads"}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-muted">
                        <Heart
                            size={16}
                            className="shrink-0"
                            aria-hidden="true"
                        />

                        <span>
                            {numberFormatter.format(likes)}{" "}
                            {likes === 1 ? "like" : "likes"}
                        </span>
                    </div>

                </div>

                <span className="font-semibold text-foreground">
        {isPremium ? priceFormatter.format(price) : "Free"}
    </span>

            </div>

        </Island>
    );
}
