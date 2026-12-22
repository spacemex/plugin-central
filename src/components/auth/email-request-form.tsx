"use client";

import {useState, type FormEvent} from "react";
import {useSearchParams} from "next/navigation";
import Link from "next/link";

import {
    Mail,
    LoaderCircle,
    CheckCircle2,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {authClient} from "@/lib/auth/client";

import {
    isValidEmail,
    normalizeEmail,
} from "@/lib/auth/validation";

interface EmailRequestFormProps {
    mode: "verification" | "password-reset";
}

export function EmailRequestForm({
                                     mode,
                                 }: EmailRequestFormProps) {
    const params = useSearchParams();

    const [pending, setPending] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");

    const verification = mode === "verification";

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setError("");

        const form = new FormData(event.currentTarget);

        const email = normalizeEmail(
            String(form.get("email") ?? "")
        );

        if (!isValidEmail(email)) {
            setError("Enter a valid email address.");
            return;
        }

        setPending(true);

        try {
            const result = verification
                ? await authClient.sendVerificationEmail({
                    email,

                    callbackURL:
                        "/verify-email?complete=1",
                })
                : await authClient.requestPasswordReset({
                    email,

                    redirectTo: "/reset-password",
                });

            if (result.error?.status === 429) {
                setError(
                    "Too many requests. Try again shortly."
                );
                return;
            }

            if (
                result.error &&
                result.error.status >= 500
            ) {
                setError(
                    "Unable to process your request. Try again."
                );
                return;
            }

            setSubmitted(true);

        } catch {
            setError(
                "Unable to connect to the server. Try again."
            );
        } finally {
            setPending(false);
        }
    }

    if (submitted) {
        return (
            <div className="space-y-5 text-center">
                <CheckCircle2
                    size={48}
                    className="mx-auto text-success"
                    aria-hidden="true"
                />

                <h2 className="text-xl font-semibold">
                    Check your inbox
                </h2>

                <p className="text-sm text-muted">
                    {verification
                        ? "If an eligible account exists, a verification email will be sent."
                        : "If an eligible account exists, a password reset email will be sent."}
                </p>

                <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSubmitted(false)}
                >
                    Send another request
                </Button>

                <Link
                    href="/sign-in"
                    className="inline-block text-sm
                               font-medium text-primary
                               hover:underline"
                >
                    Back to sign in
                </Link>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            aria-label={
                verification
                    ? "Email verification"
                    : "Password recovery"
            }
            className="space-y-5"
        >
            {verification && params.has("error") && (
                <p
                    role="alert"
                    className="rounded-xl border border-danger/40
                               bg-danger/10 p-3
                               text-sm text-danger"
                >
                    The verification link is invalid or expired.
                    Request another link below.
                </p>
            )}

            {verification &&
                params.get("complete") === "1" &&
                !params.has("error") && (
                    <p
                        role="status"
                        className="rounded-xl bg-success/10
                                   p-3 text-sm text-success"
                    >
                        Verification link processed.
                        You can try signing in now.
                    </p>
                )}

            {error && (
                <p
                    role="alert"
                    className="rounded-xl border border-danger/40
                               bg-danger/10 p-3 text-sm text-danger"
                >
                    {error}
                </p>
            )}

            <fieldset
                disabled={pending}
                className="space-y-5"
            >
                <div>
                    <label
                        htmlFor="recovery-email"
                        className="mb-2 block
                                   text-sm font-medium"
                    >
                        Email address
                    </label>

                    <Input
                        id="recovery-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        placeholder="you@example.com"
                        required
                    />
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={pending}
                >
                    {pending ? (
                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                            aria-hidden="true"
                        />
                    ) : (
                        <Mail
                            size={18}
                            aria-hidden="true"
                        />
                    )}

                    {pending
                        ? "Sending..."
                        : verification
                            ? "Send verification email"
                            : "Send reset link"}
                </Button>
            </fieldset>

            <div className="border-t border-border/50
                            pt-5 text-center">

                <Link
                    href="/sign-in"
                    className="text-sm font-medium
                               text-primary hover:underline"
                >
                    Back to sign in
                </Link>
            </div>
        </form>
    );
}
