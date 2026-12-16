import Link from "next/link";

import {
    Upload, Package, Users, ArrowRight,
} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";

const features = [
    {
        title: "Publish your creations",
        description: "Share your Minecraft plugins and mods in one place.",
        icon: Upload,
    },
    {
        title: "Manage your releases",
        description: "Organize project versions and supported Minecraft releases.",
        icon: Package,
    },
    {
        title: "Build your community",
        description: "Connect with players through comments, likes, and favorites.",
        icon: Users,
    },
] as const;

export function CreatorSection() {
    return (
        <section aria-labelledby="creator-heading">
            <Island
                padding="none"
                className="p-6 sm:p-10"
            >
                <div className="grid gap-8 lg:grid-cols-2">

                    {/* Creator introduction */}
                    <div>
                        <Badge variant="primary">
                            For developers
                        </Badge>

                        <h2
                            id="creator-heading"
                            className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
                        >
                            Made for creators.
                        </h2>

                        <p className="mt-4 max-w-lg leading-relaxed text-muted">
                            Whether you are building your first plugin
                            or maintaining an established mod,
                            Plugin Central is being designed to give
                            you a place to share and manage your work.
                        </p>

                        <Link
                            href="/publish"
                            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5
                                       text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Explore publishing
                            <ArrowRight
                                size={18}
                                aria-hidden="true"
                            />
                        </Link>

                        <p className="mt-3 text-xs text-muted">
                            Creator tools are currently in development.
                        </p>
                    </div>

                    {/* Creator features */}
                    <div className="flex flex-col gap-3">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <Island
                                    key={feature.title}
                                    variant="elevated"
                                    padding="sm"
                                    className="flex items-center gap-4"
                                >
                                    <div
                                        className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background">
                                        <Icon
                                            size={23}
                                            className="text-primary"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="font-semibold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-1 text-sm text-muted">
                                            {feature.description}
                                        </p>
                                    </div>
                                </Island>
                            );
                        })}
                    </div>

                </div>
            </Island>
        </section>
    );
}
