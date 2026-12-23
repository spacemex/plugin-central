"use client";

import {useState, type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {Eye, EyeOff} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

import {authClient} from "@/lib/auth/client";

import {
    isValidPassword,
    PASSWORD_MAX_LENGTH,
} from "@/lib/auth/validation";

export function ChangePasswordForm() {
    const router = useRouter();

    const [pending, setPending] = useState(false);
    const [showPasswords, setShowPasswords] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (pending) {
            return;
        }

        setError("");
        setSuccess(false);

        const form = event.currentTarget;
        const data = new FormData(form);

        const currentPassword = String(
            data.get("currentPassword") ?? ""
        );

        const newPassword = String(
            data.get("newPassword") ?? ""
        );

        const confirmation = String(
            data.get("confirmPassword") ?? ""
        );

        if (!currentPassword) {
            setError("Enter your current password.");
            return;
        }

        if (!isValidPassword(newPassword)) {
            setError("Password must contain 12–128 characters.");
            return;
        }

        if (currentPassword === newPassword) {
            setError("Choose a different password.");
            return;
        }

        if (newPassword !== confirmation) {
            setError("Passwords do not match.");
            return;
        }

        setPending(true);

        try {
            const result = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: true,
            });

            if (result.error) {
                setError(
                    result.error.status === 429
                        ? "Too many attempts. Try again shortly."
                        : "Unable to change password. Check your current password."
                );

                return;
            }

            form.reset();
            setSuccess(true);

            router.refresh();
        } catch {
            setError("Unable to connect to the server.");
        } finally {
            setPending(false);
        }
    }

    const fields = [
        {
            name: "currentPassword",
            label: "Current password",
            autocomplete: "current-password",
        },
        {
            name: "newPassword",
            label: "New password",
            autocomplete: "new-password",
        },
        {
            name: "confirmPassword",
            label: "Confirm new password",
            autocomplete: "new-password",
        },
    ];

    return (
        <form
            aria-label="Change password"
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            {error && (
                <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
                    {error}
                </p>
            )}

            {success && (
                <p role="status" className="rounded-xl bg-success/10 p-3 text-sm text-success">
                    Password changed successfully.
                    Other sessions have been revoked.
                </p>
            )}

            <fieldset disabled={pending} className="space-y-4">
                {fields.map((field) => (
                    <div key={field.name}>
                        <label
                            htmlFor={`change-${field.name}`}
                            className="mb-2 block text-sm font-medium"
                        >
                            {field.label}
                        </label>

                        <Input
                            id={`change-${field.name}`}
                            name={field.name}
                            type={showPasswords ? "text" : "password"}
                            autoComplete={field.autocomplete}
                            maxLength={PASSWORD_MAX_LENGTH}
                            className="custom-password-toggle"
                            required
                        />
                    </div>
                ))}

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                        setShowPasswords((value) => !value)
                    }
                >
                    {showPasswords
                        ? <EyeOff size={17} aria-hidden="true"/>
                        : <Eye size={17} aria-hidden="true"/>}

                    {showPasswords
                        ? "Hide passwords"
                        : "Show passwords"}
                </Button>

                <p className="text-sm text-muted">
                    Use at least 12 characters.
                    Changing your password signs out
                    all other devices.
                </p>

                <Button type="submit" disabled={pending}>
                    {pending
                        ? "Changing password..."
                        : "Change password"}
                </Button>
            </fieldset>
        </form>
    );
}
