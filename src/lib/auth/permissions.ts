import type {StaffRole} from "@/generated/prisma/enums";

export const Permission = {
    PROJECT_BROWSE: "project:browse",
    PROJECT_DOWNLOAD_FREE: "project:download:free",
    PROJECT_CREATE: "project:create",
    PROJECT_MANAGE_OWN: "project:manage:own",
    PROJECT_MANAGE_ANY: "project:manage:any",
    PROJECT_COMMENT: "project:comment",
    PROJECT_LIKE: "project:like",
    PROJECT_FAVORITE: "project:favorite",
    PLUGIN_PURCHASE: "plugin:purchase",
    PLUGIN_INSPECT_PAID: "plugin:inspect:paid",
    PAT_MANAGE_OWN: "pat:manage:own",
    ADS_BYPASS: "ads:bypass",
    DOWNLOAD_SPEED_BYPASS: "download:speed:bypass",
    USER_MODERATE: "user:moderate",
    USER_MANAGE_ROLES: "user:manage:roles",
    USER_MANAGE_VIP: "user:manage:vip",
    MARKETPLACE_MANAGE_COMMISSION: "marketplace:manage:commission",
} as const;

export type Permission = (typeof Permission)[keyof typeof Permission];

export interface PermissionActor {
    role: StaffRole;
    isVip: boolean;
    banned: boolean;
}

const guestPermissions: readonly Permission[] = [
    Permission.PROJECT_BROWSE,
    Permission.PROJECT_DOWNLOAD_FREE,
];

const userPermissions: readonly Permission[] = [
    ...guestPermissions,
    Permission.PROJECT_CREATE,
    Permission.PROJECT_MANAGE_OWN,
    Permission.PROJECT_COMMENT,
    Permission.PROJECT_LIKE,
    Permission.PROJECT_FAVORITE,
    Permission.PLUGIN_PURCHASE,
    Permission.PAT_MANAGE_OWN,
];

const moderatorPermissions: readonly Permission[] = [
    ...userPermissions,
    Permission.USER_MODERATE,
];

const adminPermissions: readonly Permission[] = [
    ...moderatorPermissions,
    Permission.PROJECT_MANAGE_ANY,
];

const superAdminPermissions: readonly Permission[] = [
    ...adminPermissions,
    Permission.USER_MANAGE_ROLES,
    Permission.USER_MANAGE_VIP,
    Permission.PLUGIN_INSPECT_PAID,
    Permission.MARKETPLACE_MANAGE_COMMISSION,
];

const rolePermissions: Record<StaffRole, readonly Permission[]> = {
    USER: userPermissions,
    MOD: moderatorPermissions,
    ADMIN: adminPermissions,
    SUPER_ADMIN: superAdminPermissions,
};

const vipPermissions: readonly Permission[] = [
    Permission.ADS_BYPASS,
    Permission.DOWNLOAD_SPEED_BYPASS,
];

const roleRanks: Record<StaffRole, number> = {
    USER: 0,
    MOD: 1,
    ADMIN: 2,
    SUPER_ADMIN: 3,
};

export function getPermissions(actor: PermissionActor | null): ReadonlySet<Permission> {
    if (!actor) {
        return new Set(guestPermissions);
    }

    if (actor.banned) {
        return new Set();
    }

    return new Set([
        ...(rolePermissions[actor.role] ?? []),
        ...(actor.isVip ? vipPermissions : []),
    ]);
}

export function hasPermission(actor: PermissionActor | null, permission: Permission): boolean {
    return getPermissions(actor).has(permission);
}

export function hasAllPermissions(actor: PermissionActor | null, permissions: readonly Permission[]): boolean {
    const granted = getPermissions(actor);
    return permissions.every((permission) => granted.has(permission));
}

export function canModerateUser(actor: PermissionActor, targetRole: StaffRole): boolean {
    return (hasPermission(actor, Permission.USER_MODERATE) && roleRanks[actor.role] > roleRanks[targetRole]);
}

export interface IdentifiedPermissionActor extends PermissionActor {
    id: string;
}

export function canManageProject(actor: IdentifiedPermissionActor | null, ownerId: string): boolean {
    if (!actor || actor.banned) {
        return false;
    }

    if (hasPermission(actor, Permission.PROJECT_MANAGE_ANY)) {
        return true;
    }

    return (actor.id === ownerId && hasPermission(actor, Permission.PROJECT_MANAGE_OWN));
}