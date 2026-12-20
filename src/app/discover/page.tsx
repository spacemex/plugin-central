import type {Metadata} from "next";

import {
    ProjectCatalog,
} from "@/components/projects/project-catalog";

import type {
    CatalogSearchParams,
} from "@/lib/projects/filters";

export const metadata: Metadata = {
    title: "Discover",
    description: "Discover Minecraft plugins and mods.",
};

interface DiscoverPageProps {
    searchParams: Promise<CatalogSearchParams>;
}

export default function DiscoverPage({
                                         searchParams,
                                     }: DiscoverPageProps) {
    return (
        <ProjectCatalog
            title="Discover"
            description="Explore Minecraft plugins and mods created by the community."
            path="/discover"
            searchParams={searchParams}
        />
    );
}
