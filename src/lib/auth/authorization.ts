import "server-only";

import {notFound} from "next/navigation";

import {
    getAccountState,
    requireAccount,
    type CurrentAccount,
} from "./session";

import {
    hasPermission,
    type Permission,
} from "./permissions";

export class AuthorizationError extends Error {
    constructor(
        public readonly status: 401 | 403 | 404,
        message: string
    ) {
        super(message);
        this.name = "AuthorizationError";
    }
}

export async function authorizeAccount(
    permission?: Permission
): Promise<CurrentAccount> {
    const state = await getAccountState();

    if (state.status === "guest") {
        throw new AuthorizationError(
            401,
            "Authentication is required."
        );
    }

    if (state.status === "restricted") {
        throw new AuthorizationError(
            403,
            "This account is restricted."
        );
    }

    if (
        permission &&
        !hasPermission(state.account.user, permission)
    ) {
        throw new AuthorizationError(
            403,
            "You do not have permission to perform this operation."
        );
    }

    return state.account;
}

export async function requirePermission(
    permission: Permission
): Promise<CurrentAccount> {
    const account = await requireAccount();

    if (!hasPermission(account.user, permission)) {
        notFound();
    }

    return account;
}
