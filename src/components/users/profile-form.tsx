"use client";

import {useState, type FormEvent} from "react";
import {useRouter} from "next/navigation";

import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {UserAvatar} from "./user-avatar";

import {authClient} from "@/lib/auth/client";

import {
    validateProfile,
    AVATAR_URL_MAX_LENGTH,
} from "@/lib/users/validation";

interface ProfileFormProps {
    username: string;
    displayUsername: string;
    image: string | null;
}

export function ProfileForm({
                                username,
                                displayUsername,
                                image,
                            }: ProfileFormProps) {
    const router = useRouter();

    const [displayName, setDisplayName] =
        useState(displayUsername);

    const [imageUrl, setImageUrl] =
        useState(image ?? "");

    const [savedImage, setSavedImage] =
        useState(image);

    const [pending, setPending] = useState(false);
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

        const nextDisplayName = displayName.trim();
        const nextImage = imageUrl.trim();

        const errors = validateProfile(
            username,
            nextDisplayName,
            nextImage
        );

        if (errors.length > 0) {
            setError(errors.join(" "));
            return;
        }

        setPending(true);

        try {
            const result = await authClient.updateUser({
                name: nextDisplayName,
                displayUsername: nextDisplayName,
                image: nextImage,
            });

            if (result.error) {
                setError(
                    result.error.status === 429
                        ? "Too many updates. Try again shortly."
                        : "Unable to update your profile."
                );

                return;
            }

            setSavedImage(nextImage || null);
            setSuccess(true);

            router.refresh();
        } catch {
            setError("Unable to connect to the server.");
        } finally {
            setPending(false);
        }
    }

    return (
        <form
            aria-label="Edit profile"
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
                    Profile updated successfully.
                </p>
            )}

            <fieldset
                disabled={pending}
                className="space-y-5"
            >
                <div className="flex items-center gap-4">
                    <UserAvatar
                        image={savedImage}
                        size={72}
                    />

                    <div className="min-w-0 flex-1">
                        <label
                            htmlFor="profile-image"
                            className="mb-2 block text-sm font-medium"
                        >
                            Profile picture URL
                        </label>

                        <Input
                            id="profile-image"
                            type="url"
                            value={imageUrl}
                            onChange={(event) =>
                                setImageUrl(event.target.value)
                            }
                            maxLength={AVATAR_URL_MAX_LENGTH}
                            placeholder="https://placehold.co/128x128"
                        />
                    </div>
                </div>

                <p className="text-xs text-muted">
                    Supported hosts: placehold.co and
                    avatars.githubusercontent.com.
                    Leave empty to remove your picture.
                </p>

                <div>
                    <label
                        htmlFor="profile-username"
                        className="mb-2 block text-sm font-medium"
                    >
                        Username
                    </label>

                    <Input
                        id="profile-username"
                        value={username}
                        readOnly
                        className="bg-surface"
                    />
                </div>

                <div>
                    <label
                        htmlFor="display-username"
                        className="mb-2 block text-sm font-medium"
                    >
                        Display username
                    </label>

                    <Input
                        id="display-username"
                        value={displayName}
                        onChange={(event) =>
                            setDisplayName(event.target.value)
                        }
                        maxLength={30}
                        required
                    />

                    <p className="mt-2 text-xs text-muted">
                        You may change capitalization without
                        changing your permanent username.
                    </p>
                </div>

                <Button
                    type="submit"
                    disabled={pending}
                >
                    {pending ? "Saving..." : "Save profile"}
                </Button>
            </fieldset>
        </form>
    );
}
