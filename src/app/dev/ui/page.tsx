import type {Metadata} from "next";
import {notFound} from "next/navigation";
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

export const metadata: Metadata = {
    title: "UI Showcase",
    robots: {
        index: false,
        follow: false,
    },
};

export default function UIShowcasePage() {
    if (process.env.NODE_ENV !== "development") {
        notFound();
    }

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

                    <div className="relative">
                        <Search
                            size={18}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />

                        <Input
                            type="search"
                            aria-label="Search projects"
                            placeholder="Search plugins and mods..."
                            className="pl-10"
                        />
                    </div>

                    <Input
                        aria-label="Username"
                        placeholder="Username"
                    />

                    <Input
                        type="email"
                        aria-label="Email address"
                        placeholder="Email address"
                    />

                    <Input
                        aria-label="Disabled input"
                        placeholder="Disabled input"
                        disabled
                    />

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
                    {demoProjects.map((project) => (
                        <ProjectCard
                            key={project.slug}
                            {...project}
                        />
                    ))}
                </div>
            </Island>

        </main>
    );
}
