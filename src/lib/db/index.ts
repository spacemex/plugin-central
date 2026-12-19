import "server-only";

import type {PrismaClient} from "@/generated/prisma/client";

import {createPrismaClient} from "./client";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

let productionClient: PrismaClient | undefined;

export function getPrisma(): PrismaClient {
    if (process.env.NODE_ENV === "production") {
        productionClient ??= createPrismaClient();
        return productionClient;
    }

    globalForPrisma.prisma ??= createPrismaClient();

    return globalForPrisma.prisma;
}
