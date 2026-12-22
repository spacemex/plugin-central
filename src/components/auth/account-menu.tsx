"use client";

import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";

import {
    UserRound,
    ChevronDown,
    LogIn,
    LogOut,
    LoaderCircle,
    ShieldCheck
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {authClient} from "@/lib/auth/client";

interface AccountMenuProps {
    active?: boolean;
    onNavigate?: () => void;
}

export function AccountMenu({
                                active = false,
                                onNavigate,
                            }: AccountMenuProps) {
    const router = useRouter();
    const {
        data: session,
        isPending,
        error: sessionError,
    } = authClient.useSession();

    const [signingOut, setSigningOut] = useState(false);
    const [error, setError] = useState("");

    async function handleSignOut() {
        if (signingOut) {
            return;
        }

        setSigningOut(true);
        setError("");

        try {
            const result = await authClient.signOut();

            if (result.error) {
                setError("Unable to sign out. Try again.");
                return;
            }

            onNavigate?.();

            router.replace("/");
            router.refresh();
        } catch {
            setError("Unable to sign out. Try again.");
        } finally {
            setSigningOut(false);
        }
    }

    if (isPending && !session) {
        return (
            <div
                role="status"
                className="flex h-11 items-center
                           gap-2 rounded-xl bg-surface
                           px-4 text-sm text-muted"
            >
                <LoaderCircle
                    size={17}
                    className="animate-spin"
                    aria-hidden="true"
                />
                Loading account...
            </div>
        );
    }

    if (sessionError && !session) {
        return (
            <span className="text-sm text-muted">
                Account unavailable
            </span>
        );
    }

    if (!session) {
        return (
            <Link
                href="/sign-in"
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className="inline-flex h-11 shrink-0
                           items-center justify-center gap-2
                           rounded-xl bg-primary px-4
                           text-sm font-medium
                           text-primary-foreground
                           hover:opacity-90"
            >
                <LogIn size={17} aria-hidden="true"/>
                Sign in
            </Link>
        );
    }

    const displayName =
        session.user.displayUsername ??
        session.user.username ??
        session.user.name;

    return (
        <details
            className="relative min-w-0"
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    event.stopPropagation();

                    event.currentTarget.open = false;

                    event.currentTarget
                        .querySelector("summary")
                        ?.focus();
                }
            }}
        >
            <summary
                aria-label="Account menu"
                className="flex h-11 cursor-pointer
                           list-none items-center gap-2
                           rounded-xl bg-surface px-3
                           text-sm font-medium
                           hover:bg-surface-hover
                           [&::-webkit-details-marker]:hidden"
            >
                <span className="flex size-7 shrink-0
                                 items-center justify-center
                                 rounded-full bg-primary/15
                                 text-primary">
                    <UserRound
                        size={17}
                        aria-hidden="true"
                    />
                </span>

                <span className="max-w-32 truncate">
                    {displayName}
                </span>

                <ChevronDown
                    size={16}
                    className="shrink-0"
                    aria-hidden="true"
                />
            </summary>

            <div className="absolute right-0 top-full
                            z-50 mt-2 w-56 max-w-[calc(100vw-2rem)]
                            rounded-xl border border-border
                            bg-mantle p-3 shadow-lg">

                <div className="border-b border-border/50
                                px-2 pb-3">
                    <p className="text-xs text-muted">
                        Signed in as
                    </p>

                    <p className="mt-1 truncate
                                  text-sm font-semibold">
                        {displayName}
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="mt-3 text-xs text-danger"
                    >
                        {error}
                    </p>
                )}

                <Link
                    href="/account/security"
                    onClick={onNavigate}
                    className="mt-3 flex min-h-11 items-center gap-2
               rounded-xl px-3 text-sm font-medium
               hover:bg-surface"
                >
                    <ShieldCheck
                        size={17}
                        aria-hidden="true"
                    />

                    Account security
                </Link>

                <Button
                    variant="danger"
                    className="mt-3 w-full justify-start"
                    onClick={handleSignOut}
                    disabled={signingOut}
                >
                    {signingOut ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                            aria-hidden="true"
                        />
                    ) : (
                        <LogOut
                            size={17}
                            aria-hidden="true"
                        />
                    )}

                    {signingOut ? "Signing out..." : "Sign out"}
                </Button>
            </div>
        </details>
    );
}
