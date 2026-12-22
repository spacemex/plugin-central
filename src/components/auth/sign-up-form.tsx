"use client";

import {useState, type FormEvent} from "react";
import Link from "next/link";

import {
    Eye,
    EyeOff,
    LoaderCircle,
    CheckCircle2,
} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {authClient} from "@/lib/auth/client";

import {
    validateRegistration,
    normalizeEmail,
    USERNAME_MAX_LENGTH,
    PASSWORD_MAX_LENGTH,
} from "@/lib/auth/validation";

const labelClass = "mb-2 block text-sm font-medium";

export function SignUpForm() {
    const [pending, setPending] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setErrors([]);

        const form = new FormData(event.currentTarget);

        const username = String(form.get("username") ?? "").trim();
        const email = normalizeEmail(String(form.get("email") ?? ""));
        const password = String(form.get("password") ?? "");
        const confirmPassword = String(form.get("confirmPassword") ?? "");
        const validationErrors = validateRegistration({
            username,
            email,
            password,
            confirmPassword,
        });

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        setPending(true);

        try {
            const {error} = await authClient.signUp.email({
                name: username,
                username,
                email,
                password,
            });

            if (error) {
                setErrors([error.status === 429 ? "Too many attempts. Try again shortly." : "Unable to register. Check your details or try another username.",]);
                return;
            }

            setSubmitted(true);
        } catch {
            setErrors(["Unable to connect to the authentication server. Try again."]);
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

                <h2 className="text-2xl font-semibold">
                    Registration submitted
                </h2>

                <p className="text-sm text-muted">
                    If a new account was created,
                    a verification email will be sent
                    to the address you provided.
                </p>

                <p className="text-sm text-muted">
                    Open the verification link before
                    signing in to your account.
                </p>

                <Link
                    href="/verify-email"
                    className="block text-sm font-medium
               text-primary hover:underline"
                >
                    Resend verification email
                </Link>

                <Link
                    href="/sign-in"
                    className="inline-flex rounded-lg px-4 py-2 font-medium text-primary hover:underline"
                >
                    Continue to sign in
                </Link>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            aria-label="Registration"
            className="flex flex-col gap-5"
        >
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
                        htmlFor="username"
                        className={labelClass}
                    >
                        Username
                    </label>

                    <Input
                        id="username"
                        name="username"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={USERNAME_MAX_LENGTH}
                        placeholder="Choose a username"
                        aria-describedby="username-help"
                        required
                    />

                    <p
                        id="username-help"
                        className="mt-2 text-xs text-muted"
                    >
                        3–30 letters, numbers or underscores.
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="email"
                        className={labelClass}
                    >
                        Email address
                    </label>

                    <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        placeholder="you@example.com"
                        required
                    />
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className={labelClass}
                    >
                        Password
                    </label>

                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            maxLength={PASSWORD_MAX_LENGTH}
                            placeholder="Create a password"
                            aria-describedby="password-help"
                            className="pr-12 custom-password-toggle"
                            required
                        />

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setShowPassword((value) => !value)
                            }
                            aria-label={
                                showPassword ? "Hide passwords" : "Show passwords"
                            }
                            className="absolute right-0 top-0"
                        >
                            {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                        </Button>
                    </div>

                    <p
                        id="password-help"
                        className="mt-2 text-xs text-muted"
                    >
                        Use at least 12 characters.
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="confirm-password"
                        className={labelClass}
                    >
                        Confirm password
                    </label>

                    <Input
                        id="confirm-password"
                        name="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        maxLength={PASSWORD_MAX_LENGTH}
                        placeholder="Repeat your password"
                        className="custom-password-toggle"
                        required
                    />
                </div>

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

                    {pending ? "Creating account..." : "Create account"}
                </Button>
            </fieldset>

            <p className="border-t border-border/50 pt-5 text-center text-sm text-muted">
                Already have an account?{" "}

                <Link
                    href="/sign-in"
                    className="font-medium text-primary hover:underline"
                >
                    Sign in
                </Link>
            </p>
        </form>
    );
}
