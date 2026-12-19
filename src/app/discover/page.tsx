import type {Metadata} from "next";
import {Suspense} from "react";

import {ProjectCatalog} from "@/components/projects/project-catalog";
import {Island} from "@/components/ui/island";

export const metadata: Metadata = {
    title: "Discover",
    description: "Discover Minecraft plugins and mods.",
};

interface DiscoverPageProps {
    searchParams: Promise<{
        q?: string | string[];
    }>;
}

export default function DiscoverPage({searchParams,}: DiscoverPageProps) {
    return (
        <Suspense fallback={
                      <main className="page-shell py-4 sm:py-6 (Suspense fallback's main element)">
                          <Island>
                              <p className="text-muted">
                                  Loading projects...
                              </p>
                          </Island>
                      </main>
                  }>
            <DiscoverContent searchParams={searchParams}/>
        </Suspense>
    );
}

async function DiscoverContent({searchParams,}: DiscoverPageProps) {
    const params = await searchParams;
    const query = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";

    return (
        <ProjectCatalog
            title="Discover"
            description="Explore Minecraft plugins and mods created by the community."
            query={query.slice(0, 100)}
        />
    );
}
