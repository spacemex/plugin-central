import type {Metadata} from "next";
import {Suspense} from "react";

import {
    ShieldCheck,
    Monitor,
    Smartphone,
} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";

import {
    SessionAction,
} from "@/components/auth/session-action";

import {requireAccount} from "@/lib/auth/session";
import {describeDevice} from "@/lib/auth/devices";
import {getPrisma} from "@/lib/db";

export const metadata: Metadata = {
    title: "Account Security",

    robots: {
        index: false,
        follow: false,
    },
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
});

export default function AccountSecurityPage() {
    return (
        <main className="page-shell flex flex-1 flex-col
                         gap-6 py-4 sm:py-6">

            <Suspense fallback={<SecurityLoading/>}>
                <SecurityContent/>
            </Suspense>
        </main>
    );
}

async function SecurityContent() {
    const account = await requireAccount();

    const sessions = await getPrisma().session.findMany({
        where: {
            userId: account.user.id,

            expiresAt: {
                gt: new Date(),
            },
        },

        select: {
            id: true,
            userAgent: true,
            createdAt: true,
            updatedAt: true,
            expiresAt: true,
        },

        orderBy: {
            createdAt: "desc",
        },
    });

    const sortedSessions = [
        ...sessions.filter(
            (session) => session.id === account.sessionId
        ),

        ...sessions.filter(
            (session) => session.id !== account.sessionId
        ),
    ];

    const otherSessions = sessions.filter(
        (session) => session.id !== account.sessionId
    );

    return (
        <>
            <Island padding="lg">
                <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0
                                    items-center justify-center
                                    rounded-xl bg-primary/15
                                    text-primary">
                        <ShieldCheck
                            size={26}
                            aria-hidden="true"
                        />
                    </div>

                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Account security
                    </h1>
                </div>

                <p className="mt-3 text-sm text-muted">
                    Review and manage the sessions that
                    have access to your account.
                </p>
            </Island>

            <Island className="space-y-5">
                <div className="flex flex-wrap items-center
                                justify-between gap-3">

                    <h2 className="text-xl font-semibold">
                        Active sessions
                    </h2>

                    <Badge variant="info">
                        {sessions.length} active
                    </Badge>
                </div>

                <p className="text-sm text-muted">
                    Device information is estimated from
                    browser data. All times are shown in UTC.
                </p>

                <div className="space-y-3">
                    {sortedSessions.map((session) => {
                        const current =
                            session.id === account.sessionId;

                        const device =
                            describeDevice(session.userAgent);

                        const DeviceIcon =
                            device.mobile ? Smartphone : Monitor;

                        return (
                            <article
                                key={session.id}
                                data-testid="session-row"
                                data-session-id={session.id}
                                className="rounded-xl border
                                           border-border bg-background
                                           p-4"
                            >
                                <div className="flex flex-wrap
                                                items-start gap-3">

                                    <div className="flex size-11
                                                    shrink-0 items-center
                                                    justify-center rounded-xl
                                                    bg-surface text-primary">
                                        <DeviceIcon
                                            size={24}
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold">
                                            {device.browser}
                                        </h3>

                                        <p className="text-sm text-muted">
                                            {device.operatingSystem}
                                        </p>
                                    </div>

                                    {current && (
                                        <Badge variant="success">
                                            This device
                                        </Badge>
                                    )}
                                </div>

                                <dl className="mt-4 grid gap-3
                                               text-sm sm:grid-cols-3">

                                    <div>
                                        <dt className="text-muted">
                                            Signed in
                                        </dt>

                                        <dd>
                                            {dateFormatter.format(
                                                session.createdAt
                                            )}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-muted">
                                            Last refreshed
                                        </dt>

                                        <dd>
                                            {dateFormatter.format(
                                                session.updatedAt
                                            )}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-muted">
                                            Expires
                                        </dt>

                                        <dd>
                                            {dateFormatter.format(
                                                session.expiresAt
                                            )}
                                        </dd>
                                    </div>
                                </dl>

                                {!current && (
                                    <div className="mt-4 sm:max-w-48">
                                        <SessionAction
                                            sessionId={session.id}
                                            operation="revoke"
                                        />
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>

                <div className="space-y-3 border-t
                                border-border/50 pt-5">

                    <h3 className="font-semibold">
                        Other devices
                    </h3>

                    <p className="text-sm text-muted">
                        End every other session while keeping
                        this device signed in.
                    </p>

                    <div className="sm:max-w-xs">
                        <SessionAction
                            operation="revoke-others"
                            disabled={otherSessions.length === 0}
                        />
                    </div>
                </div>
            </Island>
        </>
    );
}

function SecurityLoading() {
    return (
        <Island>
            <p role="status" className="text-sm text-muted">
                Loading account security...
            </p>
        </Island>
    );
}
