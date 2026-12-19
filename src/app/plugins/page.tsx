import type {Metadata} from "next";
import {ProjectCatalog} from "@/components/projects/project-catalog";

export const metadata: Metadata = {
    title: "Plugins",
    description: "Discover free and premium Minecraft server plugins.",
};

export default function PluginsPage() {
    return (
        <ProjectCatalog
            title="Minecraft Plugins"
            description="Customize your Minecraft server with free and premium plugins."
            type="plugin"
        />
    );
}
