import type {Metadata} from "next";

import {
    ProjectCatalog,
} from "@/components/projects/project-catalog";

import type {
    CatalogSearchParams,
} from "@/lib/projects/filters";

export const metadata: Metadata = {
    title: "Mods",
    description: "Discover free Minecraft mods.",
};

interface ModsPageProps {
    searchParams: Promise<CatalogSearchParams>;
}

export default function ModsPage({searchParams,}: ModsPageProps) {
    return (
        <ProjectCatalog
            title="Minecraft Mods"
            description="Expand your Minecraft experience with free community-created mods."
            path="/mods"
            fixedType="mod"
            searchParams={searchParams}
        />
    );
}
