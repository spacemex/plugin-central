import "server-only";

import {headers} from "next/headers";
import {redirect} from "next/navigation";

import {getAuth} from "@/lib/auth";
import {getPrisma} from "@/lib/db";

export async function getCurrentAccount() {
    const authentication = await getAuth().api.getSession({
        headers: await headers(),
    });

    if (!authentication) {
        return null;
    }

    const session = await getPrisma().session.findFirst({
        where: {
            id: authentication.session.id,
            userId: authentication.user.id,
            expiresAt: {
                gt: new Date(),
            },
        },

        select: {
            id: true,
            expiresAt: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    displayUsername: true,
                    email: true,
                    emailVerified: true,
                    role: true,
                    isVip: true,
                    banned: true,
                    banExpires: true,
                    image: true,
                    createdAt: true,
                },
            },
        },
    });

    if (!session || session.user.banned || !session.user.emailVerified) {
        return null;
    }

    return {
        sessionId: session.id,
        expiresAt: session.expiresAt,
        user: session.user,
    };
}

export async function requireAccount() {
    const account = await getCurrentAccount();

    if (!account) {
        redirect("/sign-in");
    }

    return account;
}

export type CurrentAccount = NonNullable<Awaited<ReturnType<typeof getCurrentAccount>>>;
