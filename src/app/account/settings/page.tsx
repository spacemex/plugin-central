import type {Metadata} from "next";
import {Suspense} from "react";
import Link from "next/link";

import {Settings, ShieldCheck, UserRound} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";
import {ProfileForm} from "@/components/users/profile-form";
import {ChangePasswordForm} from "@/components/auth/change-password-form";

import {
    Permission,
    hasPermission,
} from "@/lib/auth/permissions";

import {requireAccount} from "@/lib/auth/session";

export const metadata: Metadata = {
    title: "Account Settings",
    robots: {
        index: false,
        follow: false,
    },
};

export default function AccountSettingsPage() {
    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-6">
            <Suspense fallback={
                           <Island>
                              <p role="status" className="text-muted">
                                  Loading account settings...
                              </p>
                          </Island>
                      }>
                <SettingsContent/>
            </Suspense>
        </main>
    );
}

async function SettingsContent() {
    const {user} = await requireAccount();

    return (
        <>
            <Island padding="lg" className="space-y-4">
                <h1 className="flex items-center gap-3 text-3xl font-bold">
                    <Settings
                        className="text-primary"
                        aria-hidden="true"
                    />
                    Account settings
                </h1>

                <p className="text-sm text-muted">
                    Manage your profile and account information.
                </p>

                <div className="flex flex-wrap gap-3">
                    {user.username && (
                        <Link
                            href={`/users/${user.username}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm font-medium hover:bg-surface-hover"
                        >
                            <UserRound size={17} aria-hidden="true"/>
                            View public profile
                        </Link>
                    )}

                    <Link
                        href="/account/security"
                        className="inline-flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm font-medium hover:bg-surface-hover"
                    >
                        <ShieldCheck size={17} aria-hidden="true"/>
                        Account security
                    </Link>

                    {hasPermission(user, Permission.USER_MODERATE) && (
                        <Link
                            href="/staff"
                            className="inline-flex items-center gap-2 rounded-xl
                   bg-surface px-4 py-3 text-sm font-medium
                   hover:bg-surface-hover"
                        >
                            <ShieldCheck size={17} aria-hidden="true"/>
                            Staff workspace
                        </Link>
                    )}
                </div>
            </Island>

            <Island className="space-y-5">
                <h2 className="text-xl font-semibold">
                    Edit profile
                </h2>

                {user.username ? (
                    <ProfileForm
                        key={user.id}
                        username={user.username}
                        displayUsername={
                            user.displayUsername ??
                            user.username
                        }
                        image={user.image}
                    />
                ) : (
                    <p className="text-sm text-muted">
                        Profile editing is unavailable for
                        accounts without a username.
                    </p>
                )}
            </Island>

            <Island className="space-y-4">
                <h2 className="text-xl font-semibold">
                    Account information
                </h2>

                <div className="space-y-2">
                    <p className="text-sm text-muted">
                        Email address
                    </p>

                    <p className="wrap-anywhere font-medium">
                        {user.email}
                    </p>

                    {user.emailVerified && (
                        <Badge variant="success">
                            Verified email
                        </Badge>
                    )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border/50 pt-4">
                    <Badge>
                        {user.role.replaceAll("_", " ")}
                    </Badge>

                    {user.isVip && (
                        <Badge variant="primary">
                            VIP
                        </Badge>
                    )}
                </div>
            </Island>

            <Island className="space-y-5">
                <h2 className="text-xl font-semibold">
                    Change password
                </h2>

                <ChangePasswordForm/>
            </Island>
        </>
    );
}
