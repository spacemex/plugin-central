import {Suspense} from "react";
import Link from "next/link";
import Form from "next/form";

import {
    SearchX,
    Search,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {ProjectCard} from "@/components/projects/project-card";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

import {
    Island,
    IslandHeader,
    IslandTitle,
    IslandDescription,
} from "@/components/ui/island";

import {
    parseProjectFilters,
    buildCatalogUrl,
    type CatalogPath,
    type CatalogSearchParams,
} from "@/lib/projects/filters";

import {
    getPublicProjects,
} from "@/lib/projects/queries";

interface ProjectCatalogProps {
    title: string;
    description: string;
    path: CatalogPath;
    fixedType?: "plugin" | "mod";

    searchParams: Promise<CatalogSearchParams>;
}

const selectClassName =
    "h-11 w-full min-w-0 rounded-xl " +
    "border border-border bg-background " +
    "px-3 text-sm text-foreground";

const paginationClassName =
    "inline-flex min-h-11 items-center " +
    "justify-center gap-2 rounded-xl " +
    "bg-surface px-4 text-sm font-medium " +
    "hover:bg-surface-hover";

export function ProjectCatalog(
    props: ProjectCatalogProps
) {
    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-4 sm:py-6">

            <Island padding="none" className="p-5 sm:p-8">
                <h1 className="text-3xl font-bold sm:text-4xl">
                    {props.title}
                </h1>

                <p className="mt-3 text-muted">
                    {props.description}
                </p>

                <p className="mt-4 text-sm text-muted">
                    Development preview — downloads and
                    purchases are not available yet.
                </p>
            </Island>

            <Suspense fallback={<CatalogLoading/>}>
                <CatalogContent {...props} />
            </Suspense>

        </main>
    );
}

async function CatalogContent({path, fixedType, searchParams}: ProjectCatalogProps) {
    const params = await searchParams;
    const filters = parseProjectFilters(params, fixedType);
    const result = await getPublicProjects(filters);

    return (
        <>
            <Island>
                <Form
                    key={`${filters.query}-${filters.type}-${filters.sort}`}
                    action={path}
                    role="search"
                    aria-label="Catalog filters"
                    className="flex flex-col gap-4"
                >
                    <div>
                        <label
                            htmlFor="catalog-query"
                            className="mb-2 block text-sm font-medium"
                        >
                            Search projects
                        </label>

                        <Input
                            id="catalog-query"
                            name="q"
                            type="search"
                            maxLength={100}
                            defaultValue={filters.query}
                            placeholder="Name, creator or tag..."
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">

                        {!fixedType && (
                            <div>
                                <label
                                    htmlFor="catalog-type"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Project type
                                </label>

                                <select
                                    id="catalog-type"
                                    name="type"
                                    defaultValue={filters.type}
                                    className={selectClassName}
                                >
                                    <option value="all">
                                        All projects
                                    </option>
                                    <option value="plugin">
                                        Plugins
                                    </option>
                                    <option value="mod">
                                        Mods
                                    </option>
                                </select>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="catalog-sort"
                                className="mb-2 block text-sm font-medium"
                            >
                                Sort by
                            </label>

                            <select
                                id="catalog-sort"
                                name="sort"
                                defaultValue={filters.sort}
                                className={selectClassName}
                            >
                                <option value="downloads">
                                    Most downloaded
                                </option>
                                <option value="newest">
                                    Newest
                                </option>
                                <option value="likes">
                                    Most liked
                                </option>
                                <option value="name">
                                    Name (A–Z)
                                </option>
                            </select>
                        </div>

                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit">
                            <Search size={17} aria-hidden="true"/>
                            Apply filters
                        </Button>

                        <Link
                            href={path}
                            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:text-foreground"
                        >
                            Reset filters
                        </Link>
                    </div>
                </Form>
            </Island>

            <Island>
                <IslandHeader>
                    <IslandTitle className="wrap-anywhere">
                        {filters.query ? `Search results for "${filters.query}"` : "Available projects"}
                    </IslandTitle>

                    <IslandDescription>
                        {result.total}{" "}
                        {result.total === 1 ? "project" : "projects"} found
                    </IslandDescription>
                </IslandHeader>

                {result.projects.length > 0 ? (
                    <>
                        <div className="grid min-w-0 gap-4 md:grid-cols-2">
                            {result.projects.map((project) => (
                                <ProjectCard
                                    key={project.slug}
                                    {...project}
                                />
                            ))}
                        </div>

                        <nav
                            aria-label="Project pagination"
                            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4"
                        >
                            <div>
                                {result.page > 1 && (
                                    <Link
                                        href={buildCatalogUrl(
                                            path,
                                            filters,
                                            result.page - 1
                                        )}
                                        className={paginationClassName}
                                    >
                                        <ChevronLeft
                                            size={16}
                                            aria-hidden="true"
                                        />
                                        Previous
                                    </Link>
                                )}
                            </div>

                            <p className="text-sm text-muted">
                                Page {result.page} of {result.totalPages}
                            </p>

                            <div>
                                {result.page < result.totalPages && (
                                    <Link
                                        href={buildCatalogUrl(
                                            path,
                                            filters,
                                            result.page + 1
                                        )}
                                        className={paginationClassName}
                                    >
                                        Next
                                        <ChevronRight
                                            size={16}
                                            aria-hidden="true"
                                        />
                                    </Link>
                                )}
                            </div>
                        </nav>
                    </>
                ) : (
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

                        <Link
                            href={path}
                            className="rounded-lg py-2 text-sm font-medium text-primary hover:underline"
                        >
                            Clear filters
                        </Link>
                    </div>
                )}
            </Island>
        </>
    );
}

function CatalogLoading() {
    return (
        <Island>
            <p role="status" className="text-sm text-muted">
                Loading projects...
            </p>

            <div
                aria-hidden="true"
                className="mt-4 grid gap-4 md:grid-cols-2"
            >
                {Array.from({length: 4}, (_, index) => (
                    <div
                        key={index}
                        className="h-48 animate-pulse rounded-xl bg-surface"
                    />
                ))}
            </div>
        </Island>
    );
}
