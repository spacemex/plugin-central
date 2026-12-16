import Link from "next/link";
import {ArrowRight} from "lucide-react";

import {ProjectCard} from "@/components/projects/project-card";
import {demoProjects} from "@/lib/demo-projects";

export function FeaturedProjects() {
    const featuredProjects = demoProjects.slice(0, 4);

    return (
        <section
            aria-labelledby="featured-projects"
            className="space-y-5"
        >
            {/* Section heading */}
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
                    <ArrowRight size={17} aria-hidden="true"/>
                </Link>
            </div>

            {/* Temporary demonstration notice */}
            <p className="text-xs text-muted">
                Development preview — these are demonstration
                projects, not actual marketplace listings.
            </p>

            {/* Featured project grid */}
            <div className="grid gap-4 sm:grid-cols-2">
                {featuredProjects.map((project) => (
                    <ProjectCard
                        key={project.slug}
                        {...project}
                    />
                ))}
            </div>
        </section>
    );
}
