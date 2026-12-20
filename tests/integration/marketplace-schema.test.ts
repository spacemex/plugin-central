import "dotenv/config";

import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";

const {Client} = pg;

test("marketplace constraints preserve valid purchase records", async () => {
    const connectionString = process.env.DATABASE_URL;

    assert.ok(connectionString);

    const client = new Client({
        connectionString,
        connectionTimeoutMillis: 5000,
    });

    await client.connect();

    try {
        const database = await client.query(
            "SELECT current_database() AS name"
        );

        assert.ok(
            ["plugin_central", "plugin_central_test"].includes(
                database.rows[0].name
            ),
            "Use a development or test database."
        );

        await client.query("BEGIN");

        async function expectViolation(
            operation: () => Promise<unknown>,
            code: string
        ) {
            await client.query("SAVEPOINT marketplace_test");

            try {
                await assert.rejects(operation, {code});
            } finally {
                await client.query(
                    "ROLLBACK TO SAVEPOINT marketplace_test"
                );
                await client.query(
                    "RELEASE SAVEPOINT marketplace_test"
                );
            }
        }

        const buyerId = randomUUID();
        const sellerId = randomUUID();
        const projectId = randomUUID();
        const purchaseId = randomUUID();

        for (const id of [buyerId, sellerId]) {
            await client.query(
                `INSERT INTO "users"
                     ("id", "name", "email", "updatedAt")
                 VALUES ($1, $2, $3, NOW())`,
                [id, "Test User", `${id}@example.invalid`]
            );
        }

        await client.query(
            `INSERT INTO "projects"
             ("id", "ownerId", "name", "slug",
              "summary", "type", "priceCents", "updatedAt")
             VALUES ($1, $2, 'Test Plugin', $3,
                     'Marketplace test', 'PLUGIN', 2000, NOW())`,
            [projectId, sellerId, `test-${projectId}`]
        );

        const settings = await client.query(
            `UPDATE "platform_settings"
             SET "commissionBps" = 1500,
                 "updatedAt" = NOW()
             WHERE "id" = 'marketplace'`
        );

        assert.equal(settings.rowCount, 1);

        await expectViolation(
            () => client.query(
                `UPDATE "platform_settings"
                 SET "commissionBps" = 10001
                 WHERE "id" = 'marketplace'`
            ),
            "23514"
        );

        await client.query(
            `INSERT INTO "purchases"
             ("id", "buyerId", "sellerId", "projectId",
              "grossCents", "commissionBps",
              "platformFeeCents", "creatorCents",
              "status", "paidAt", "updatedAt")
             VALUES ($1, $2, $3, $4, 2000, 1500,
                     300, 1700, 'PAID', NOW(), NOW())`,
            [purchaseId, buyerId, sellerId, projectId]
        );

        // Change the current commission.
        await client.query(
            `UPDATE "platform_settings"
             SET "commissionBps" = 1000,
                 "updatedAt" = NOW()
             WHERE "id" = 'marketplace'`
        );

        // The historical purchase must retain 15%.
        const purchase = await client.query(
            `SELECT "commissionBps",
                    "platformFeeCents",
                    "creatorCents"
             FROM "purchases"
             WHERE "id" = $1`,
            [purchaseId]
        );

        assert.equal(purchase.rows[0].commissionBps, 1500);
        assert.equal(purchase.rows[0].platformFeeCents, 300);
        assert.equal(purchase.rows[0].creatorCents, 1700);

        // Reject incorrect commission calculations.
        await expectViolation(
            () => client.query(
                `UPDATE "purchases"
                 SET "platformFeeCents" = 400,
                     "creatorCents"     = 1600
                 WHERE "id" = $1`,
                [purchaseId]
            ),
            "23514"
        );

        const licenseQuery = `
            INSERT INTO "plugin_licenses"
                ("buyerId", "projectId", "purchaseId")
            VALUES ($1, $2, $3)
        `;

        await expectViolation(
            () => client.query(
                licenseQuery,
                [sellerId, projectId, purchaseId]
            ),
            "23503"
        );

        await client.query(
            licenseQuery,
            [buyerId, projectId, purchaseId]
        );

        await expectViolation(
            () => client.query(
                licenseQuery,
                [buyerId, projectId, purchaseId]
            ),
            "23505"
        );

        const destinationId = randomUUID();

        await client.query(
            `INSERT INTO "payout_destinations"
             ("id", "projectId", "creatorId",
              "provider", "destinationReference", "updatedAt")
             VALUES ($1, $2, $3, 'STRIPE_CONNECT',
                     'test-destination', NOW())`,
            [destinationId, projectId, sellerId]
        );

        await expectViolation(
            () => client.query(
                `INSERT INTO "payout_requests"
                 ("id", "destinationId",
                  "amountCents", "updatedAt")
                 VALUES ($1, $2, -100, NOW())`,
                [randomUUID(), destinationId]
            ),
            "23514"
        );

        console.log("[OK] Marketplace constraints passed.");
    } finally {
        try {
            await client.query("ROLLBACK");
        } finally {
            await client.end();
        }
    }
});
