import {connection} from "next/server";

import {
    AuthorizationError,
} from "@/lib/auth/authorization";

import {
    getManageableProject,
} from "@/lib/projects/management";

interface RouteContext {
    params: Promise<{
        slug: string;
    }>;
}

const responseHeaders = {
    "Cache-Control": "private, no-store",
};

export async function GET(
    _request: Request,
    {params}: RouteContext
) {
    await connection();

    const {slug} = await params;

    try {
        const project = await getManageableProject(slug);

        return Response.json(
            {project},
            {
                status: 200,
                headers: responseHeaders,
            }
        );
    } catch (error) {
        if (error instanceof AuthorizationError) {
            return Response.json(
                {
                    error: error.message,
                },
                {
                    status: error.status,
                    headers: responseHeaders,
                }
            );
        }

        throw error;
    }
}