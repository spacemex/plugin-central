import type {Metadata} from "next";
import {ProjectCatalog} from "@/components/projects/project-catalog";

export const metadata: Metadata = {
    title: "Mods",
    description: "Discover free Minecraft mods.",
};

export default function ModsPage() {
    return (
        <ProjectCatalog
            title="Minecraft Mods"
            description="Expand your Minecraft experience with free community-created mods."
            type="mod"
        />
    );
}
