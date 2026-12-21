export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export interface RegistrationInput {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export function normalizeUsername(username: string): string {
    return username.trim().toLowerCase();
}

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
    return (username.length >= USERNAME_MIN_LENGTH && username.length <= USERNAME_MAX_LENGTH && /^[a-zA-Z0-9_]+$/.test(username));
}

export function isValidEmail(email: string): boolean {
    return (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export function isValidPassword(password: string): boolean {
    return (password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH);
}

export function validateRegistration(input: RegistrationInput): string[] {
    const errors: string[] = [];

    if (!isValidUsername(input.username.trim())) {
        errors.push("Username must contain 3–30 letters, numbers or underscores.");
    }

    if (!isValidEmail(normalizeEmail(input.email))) {
        errors.push("Enter a valid email address.");
    }

    if (!isValidPassword(input.password)) {
        errors.push("Password must contain 12–128 characters.");
    }

    if (input.password !== input.confirmPassword) {
        errors.push("Passwords do not match.");
    }

    return errors;
}

export interface SignInInput {
    identifier: string;
    password: string;
}

export function getIdentifierType(identifier: string): "email" | "username" {
    return identifier.includes("@") ? "email" : "username";
}

export function validateSignIn(input: SignInInput): string[] {
    const errors: string[] = [];

    const identifier = input.identifier.trim();

    if (!identifier) {
        errors.push("Enter your email address or username.");
    } else if (getIdentifierType(identifier) === "email") {
        if (!isValidEmail(normalizeEmail(identifier))) {
            errors.push("Enter a valid email address.");
        }
    } else if (!isValidUsername(identifier)) {
        errors.push("Enter a valid username.");
    }

    if (!input.password) {
        errors.push("Enter your password.");
    } else if (input.password.length > PASSWORD_MAX_LENGTH) {
        errors.push("Password is too long.");
    }

    return errors;
}