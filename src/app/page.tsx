import {demoProjects} from "@/lib/demo-projects";
import {
    Search,
    Download,
    Plus,
    Trash2,
    Settings,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Badge} from "@/components/ui/badge";

import {
    Island,
    IslandHeader,
    IslandTitle,
    IslandDescription,
} from "@/components/ui/island";

import {ProjectCard} from "@/components/projects/project-card";

export default function Home() {
    return (
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">

            {/* Welcome */}
            <Island padding="lg">
                <p className="mb-2 text-sm font-semibold text-primary">
                    DEVELOPMENT PREVIEW
                </p>

                <h1 className="text-4xl font-bold sm:text-5xl">
                    Plugin Central
                </h1>

                <p className="mt-3 text-muted">
                    Discover, publish, and share Minecraft plugins
                    and mods with the community.
                </p>
            </Island>

            {/* Buttons */}
            <Island>
                <IslandHeader>
                    <IslandTitle>Buttons</IslandTitle>

                    <IslandDescription>
                        Reusable button variants and sizes.
                    </IslandDescription>
                </IslandHeader>

                <div className="flex flex-wrap items-center gap-3">
                    <Button>
                        <Download size={16}/>
                        Download
                    </Button>

                    <Button variant="secondary">
                        <Plus size={16}/>
                        Create Project
                    </Button>

                    <Button variant="outline">
                        Outline
                    </Button>

                    <Button variant="ghost">
                        Ghost
                    </Button>

                    <Button variant="danger">
                        <Trash2 size={16}/>
                        Delete
                    </Button>

                    <Button disabled>
                        Disabled
                    </Button>

                    <Button
                        variant="secondary"
                        size="icon"
                        aria-label="Settings"
                    >
                        <Settings size={18}/>
                    </Button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg">Large</Button>
                </div>
            </Island>

            {/* Inputs */}
            <Island>
                <IslandHeader>
                    <IslandTitle>Inputs</IslandTitle>

                    <IslandDescription>
                        Text fields and search components.
                    </IslandDescription>
                </IslandHeader>

                <div className="grid gap-4 sm:grid-cols-2">
                    {demoProjects.map((project) => (
                        <ProjectCard
                            key={project.slug}
                            {...project}
                        />
                    ))}
                </div>
            </Island>

            {/* Badges */}
            <Island>
                <IslandHeader>
                    <IslandTitle>Badges</IslandTitle>

                    <IslandDescription>
                        Project categories and statuses.
                    </IslandDescription>
                </IslandHeader>

                <div className="flex flex-wrap gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="primary">Premium</Badge>
                    <Badge variant="success">Approved</Badge>
                    <Badge variant="danger">Rejected</Badge>
                    <Badge variant="warning">Pending</Badge>
                    <Badge variant="info">Mod</Badge>
                </div>
            </Island>

            {/* Project Cards */}
            <Island>
                <IslandHeader>
                    <IslandTitle>Project Cards</IslandTitle>

                    <IslandDescription>
                        Example projects for testing our components.
                        These are not real listings.
                    </IslandDescription>
                </IslandHeader>

                <div className="grid gap-4 sm:grid-cols-2">

                    <ProjectCard
                        name="Central Essentials"
                        author="ExampleDeveloper"
                        summary="Essential utilities and commands
                                 for your Minecraft server."
                        type="plugin"
                        downloads={12500}
                        likes={320}
                        tags={["Paper", "Utility", "Commands"]}
                    />

                    <ProjectCard
                        name="Enhanced Adventures"
                        author="ExampleDeveloper"
                        summary="Expand your Minecraft experience with
                                 additional exploration features."
                        type="mod"
                        downloads={48900}
                        likes={1250}
                        tags={["Fabric", "Adventure", "Worldgen"]}
                    />

                    <ProjectCard
                        name="Advanced Moderation"
                        author="ExampleDeveloper"
                        summary="Powerful moderation tools designed
                                 for large Minecraft communities."
                        type="plugin"
                        price={14.99}
                        downloads={2300}
                        likes={95}
                        tags={["Paper", "Moderation", "Admin"]}
                    />

                    <ProjectCard
                        name="Better Landscapes"
                        author="ExampleDeveloper"
                        summary="Discover beautiful new landscapes
                                 and improved world generation."
                        type="mod"
                        downloads={78200}
                        likes={2800}
                        tags={["NeoForge", "Worldgen", "Adventure"]}
                    />

                </div>
            </Island>

        </main>
    );
}
