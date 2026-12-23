import type {Metadata} from "next";
import {Suspense} from "react";

import {
    ShieldCheck,
    Users,
    Package,
    Settings,
    FileSearch,
} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";

import {
    Permission,
    hasPermission,
} from "@/lib/auth/permissions";

import {requirePermission} from "@/lib/auth/authorization";

export const metadata: Metadata = {
    title: "Staff Workspace",
    robots: {
        index: false,
        follow: false,
    },
};

const capabilities = [
    {
        title: "User moderation",
        description: "Review and moderate eligible user accounts.",
        permission: Permission.USER_MODERATE,
        icon: Users,
    },
    {
        title: "Project administration",
        description: "Manage projects across the platform.",
        permission: Permission.PROJECT_MANAGE_ANY,
        icon: Package,
    },
    {
        title: "Paid file inspection",
        description: "Inspect premium files for moderation and review.",
        permission: Permission.PLUGIN_INSPECT_PAID,
        icon: FileSearch,
    },
    {
        title: "Platform administration",
        description: "Manage staff roles, VIP benefits and platform settings.",
        permission: Permission.USER_MANAGE_ROLES,
        icon: Settings,
    },
];

export default function StaffPage() {
    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-6">
            <Suspense fallback={
                           <Island>
                              <p role="status" className="text-muted">
                                  Checking staff permissions...
                              </p>
                          </Island>
                      }>
                <StaffContent/>
            </Suspense>
        </main>
    );
}

async function StaffContent() {
    const {user} = await requirePermission(
        Permission.USER_MODERATE
    );

    const availableCapabilities = capabilities.filter(
        ({permission}) => hasPermission(user, permission)
    );

    return (
        <>
            <Island padding="lg" className="space-y-4">
                <div className="flex items-center gap-3">
                    <ShieldCheck
                        size={32}
                        className="text-primary"
                        aria-hidden="true"
                    />

                    <h1 className="text-3xl font-bold">
                        Staff workspace
                    </h1>
                </div>

                <p className="text-muted">
                    Staff administration and moderation tools.
                </p>

                <Badge variant="primary">
                    {user.role.replaceAll("_", " ")}
                </Badge>
            </Island>

            <section
                aria-label="Staff capabilities"
                className="grid gap-4 sm:grid-cols-2"
            >
                {availableCapabilities.map((capability) => (
                    <Island
                        key={capability.permission}
                        variant="outline"
                        className="space-y-3"
                    >
                        <capability.icon
                            size={26}
                            className="text-primary"
                            aria-hidden="true"
                        />

                        <h2 className="text-xl font-semibold">
                            {capability.title}
                        </h2>

                        <p className="text-sm text-muted">
                            {capability.description}
                        </p>

                        <Badge variant="default">
                            Coming soon
                        </Badge>
                    </Island>
                ))}
            </section>
        </>
    );
}
