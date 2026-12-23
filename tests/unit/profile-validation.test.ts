import {test} from "node:test";
import assert from "node:assert/strict";

import {
    isValidDisplayUsername,
    isValidAvatarUrl,
    validateProfile,
} from "../../src/lib/users/validation";

test("display username allows capitalization changes", () => {
    assert.equal(
        isValidDisplayUsername("ExamplePlayer", "exampleplayer"),
        true
    );

    assert.equal(
        isValidDisplayUsername("EXAMPLEPLAYER", "exampleplayer"),
        true
    );
});

test("display username cannot change the permanent identity", () => {
    assert.equal(
        isValidDisplayUsername("AnotherPlayer", "exampleplayer"),
        false
    );
});

test("invalid display usernames are rejected", () => {
    assert.equal(
        isValidDisplayUsername("Example Player", "exampleplayer"),
        false
    );
});

test("supported HTTPS image URLs are accepted", () => {
    assert.equal(
        isValidAvatarUrl("https://placehold.co/128x128.png"),
        true
    );

    assert.equal(
        isValidAvatarUrl("https://avatars.githubusercontent.com/u/1"),
        true
    );
});

test("empty avatar URLs are allowed", () => {
    assert.equal(isValidAvatarUrl(""), true);
});

test("unsafe and unsupported avatar URLs are rejected", () => {
    for (const url of [
        "http://placehold.co/128x128.png",
        "https://localhost/image.png",
        "https://127.0.0.1/image.png",
        "https://placehold.co.example.com/image.png",
        "https://user:password@placehold.co/image.png",
        "https://placehold.co:8443/image.png",
        "javascript:alert(1)",
        "data:image/png;base64,example",
        "file:///example.png",
        "not-a-url",
        `https://placehold.co/${"a".repeat(2048)}`,
    ]) {
        assert.equal(isValidAvatarUrl(url), false);
    }
});

test("valid profile updates are accepted", () => {
    assert.deepEqual(
        validateProfile(
            "exampleplayer",
            "ExamplePlayer",
            ""
        ),
        []
    );
});

test("profile validation reports multiple errors", () => {
    assert.equal(
        validateProfile(
            "exampleplayer",
            "AnotherPlayer",
            "http://localhost/image.png"
        ).length,
        2
    );
});