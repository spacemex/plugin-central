import type {ProjectCardProps} from "@/components/projects/project-card";

export interface DemoProject extends ProjectCardProps {
    slug: string;
}

export const demoProjects: DemoProject[] = [
    {
        slug: "central-essentials",
        name: "Central Essentials",
        author: "ExampleDeveloper",
        summary: "Essential utilities and commands for your Minecraft server.",
        type: "plugin",
        downloads: 12500,
        likes: 320,
        tags: ["Paper", "Utility", "Commands"],
    },
    {
        slug: "enhanced-adventures",
        name: "Enhanced Adventures",
        author: "ExampleDeveloper",
        summary: "Expand your Minecraft experience with additional exploration features.",
        type: "mod",
        downloads: 48900,
        likes: 1250,
        tags: ["Fabric", "Adventure", "Worldgen"],
    },
    {
        slug: "advanced-moderation",
        name: "Advanced Moderation",
        author: "ExampleDeveloper",
        summary: "Powerful moderation tools designed for large Minecraft communities.",
        type: "plugin",
        price: 14.99,
        downloads: 2300,
        likes: 95,
        tags: ["Paper", "Moderation", "Admin"],
    },
    {
        slug: "better-landscapes",
        name: "Better Landscapes",
        author: "ExampleDeveloper",
        summary: "Discover beautiful new landscapes and improved world generation.",
        type: "mod",
        downloads: 78200,
        likes: 2800,
        tags: ["NeoForge", "Worldgen", "Adventure"],
    },
];
