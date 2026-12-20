import "dotenv/config";

import {createPrismaClient} from "@/lib/db/client.ts";

const CREATOR_ID = "seed-user-creator";
const PLAYER_ID = "seed-user-player";

const minecraftVersions = [
    "1.20.1",
    "1.20.4",
    "1.20.6",
    "1.21",
    "1.21.1",
    "1.21.4",
];

const javaVersions = [
    8,
    11,
    17,
    21,
    25,
];

const projects = [
    {
        slug: "central-essentials",
        name: "Central Essentials",
        summary: "Essential utilities and commands for your Minecraft server.",
        type: "PLUGIN",
        status: "PUBLISHED",
        priceCents: 0,
        adsEnabled: true,
        tags: ["Paper", "Utility", "Commands"],
        minecraft: ["1.21", "1.21.1"],
        java: [21],
    },
    {
        slug: "enhanced-adventures",
        name: "Enhanced Adventures",
        summary: "Expand your Minecraft experience with additional exploration features.",
        type: "MOD",
        status: "PUBLISHED",
        priceCents: 0,
        adsEnabled: true,
        tags: ["Fabric", "Adventure", "Worldgen"],
        minecraft: ["1.20.1", "1.21.1"],
        java: [17, 21],
    },
    {
        slug: "advanced-moderation",
        name: "Advanced Moderation",
        summary: "Powerful moderation tools designed for large Minecraft communities.",
        type: "PLUGIN",
        status: "PUBLISHED",
        priceCents: 1499,
        adsEnabled: false,
        tags: ["Paper", "Moderation", "Admin"],
        minecraft: ["1.21", "1.21.1"],
        java: [21],
    },
    {
        slug: "better-landscapes",
        name: "Better Landscapes",
        summary: "Discover beautiful new landscapes and improved world generation.",
        type: "MOD",
        status: "PUBLISHED",
        priceCents: 0,
        adsEnabled: false,
        tags: ["NeoForge", "Worldgen", "Adventure"],
        minecraft: ["1.21.1", "1.21.4"],
        java: [21],
    },
    {
        slug: "private-development-project",
        name: "Private Development Project",
        summary: "A draft project used for visibility testing.",
        type: "PLUGIN",
        status: "DRAFT",
        priceCents: 0,
        adsEnabled: false,
        tags: ["Paper", "Utility"],
        minecraft: ["1.21.1"],
        java: [21],
    },
] as const;

function assertSafeEnvironment() {
    if (process.env.NODE_ENV === "production") {
        throw new Error(
            "Development seeding is prohibited in production."
        );
    }

    if (process.env.SEED_DEMO_DATA !== "true") {
        throw new Error(
            "Set SEED_DEMO_DATA=true to enable development seeding."
        );
    }

    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        throw new Error("DATABASE_URL is required.");
    }

    const url = new URL(connectionString);

    if (!["localhost", "127.0.0.1"].includes(url.hostname)) {
        throw new Error(
            "Development seeding requires a local database."
        );
    }
}

async function main() {
    assertSafeEnvironment();

    const prisma = createPrismaClient();

    try {
        await prisma.$connect();

        const databases = await prisma.$queryRaw<
            { name: string }[]
        >`
            SELECT current_database() AS name
        `;

        if (
            !["plugin_central", "plugin_central_test"]
                .includes(databases[0]?.name ?? "")
        ) {
            throw new Error(
                "Development seeding is not allowed for this database."
            );
        }

        console.log("Starting Plugin Central development seed...");

        await prisma.$transaction(async (tx) => {

            const settings =
                await tx.platformSettings.findUniqueOrThrow({
                    where: {id: "marketplace"},
                });

            console.log(
                "[OK] Preserving commission:",
                `${settings.commissionBps / 100}%`
            );


            const creator = await tx.user.upsert({
                where: {id: CREATOR_ID},
                update: {},
                create: {
                    id: CREATOR_ID,
                    name: "ExampleDeveloper",
                    username: "exampledeveloper",
                    displayUsername: "ExampleDeveloper",
                    email: "creator@example.invalid",
                },
            });

            const player = await tx.user.upsert({
                where: {id: PLAYER_ID},
                update: {},
                create: {
                    id: PLAYER_ID,
                    name: "ExamplePlayer",
                    username: "exampleplayer",
                    displayUsername: "ExamplePlayer",
                    email: "player@example.invalid",
                },
            });

            console.log("[OK] Development users");


            await tx.minecraftVersion.createMany({
                data: minecraftVersions.map((version) => ({
                    version,
                })),
                skipDuplicates: true,
            });

            await tx.javaVersion.createMany({
                data: javaVersions.map((version) => ({
                    version,
                })),
                skipDuplicates: true,
            });

            console.log("[OK] Compatibility catalogs");


            const tagNames = new Set(
                projects.flatMap((project) => [...project.tags])
            );

            for (const name of tagNames) {
                const slug = name.toLowerCase();

                await tx.tag.upsert({
                    where: {slug},
                    update: {},
                    create: {
                        name,
                        slug,
                        createdById: creator.id,
                    },
                });
            }

            console.log("[OK] Project tags");


            for (const fixture of projects) {
                const id = `seed-project-${fixture.slug}`;

                await tx.project.upsert({
                    where: {id},


                    update: {},

                    create: {
                        id,
                        name: fixture.name,
                        slug: fixture.slug,
                        summary: fixture.summary,

                        description:
                            `# ${fixture.name}\n\n` +
                            `${fixture.summary}\n\n` +
                            "This is a development demonstration project.",

                        type: fixture.type,
                        status: fixture.status,
                        priceCents: fixture.priceCents,
                        adsEnabled: fixture.adsEnabled,

                        publishedAt:
                            fixture.status === "PUBLISHED"
                                ? new Date()
                                : null,

                        owner: {
                            connect: {id: creator.id},
                        },

                        tags: {
                            create: fixture.tags.map((name, index) => ({
                                slot: index + 1,
                                tag: {
                                    connect: {
                                        slug: name.toLowerCase(),
                                    },
                                },
                            })),
                        },

                        versions: {
                            create: {
                                versionNumber: "1.0.0",
                                title: "Initial development release",
                                changelog: "Example release metadata.",

                                status: "DRAFT",

                                minecraftCompatibility: {
                                    create: fixture.minecraft.map(
                                        (version) => ({
                                            minecraftVersion: {
                                                connect: {version},
                                            },
                                        })
                                    ),
                                },

                                javaCompatibility: {
                                    create: fixture.java.map(
                                        (version) => ({
                                            javaVersion: {
                                                connect: {version},
                                            },
                                        })
                                    ),
                                },
                            },
                        },

                        ...(fixture.status === "PUBLISHED"
                            ? {
                                likes: {
                                    create: {
                                        user: {
                                            connect: {id: player.id},
                                        },
                                    },
                                },

                                favorites: {
                                    create: {
                                        user: {
                                            connect: {id: player.id},
                                        },
                                    },
                                },

                                comments: {
                                    create: {
                                        content: "Example development comment.",
                                        author: {connect: {id: player.id}},
                                    },
                                },
                            } : {}),
                    },
                });

                console.log("[OK] Project:", fixture.name);
            }
        }, {
            timeout: 30_000,
        });

        console.log("\nDevelopment seeding completed.");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    console.error("[ERROR] Development seeding failed.");

    if (error instanceof Error) {
        console.error(error.message);
    }

    process.exitCode = 1;
});
