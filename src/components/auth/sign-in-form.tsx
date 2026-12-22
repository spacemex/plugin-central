"use client";

import {useState, type FormEvent} from "react";
import Link from "next/link";
import {
    useRouter,
    useSearchParams,
} from "next/navigation";

import {
    Eye,
    EyeOff,
    LoaderCircle,
    LogIn,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

import {authClient} from "@/lib/auth/client";

import {
    validateSignIn,
    getIdentifierType,
    normalizeEmail,
    normalizeUsername,
    PASSWORD_MAX_LENGTH,
} from "@/lib/auth/validation";

export function SignInForm() {
    const router = useRouter();
    const params = useSearchParams();
    const [pending, setPending] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setErrors([]);

        const form = new FormData(event.currentTarget);

        const identifier = String(form.get("identifier") ?? "").trim();
        const password = String(form.get("password") ?? "");
        const rememberMe = form.get("rememberMe") === "on";

        const validationErrors = validateSignIn({
            identifier,
            password,
        });

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        setPending(true);

        try {
            const result = getIdentifierType(identifier) === "email" ? await authClient.signIn.email({
                email: normalizeEmail(identifier),
                password,
                rememberMe,
            }) : await authClient.signIn.username({
                username: normalizeUsername(identifier),
                password,
                rememberMe,
            });

            if (result.error) {
                if (result.error.status === 429) {
                    setErrors(["Too many sign-in attempts. Try again shortly.",]);
                } else if (result.error.status === 403) {
                    setErrors(["This account cannot sign in. Email verification may be required."]);
                } else {
                    setErrors(["Unable to sign in. Check your email or username and password."]);
                }

                return;
            }

            router.replace("/");
            router.refresh();
        } catch {
            setErrors(["Unable to connect to the authentication server. Try again."]);
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-label="Sign in"
            noValidate
            className="flex flex-col gap-5"
        >
            {params.get("reset") === "1" && (
                <p
                    role="status"
                    className="rounded-xl bg-success/10
                   p-3 text-sm text-success"
                >
                    If your password reset was successful,
                    sign in using your new password.
                </p>
            )}

            {errors.length > 0 && (
                <div
                    role="alert"
                    className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger"
                >
                    <ul className="list-disc space-y-1 pl-5">
                        {errors.map((error) => (
                            <li key={error}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}

            <fieldset
                disabled={pending}
                className="flex min-w-0 flex-col gap-5"
            >
                <div>
                    <label
                        htmlFor="identifier"
                        className="mb-2 block text-sm font-medium"
                    >
                        Email or username
                    </label>

                    <Input
                        id="identifier"
                        name="identifier"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={254}
                        placeholder="Enter your email or username"
                        required
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-medium"
                    >
                        Password
                    </label>

                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            maxLength={PASSWORD_MAX_LENGTH}
                            placeholder="Enter your password"
                            className="pr-12 custom-password-toggle"
                            required
                        />

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0"
                            aria-label={
                                showPassword ? "Hide password" : "Show password"
                            }
                            onClick={() =>
                                setShowPassword((value) => !value)
                            }
                        >
                            {showPassword ? <EyeOff size={18} aria-hidden="true"/> :
                                <Eye size={18} aria-hidden="true"/>}
                        </Button>
                    </div>
                </div>

                <label className="flex cursor-pointer
                                  items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        name="rememberMe"
                        className="size-4 accent-primary"
                    />

                    Remember me
                </label>

                <div className="flex flex-wrap justify-between gap-3">
                    <Link
                        href="/forgot-password"
                        className="text-sm font-medium
                   text-primary hover:underline"
                    >
                        Forgot password?
                    </Link>

                    <Link
                        href="/verify-email"
                        className="text-sm font-medium
                   text-primary hover:underline"
                    >
                        Resend verification
                    </Link>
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
                        />) : (
                        <LogIn
                            size={18}
                            aria-hidden="true"
                        />
                    )}

                    {pending ? "Signing in..." : "Sign in"}
                </Button>
            </fieldset>

            <div className="space-y-3 border-t border-border/50 pt-5 text-center">
                <p className="text-sm text-muted">
                    New to Plugin Central?
                </p>

                <Link
                    href="/sign-up"
                    className="flex min-h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium hover:bg-surface"
                >
                    Create an account
                </Link>
            </div>
        </form>
    );
}
