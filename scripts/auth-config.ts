import "dotenv/config";

import {
    createPrismaClient,
} from "@/lib/db/client.ts";

import {
    createAuth,
} from "@/lib/auth/config.ts";

export const auth = createAuth(
    createPrismaClient()
);
