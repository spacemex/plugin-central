import "dotenv/config";

import {createPrismaClient} from "@/lib/db/client.ts";

async function main() {
    const prisma = createPrismaClient();

    try {
        await prisma.$connect();

        console.log("[OK] Connected to PostgreSQL.");

        const result = await prisma.$queryRaw<{ database: string; username: string }[]>`
            SELECT
                current_database() AS database,
                current_user AS username
        `;

        console.log("[OK] Database:", result[0]?.database);
        console.log("[OK] Username:", result[0]?.username);

        const versionCount = await prisma.minecraftVersion.count();

        console.log("[OK] MinecraftVersion model is accessible.");
        console.log("[OK] Minecraft versions:", versionCount);
        console.log("\nPlugin Central database checks passed.");

    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    console.error("[ERROR] Database connectivity check failed.");

    if (error instanceof Error) {
        console.error("Error type:", error.name);
    }

    process.exitCode = 1;
});
