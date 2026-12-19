import {SearchX} from "lucide-react";

import {ProjectCard} from "@/components/projects/project-card";

import {
    Island, IslandHeader, IslandTitle, IslandDescription,
} from "@/components/ui/island";

import {demoProjects} from "@/lib/demo-projects";

interface ProjectCatalogProps {
    title: string;
    description: string;
    type?: "plugin" | "mod";
    query?: string;
}

export function ProjectCatalog({title, description, type, query = "",}: ProjectCatalogProps) {
    const normalizedQuery = query.trim().toLowerCase();

    const projects = demoProjects.filter((project) => {
        const matchesType = !type || project.type === type;

        const searchableText = [
            project.name,
            project.author,
            project.summary,
            project.type,
            ...(project.tags ?? []),
        ].join(" ").toLowerCase();

        const matchesQuery = searchableText.includes(normalizedQuery);

        return matchesType && matchesQuery;
    });

    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-4 sm:py-6">

            <Island padding="none" className="p-5 sm:p-8">
                <h1 className="text-3xl font-bold sm:text-4xl">
                    {title}
                </h1>

                <p className="mt-3 text-muted">
                    {description}
                </p>

                <p className="mt-4 text-sm text-muted">
                    Development preview — example listings only.
                </p>
            </Island>

            <Island>
                <IslandHeader>
                    <IslandTitle className="wrap-anywhere">
                        {normalizedQuery ? `Search results for "${query.trim()}"` : "Available projects"}
                    </IslandTitle>

                    <IslandDescription>
                        {projects.length}{" "}
                        {projects.length === 1 ? "project" : "projects"} found
                    </IslandDescription>
                </IslandHeader>

                {projects.length > 0 ? (
                    <div className="grid min-w-0 gap-4 md:grid-cols-2">
                        {projects.map((project) => (
                            <ProjectCard
                                key={project.slug}
                                {...project}
                            />
                        ))}
                    </div>) : (
                    <div className="flex flex-col items-center gap-3 py-12 text-center">
                        <SearchX
                            size={40}
                            className="text-muted"
                            aria-hidden="true"
                        />

                        <h3 className="text-lg font-semibold">
                            No projects found
                        </h3>

                        <p className="text-sm text-muted">
                            Try searching for another keyword.
                        </p>
                    </div>
                )}
            </Island>
        </main>
    );
}
