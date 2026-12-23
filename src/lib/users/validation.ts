import {isValidUsername, normalizeUsername} from '../auth/validation';

export const AVATAR_URL_MAX_LENGTH = 2048;
export const AVATAR_HOSTS = ["placehold.co", "avatars.githubusercontent.com"] as const;

export function isValidDisplayUsername(displayUsername: string, username: string): boolean {
    return (isValidUsername(displayUsername) && normalizeUsername(displayUsername) === username);
}

export function isValidAvatarUrl(value: string): boolean {
    if (value === "") {
        return true;
    }

    if (value.length > AVATAR_URL_MAX_LENGTH) {
        return false;
    }

    try {
        const url = new URL(value);

        return (url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash &&
            AVATAR_HOSTS.some((host) => host === url.hostname));
    } catch {
        return false;
    }
}

export function validateProfile(username: string, displayUsername: string, image: string): string[] {
    const errors: string[] = [];

    if (!isValidDisplayUsername(displayUsername, username)) {
        errors.push("You may change your username capitalization, but not the username itself.");
    }

    if (!isValidAvatarUrl(image)) {
        errors.push("Enter an HTTPS image URL from a supported image host.");
    }

    return errors;
}