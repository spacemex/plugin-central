import Link from "next/link";
import {ArrowRight} from "lucide-react";

import {ProjectCard} from "@/components/projects/project-card";
import {Island} from "@/components/ui/island";

import {
    getFeaturedProjects,
} from "@/lib/projects/queries";

export async function FeaturedProjects() {
    const featuredProjects = await getFeaturedProjects();

    return (
        <section aria-labelledby="featured-projects" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">

                <div>
                    <h2
                        id="featured-projects"
                        className="text-2xl font-bold sm:text-3xl"
                    >
                        Featured projects
                    </h2>

                    <p className="mt-2 text-sm text-muted">
                        Explore what Plugin Central has to offer.
                    </p>
                </div>

                <Link
                    href="/discover"
                    className="inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-primary hover:underline"
                >
                    View all projects

                    <ArrowRight
                        size={17}
                        aria-hidden="true"
                    />
                </Link>
            </div>

            <p className="text-xs text-muted">
                Development preview — downloads and
                purchases are not available yet.
            </p>

            {featuredProjects.length > 0 ? (
                <div className="grid min-w-0 gap-4 md:grid-cols-2">
                    {featuredProjects.map((project) => (
                        <ProjectCard
                            key={project.slug}
                            {...project}
                        />
                    ))}
                </div>
            ) : (
                <Island>
                    <p className="text-muted">
                        No published projects yet.
                    </p>
                </Island>
            )}
        </section>
    );
}

export function FeaturedProjectsLoading() {
    return (
        <section className="space-y-5">
            <h2 className="text-2xl font-bold sm:text-3xl">
                Featured projects
            </h2>

            <p role="status" className="text-sm text-muted">
                Loading projects...
            </p>

            <div
                aria-hidden="true"
                className="grid gap-4 md:grid-cols-2"
            >
                {Array.from({length: 4}, (_, index) => (
                    <div
                        key={index}
                        className="h-48 animate-pulse rounded-2xl bg-mantle"
                    />
                ))}
            </div>
        </section>
    );
}
