import {test} from "node:test";
import assert from "node:assert/strict";

import {
    Permission,
    hasPermission,
    hasAllPermissions,
    canModerateUser,
    getPermissions,
    type PermissionActor,
    canManageProject
} from "@/lib/auth/permissions.ts";

import type {StaffRole,} from "@/generated/prisma/enums.ts";

function createActor(role: StaffRole = "USER", overrides: Partial<PermissionActor> = {}): PermissionActor {
    return {
        role,
        isVip: false,
        banned: false,
        ...overrides,
    };
}

test("guests can browse and download free projects", () => {
    assert.equal(hasPermission(null, Permission.PROJECT_BROWSE), true);
    assert.equal(hasPermission(null, Permission.PROJECT_DOWNLOAD_FREE), true);
});

test("guests cannot publish projects or purchase plugins", () => {
    assert.equal(hasPermission(null, Permission.PROJECT_CREATE), false);
    assert.equal(hasPermission(null, Permission.PLUGIN_PURCHASE), false);
});

test("regular users can create projects", () => {
    const actor = createActor();
    assert.equal(hasPermission(actor, Permission.PROJECT_CREATE), true);
});

test("regular users cannot manage every project", () => {
    const actor = createActor();
    assert.equal(hasPermission(actor, Permission.PROJECT_MANAGE_ANY), false);
});

test("regular users cannot moderate other users", () => {
    const actor = createActor();
    assert.equal(hasPermission(actor, Permission.USER_MODERATE), false);
});

test("VIP users can bypass ads and speed limits", () => {
    const actor = createActor("USER", {
        isVip: true,
    });

    assert.equal(
        hasAllPermissions(actor, [
            Permission.ADS_BYPASS,
            Permission.DOWNLOAD_SPEED_BYPASS,
        ]), true);
});

test("VIP status does not grant staff permissions", () => {
    const actor = createActor("USER", {
        isVip: true,
    });
    assert.equal(hasPermission(actor, Permission.USER_MODERATE), false);
    assert.equal(hasPermission(actor, Permission.PROJECT_MANAGE_ANY), false);
});

test("moderators can moderate regular users", () => {
    const actor = createActor("MOD");
    assert.equal(canModerateUser(actor, "USER"), true);
});

test("moderators cannot moderate higher or equal roles", () => {
    const actor = createActor("MOD");
    assert.equal(canModerateUser(actor, "MOD"), false);
    assert.equal(canModerateUser(actor, "ADMIN"), false);
    assert.equal(canModerateUser(actor, "SUPER_ADMIN"), false);
});

test("administrators can manage any project", () => {
    const actor = createActor("ADMIN");
    assert.equal(hasPermission(actor, Permission.PROJECT_MANAGE_ANY), true);
});

test("administrators cannot moderate other administrators", () => {
    const actor = createActor("ADMIN");
    assert.equal(canModerateUser(actor, "ADMIN"), false);
});

test("only SuperAdmins can inspect paid files", () => {
    const roles: StaffRole[] = [
        "USER",
        "MOD",
        "ADMIN",
        "SUPER_ADMIN",
    ];

    for (const role of roles) {
        assert.equal(hasPermission(createActor(role), Permission.PLUGIN_INSPECT_PAID), role === "SUPER_ADMIN");
    }
});

test("only SuperAdmins can manage staff roles", () => {
    const roles: StaffRole[] = [
        "USER",
        "MOD",
        "ADMIN",
        "SUPER_ADMIN",
    ];

    for (const role of roles) {
        assert.equal(hasPermission(
            createActor(role),
            Permission.USER_MANAGE_ROLES
        ), role === "SUPER_ADMIN");
    }
});

test("staff roles do not automatically receive VIP benefits", () => {
    const actor = createActor("SUPER_ADMIN");
    assert.equal(hasPermission(actor, Permission.ADS_BYPASS), false);
});

test("staff accounts can independently receive VIP benefits", () => {
    const actor = createActor("MOD", {
        isVip: true,
    });

    assert.equal(hasAllPermissions(actor, [
        Permission.USER_MODERATE,
        Permission.ADS_BYPASS,
        Permission.DOWNLOAD_SPEED_BYPASS,
    ]), true);
});

test("banned accounts have no permissions", () => {
    const actor = createActor("SUPER_ADMIN", {
        isVip: true,
        banned: true,
    });

    assert.equal(getPermissions(actor).size, 0);
    assert.equal(canModerateUser(actor, "USER"), false);
});

test("only SuperAdmins can change the commission", () => {
    const roles: StaffRole[] = [
        "USER",
        "MOD",
        "ADMIN",
        "SUPER_ADMIN",
    ];

    for (const role of roles) {
        assert.equal(
            hasPermission(
                createActor(role),
                Permission.MARKETPLACE_MANAGE_COMMISSION
            ),
            role === "SUPER_ADMIN"
        );
    }
});

test("guests cannot manage projects", () => {
    assert.equal(
        canManageProject(null, "owner-1"),
        false
    );
});

test("users can manage their own projects", () => {
    const actor = {
        ...createActor(),
        id: "owner-1",
    };

    assert.equal(
        canManageProject(actor, "owner-1"),
        true
    );
});

test("users cannot manage another user's project", () => {
    const actor = {
        ...createActor(),
        id: "owner-1",
    };

    assert.equal(
        canManageProject(actor, "owner-2"),
        false
    );
});

test("VIP does not bypass project ownership", () => {
    const actor = {
        ...createActor("USER", {
            isVip: true,
        }),
        id: "owner-1",
    };

    assert.equal(
        canManageProject(actor, "owner-2"),
        false
    );
});

test("moderators cannot manage arbitrary projects", () => {
    const actor = {
        ...createActor("MOD"),
        id: "owner-1",
    };

    assert.equal(
        canManageProject(actor, "owner-2"),
        false
    );
});

test("administrators can manage arbitrary projects", () => {
    for (const role of ["ADMIN", "SUPER_ADMIN"] as const) {
        const actor = {
            ...createActor(role),
            id: "owner-1",
        };

        assert.equal(
            canManageProject(actor, "owner-2"),
            true
        );
    }
});

test("banned accounts cannot manage their own projects", () => {
    const actor = {
        ...createActor("SUPER_ADMIN", {
            banned: true,
            isVip: true,
        }),
        id: "owner-1",
    };

    assert.equal(
        canManageProject(actor, "owner-1"),
        false
    );
});