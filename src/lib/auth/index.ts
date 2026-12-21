import "server-only";

import {getPrisma} from "@/lib/db";
import {createAuth} from "./config";

type Auth = ReturnType<typeof createAuth>;

let authInstance: Auth | undefined;

export function getAuth(): Auth {
    authInstance ??= createAuth(getPrisma());
    return authInstance;
}

export type AuthSession = Auth["$Infer"]["Session"];
