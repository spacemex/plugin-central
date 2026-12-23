import "server-only";

import {connection} from "next/server";

import type {Prisma} from "@/generated/prisma/client";
import type {ProjectCardProps} from "@/components/projects/project-card";

import {getPrisma} from "@/lib/db";

import {
    PROJECT_PAGE_SIZE,
    escapeSearchPattern,
    type ProjectFilters,
    type ProjectSort,
} from "./filters";

import {
    isValidUsername,
    normalizeUsername,
} from "@/lib/auth/validation";

const projectCardSelect = {
    slug: true,
    name: true,
    summary: true,
    type: true,
    priceCents: true,
    downloadCount: true,

    owner: {
        select: {
            name: true,
            username: true,
            displayUsername: true,
        },
    },

    tags: {
        orderBy: {
            slot: "asc",
        },
        select: {
            tag: {
                select: {
                    name: true,
                },
            },
        },
    },

    _count: {
        select: {
            likes: true,
        },
    },
} satisfies Prisma.ProjectSelect;

type ProjectRecord = Prisma.ProjectGetPayload<{ select: typeof projectCardSelect; }>;

export interface PublicProject extends ProjectCardProps {
    slug: string;
}

export interface ProjectCatalogResult {
    projects: PublicProject[];
    total: number;
    page: number;
    totalPages: number;
}

const projectOrderBy: Record<ProjectSort, Prisma.ProjectOrderByWithRelationInput[]> = {
    downloads: [
        {downloadCount: "desc"},
        {name: "asc"},
        {id: "asc"},
    ],

    newest: [
        {
            publishedAt: {
                sort: "desc",
                nulls: "last",
            },
        },
        {id: "asc"},
    ],

    likes: [
        {likes: {_count: "desc"}},
        {name: "asc"},
        {id: "asc"},
    ],

    name: [
        {name: "asc"},
        {id: "asc"},
    ],
};

function toPublicProject(project: ProjectRecord): PublicProject {
    return {
        slug: project.slug,
        name: project.name,
        summary: project.summary,

        author:
            project.owner.displayUsername ??
            project.owner.username ??
            project.owner.name,

        type: project.type === "PLUGIN" ? "plugin" : "mod",

        price: project.priceCents / 100,

        downloads: project.downloadCount,
        likes: project._count.likes,

        tags: project.tags.map(
            ({tag}) => tag.name
        ),
        authorUsername: project.owner.username ?? undefined,
    };
}

function buildProjectWhere(filters: ProjectFilters): Prisma.ProjectWhereInput {
    const where: Prisma.ProjectWhereInput = {
        status: "PUBLISHED",
    };

    if (filters.type !== "all") {
        where.type =
            filters.type === "plugin"
                ? "PLUGIN"
                : "MOD";
    }

    if (filters.query) {
        const textFilter = {
            contains: escapeSearchPattern(filters.query),
            mode: "insensitive" as const,
        };

        where.OR = [
            {name: textFilter},
            {slug: textFilter},
            {summary: textFilter},

            {
                owner: {
                    is: {
                        OR: [
                            {name: textFilter},
                            {username: textFilter},
                            {displayUsername: textFilter},
                        ],
                    },
                },
            },

            {
                tags: {
                    some: {
                        tag: {
                            is: {
                                OR: [
                                    {name: textFilter},
                                    {slug: textFilter},
                                ],
                            },
                        },
                    },
                },
            },
        ];

        const normalizedQuery = filters.query.toLowerCase();

        if (normalizedQuery === "plugin") {
            where.OR.push({type: "PLUGIN"});
        }

        if (normalizedQuery === "mod") {
            where.OR.push({type: "MOD"});
        }
    }

    return where;
}

export async function getPublicProjects(filters: ProjectFilters): Promise<ProjectCatalogResult> {
    await connection();

    const prisma = getPrisma();
    const where = buildProjectWhere(filters);

    return prisma.$transaction(async (tx) => {
        const total = await tx.project.count({
            where,
        });

        const totalPages = Math.max(1, Math.ceil(total / PROJECT_PAGE_SIZE));
        const page = Math.min(Math.max(1, filters.page), totalPages);

        const records = await tx.project.findMany({
            where,
            select: projectCardSelect,
            orderBy: projectOrderBy[filters.sort],
            skip: (page - 1) * PROJECT_PAGE_SIZE,
            take: PROJECT_PAGE_SIZE,
        });

        return {
            projects: records.map(toPublicProject),
            total,
            page,
            totalPages,
        };
    }, {
        isolationLevel: "RepeatableRead",
    });
}

export async function getFeaturedProjects():
    Promise<PublicProject[]> {
    await connection();

    const records = await getPrisma().project.findMany({
        where: {
            status: "PUBLISHED",
        },

        select: projectCardSelect,
        orderBy: projectOrderBy.downloads,

        take: 4,
    });

    return records.map(toPublicProject);
}


export async function getPublicProfile(
    requestedUsername: string
) {
    await connection();

    const username = normalizeUsername(requestedUsername);

    if (!isValidUsername(username)) {
        return null;
    }

    const prisma = getPrisma();

    return prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
            where: {
                username,
                banned: false,
            },

            select: {
                id: true,
                username: true,
                displayUsername: true,
                name: true,
                image: true,
                createdAt: true,
            },
        });

        if (!user || !user.username) {
            return null;
        }

        const where: Prisma.ProjectWhereInput = {
            ownerId: user.id,
            status: "PUBLISHED",
        };

        const [records, statistics, likes] =
            await Promise.all([
                tx.project.findMany({
                    where,
                    select: projectCardSelect,
                    orderBy: projectOrderBy.newest,
                    take: 12,
                }),

                tx.project.aggregate({
                    where,
                    _count: {
                        _all: true,
                    },
                    _sum: {
                        downloadCount: true,
                    },
                }),

                tx.projectLike.count({
                    where: {
                        project: {
                            is: where,
                        },
                    },
                }),
            ]);

        return {
            username: user.username,
            displayName:
                user.displayUsername ??
                user.username,

            image: user.image,
            createdAt: user.createdAt,

            projectCount: statistics._count._all,
            downloadCount:
                statistics._sum.downloadCount ?? 0n,
            likeCount: likes,

            projects: records.map(toPublicProject),
        };
    }, {
        isolationLevel: "RepeatableRead",
    });
}
