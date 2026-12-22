"use server";

import {headers} from "next/headers";
import {revalidatePath} from "next/cache";

import {getAuth} from "@/lib/auth";
import {getPrisma} from "@/lib/db";
import {getCurrentAccount} from "@/lib/auth/session";

interface ActionState {
    error: string;
}

export async function manageSessions(_previousState: ActionState, formData: FormData): Promise<ActionState> {
    const account = await getCurrentAccount();

    if (!account) {
        return {
            error: "Your session is no longer valid. Sign in again.",
        };
    }

    const operation = formData.get("operation");
    const requestHeaders = await headers();

    try {
        if (operation === "revoke") {
            const sessionId = formData.get("sessionId");

            if (typeof sessionId !== "string" || !sessionId || sessionId.length > 128) {
                return {
                    error: "Invalid session identifier.",
                };
            }

            if (sessionId === account.sessionId) {
                return {
                    error: "Use Sign out to end your current session.",
                };
            }

            const target = await getPrisma().session.findFirst({
                where: {
                    id: sessionId,
                    userId: account.user.id,

                    expiresAt: {
                        gt: new Date(),
                    },
                },

                select: {
                    token: true,
                },
            });

            if (!target) {
                return {error: "Session unavailable.",};
            }

            await getAuth().api.revokeSession({
                headers: requestHeaders,

                body: {
                    token: target.token,
                },
            });
        } else if (operation === "revoke-others") {
            await getAuth().api.revokeOtherSessions({headers: requestHeaders});
        } else {
            return {
                error: "Invalid session operation.",
            };
        }
    } catch {
        return {
            error: "Unable to revoke sessions. Try again.",
        };
    }

    revalidatePath("/account/security");

    return {
        error: "",
    };
}
