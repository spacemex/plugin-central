import type {Metadata} from "next";

import {
    ProjectCatalog,
} from "@/components/projects/project-catalog";

import type {
    CatalogSearchParams,
} from "@/lib/projects/filters";

export const metadata: Metadata = {
    title: "Plugins",
    description: "Discover free and premium Minecraft server plugins.",
};

interface PluginsPageProps {
    searchParams: Promise<CatalogSearchParams>;
}

export default function PluginsPage({
                                        searchParams,
                                    }: PluginsPageProps) {
    return (
        <ProjectCatalog
            title="Minecraft Plugins"
            description="Customize your Minecraft server with free and premium plugins."
            path="/plugins"
            fixedType="plugin"
            searchParams={searchParams}
        />
    );
}
