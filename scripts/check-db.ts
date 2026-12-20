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

        const [
            users,
            accounts,
            sessions,
            verifications,
            personalAccessTokens,
            minecraftVersions,
        ] = await Promise.all([
            prisma.user.count(),
            prisma.account.count(),
            prisma.session.count(),
            prisma.verification.count(),
            prisma.personalAccessToken.count(),
            prisma.minecraftVersion.count(),
        ]);


        const [
            projects,
            projectVersions,
            versionFiles,
            projectLinks,
            javaVersions,
            minecraftCompatibility,
            javaCompatibility,
        ] = await Promise.all([
            prisma.project.count(),
            prisma.projectVersion.count(),
            prisma.versionFile.count(),
            prisma.projectLink.count(),
            prisma.javaVersion.count(),
            prisma.versionMinecraftCompatibility.count(),
            prisma.versionJavaCompatibility.count(),
        ]);

        console.log("[OK] Projects:", projects);
        console.log("[OK] Project versions:", projectVersions);
        console.log("[OK] Version files:", versionFiles);
        console.log("[OK] Project links:", projectLinks);
        console.log("[OK] Java versions:", javaVersions);
        console.log("[OK] Minecraft compatibility:", minecraftCompatibility);
        console.log("[OK] Java compatibility:", javaCompatibility);

        console.log("[OK] Users:", users);
        console.log("[OK] Accounts:", accounts);
        console.log("[OK] Sessions:", sessions);
        console.log("[OK] Verifications:", verifications);
        console.log("[OK] Personal access tokens:", personalAccessTokens);
        console.log("[OK] Minecraft versions:", minecraftVersions);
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
