import "server-only";

import {
    authorizeAccount,
    AuthorizationError,
} from "@/lib/auth/authorization";

import {
    Permission,
    canManageProject,
} from "@/lib/auth/permissions";

import {getPrisma} from "@/lib/db";

export async function getManageableProject(
    slug: string
) {
    const account = await authorizeAccount(
        Permission.PROJECT_MANAGE_OWN
    );

    if (
        slug.length < 3 ||
        slug.length > 80 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
        throw new AuthorizationError(
            404,
            "Project not found."
        );
    }

    const project = await getPrisma().project.findUnique({
        where: {
            slug,
        },

        select: {
            ownerId: true,
            slug: true,
            name: true,
            summary: true,
            status: true,
            type: true,
        },
    });

    if (
        !project ||
        !canManageProject(account.user, project.ownerId)
    ) {
        throw new AuthorizationError(
            404,
            "Project not found."
        );
    }

    return {
        slug: project.slug,
        name: project.name,
        summary: project.summary,
        status: project.status,
        type: project.type,
    };
}