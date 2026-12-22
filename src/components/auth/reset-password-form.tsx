"use client";

import {useState, type FormEvent} from "react";
import {
    useRouter,
    useSearchParams,
} from "next/navigation";

import Link from "next/link";

import {
    Eye,
    EyeOff,
    LoaderCircle,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {authClient} from "@/lib/auth/client";

import {
    isValidPassword,
    PASSWORD_MAX_LENGTH,
} from "@/lib/auth/validation";

export function ResetPasswordForm() {
    const router = useRouter();
    const params = useSearchParams();

    const token = params.get("token");

    const [pending, setPending] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!token || pending) {
            return;
        }

        setError("");

        const form = new FormData(event.currentTarget);

        const password = String(
            form.get("password") ?? ""
        );

        const confirmation = String(
            form.get("confirmPassword") ?? ""
        );

        if (!isValidPassword(password)) {
            setError(
                "Password must contain 12–128 characters."
            );
            return;
        }

        if (password !== confirmation) {
            setError("Passwords do not match.");
            return;
        }

        setPending(true);

        try {
            const result = await authClient.resetPassword({
                newPassword: password,
                token,
            });

            if (result.error) {
                setError(
                    result.error.status === 429
                        ? "Too many attempts. Try again shortly."
                        : "Unable to reset your password. Your link may be invalid or expired."
                );

                return;
            }

            router.replace("/sign-in?reset=1");
            router.refresh();

        } catch {
            setError(
                "Unable to connect to the server. Try again."
            );
        } finally {
            setPending(false);
        }
    }

    if (!token || params.has("error")) {
        return (
            <div className="space-y-4">
                <p
                    role="alert"
                    className="rounded-xl bg-danger/10
                               p-3 text-sm text-danger"
                >
                    Your password reset link is missing,
                    invalid or expired.
                </p>

                <Link
                    href="/forgot-password"
                    className="inline-block text-sm
                               font-medium text-primary
                               hover:underline"
                >
                    Request another reset link
                </Link>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Reset password"
            noValidate
            className="space-y-5"
        >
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
                        htmlFor="new-password"
                        className="mb-2 block
                                   text-sm font-medium"
                    >
                        New password
                    </label>

                    <div className="relative">
                        <Input
                            id="new-password"
                            name="password"
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            autoComplete="new-password"
                            maxLength={PASSWORD_MAX_LENGTH}
                            className="pr-12 custom-password-toggle"
                            aria-describedby="reset-password-help"
                            required
                        />

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0"
                            aria-label={
                                showPassword
                                    ? "Hide passwords"
                                    : "Show passwords"
                            }
                            onClick={() =>
                                setShowPassword(
                                    (value) => !value
                                )
                            }
                        >
                            {showPassword
                                ? <EyeOff size={18} aria-hidden="true"/>
                                : <Eye size={18} aria-hidden="true"/>}
                        </Button>
                    </div>

                    <p
                        id="reset-password-help"
                        className="mt-2 text-xs text-muted"
                    >
                        Use at least 12 characters.
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="confirm-new-password"
                        className="mb-2 block
                                   text-sm font-medium"
                    >
                        Confirm password
                    </label>

                    <Input
                        id="confirm-new-password"
                        name="confirmPassword"
                        type={
                            showPassword
                                ? "text"
                                : "password"
                        }
                        autoComplete="new-password"
                        maxLength={PASSWORD_MAX_LENGTH}
                        className="custom-password-toggle"
                        required
                    />
                </div>

                <p className="rounded-xl bg-surface
                              p-3 text-sm text-muted">
                    Resetting your password will sign
                    you out of all active devices.
                </p>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={pending}
                >
                    {pending && (
                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                            aria-hidden="true"
                        />
                    )}

                    {pending
                        ? "Resetting password..."
                        : "Reset password"}
                </Button>
            </fieldset>

            <Link
                href="/forgot-password"
                className="inline-block text-sm
                           font-medium text-primary
                           hover:underline"
            >
                Request another reset link
            </Link>
        </form>
    );
}
