"use client";

import {useActionState} from "react";

import {
    LogOut,
    LoaderCircle,
} from "lucide-react";

import {Button} from "@/components/ui/button";

import {
    manageSessions,
} from "@/app/account/security/actions";

interface SessionActionProps {
    sessionId?: string;
    operation: "revoke" | "revoke-others";
    disabled?: boolean;
}

export function SessionAction({sessionId, operation, disabled = false,}: SessionActionProps) {
    const [state, action, pending] = useActionState(
        manageSessions,
        {error: ""}
    );

    const label = operation === "revoke" ? "Revoke session" : "Sign out of all other devices";

    return (
        <form
            action={action}
            className="space-y-2"
            aria-label={label}
        >
            <input
                type="hidden"
                name="operation"
                value={operation}
            />

            {sessionId && (
                <input
                    type="hidden"
                    name="sessionId"
                    value={sessionId}
                />
            )}

            <Button
                type="submit"
                variant="danger"
                className="w-full whitespace-normal"
                disabled={disabled || pending}
            >
                {pending ? (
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

                {pending ? "Revoking..." : label}
            </Button>

            {state.error && (
                <p
                    role="alert"
                    className="text-sm text-danger"
                >
                    {state.error}
                </p>
            )}
        </form>
    );
}
