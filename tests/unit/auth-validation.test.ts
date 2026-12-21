import {test} from "node:test";
import assert from "node:assert/strict";

import {
    isValidUsername,
    isValidEmail,
    isValidPassword,
    normalizeUsername,
    normalizeEmail,
    validateRegistration,
    validateSignIn,
    getIdentifierType
} from "@/lib/auth/validation.ts";

test("normalizes usernames and emails", () => {
    assert.equal(
        normalizeUsername("  TestPlayer  "),
        "testplayer"
    );

    assert.equal(
        normalizeEmail(" Player@Example.com "),
        "player@example.com"
    );
});

test("accepts valid usernames", () => {
    for (const username of ["abc", "TestPlayer", "Player_123"]) {
        assert.equal(isValidUsername(username), true);
    }
});

test("rejects invalid usernames", () => {
    for (const username of [
        "",
        "ab",
        "player name",
        "player-name",
        "player!",
        "a".repeat(31),
    ]) {
        assert.equal(isValidUsername(username), false);
    }
});

test("validates email format", () => {
    assert.equal(isValidEmail("player@example.com"), true);
    assert.equal(isValidEmail("invalid-email"), false);
    assert.equal(isValidEmail("player@"), false);
});

test("enforces password length boundaries", () => {
    assert.equal(isValidPassword("a".repeat(11)), false);
    assert.equal(isValidPassword("a".repeat(12)), true);
    assert.equal(isValidPassword("a".repeat(128)), true);
    assert.equal(isValidPassword("a".repeat(129)), false);
});

const validInput = {
    username: "TestPlayer",
    email: "player@example.com",
    password: "ExamplePassword123",
    confirmPassword: "ExamplePassword123",
};

test("accepts valid registration data", () => {
    assert.deepEqual(validateRegistration(validInput), []);
});

test("rejects mismatched passwords", () => {
    assert.ok(
        validateRegistration({
            ...validInput,
            confirmPassword: "DifferentPassword123",
        }).includes("Passwords do not match.")
    );
});

test("reports multiple validation errors", () => {
    const errors = validateRegistration({
        username: "!",
        email: "invalid",
        password: "short",
        confirmPassword: "different",
    });

    assert.equal(errors.length, 4);
});

test("detects email authentication", () => {
    assert.equal(
        getIdentifierType("player@example.com"),
        "email"
    );
});

test("detects username authentication", () => {
    assert.equal(
        getIdentifierType("ExamplePlayer"),
        "username"
    );
});

test("accepts valid sign-in identifiers", () => {
    for (const identifier of [
        "ExamplePlayer",
        "player@example.com",
        "  ExamplePlayer  ",
    ]) {
        assert.deepEqual(
            validateSignIn({
                identifier,
                password: "DevelopmentPassword123",
            }),
            []
        );
    }
});

test("rejects missing sign-in credentials", () => {
    assert.equal(
        validateSignIn({
            identifier: "",
            password: "",
        }).length,
        2
    );
});

test("rejects malformed sign-in identifiers", () => {
    for (const identifier of [
        "invalid@",
        "player name",
        "!",
    ]) {
        assert.ok(
            validateSignIn({
                identifier,
                password: "DevelopmentPassword123",
            }).length > 0
        );
    }
});