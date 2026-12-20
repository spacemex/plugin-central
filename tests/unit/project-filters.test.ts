import {test} from "node:test";
import assert from "node:assert/strict";

import {
    parseProjectFilters,
    buildCatalogUrl,
    escapeSearchPattern,
} from "../../src/lib/projects/filters";

test("missing filters use safe defaults", () => {
    assert.deepEqual(
        parseProjectFilters({}),
        {
            query: "",
            type: "all",
            sort: "downloads",
            page: 1,
        }
    );
});

test("valid filters are parsed correctly", () => {
    assert.deepEqual(
        parseProjectFilters({
            q: "  Paper  ",
            type: "plugin",
            sort: "likes",
            page: "3",
        }),
        {
            query: "Paper",
            type: "plugin",
            sort: "likes",
            page: 3,
        }
    );
});

test("invalid filter values fall back to defaults", () => {
    assert.deepEqual(
        parseProjectFilters({
            type: "unknown",
            sort: "unknown",
            page: "-5",
        }),
        {
            query: "",
            type: "all",
            sort: "downloads",
            page: 1,
        }
    );
});

test("invalid page numbers are rejected", () => {
    for (const page of [
        "0",
        "-1",
        "1.5",
        "NaN",
        "Infinity",
        "999999999999999999999",
    ]) {
        assert.equal(
            parseProjectFilters({page}).page,
            1
        );
    }
});

test("category routes enforce their project type", () => {
    assert.equal(
        parseProjectFilters(
            {type: "mod"},
            "plugin"
        ).type,
        "plugin"
    );
});

test("repeated parameters use the first value", () => {
    assert.equal(
        parseProjectFilters({
            q: ["Paper", "Fabric"],
        }).query,
        "Paper"
    );
});

test("search queries are limited to 100 characters", () => {
    assert.equal(
        parseProjectFilters({
            q: "x".repeat(500),
        }).query.length,
        100
    );
});

test("pagination URLs preserve filters", () => {
    const filters = parseProjectFilters({
        q: "Paper",
        type: "plugin",
        sort: "likes",
    });

    assert.equal(
        buildCatalogUrl("/discover", filters, 2),
        "/discover?q=Paper&type=plugin&sort=likes&page=2"
    );
});

test("default filters are omitted from URLs", () => {
    assert.equal(
        buildCatalogUrl(
            "/discover",
            parseProjectFilters({})
        ),
        "/discover"
    );
});

test("SQL pattern matching characters are escaped", () => {
    assert.equal(
        escapeSearchPattern("100%_test\\file"),
        "100\\%\\_test\\\\file"
    );
});
