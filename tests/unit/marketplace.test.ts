import {test} from "node:test";
import assert from "node:assert/strict";

import {calculateCommission,} from "@/lib/marketplace/commission.ts";
import {isDownloadPointEligible, type DownloadEligibility,} from "@/lib/downloads/eligibility.ts";

test("calculates the initial 15% commission", () => {
    assert.deepEqual(
        calculateCommission(1999, 1500),
        {
            grossCents: 1999,
            commissionBps: 1500,
            platformFeeCents: 300,
            creatorCents: 1699,
        }
    );
});

test("supports configurable commission rates", () => {
    assert.equal(
        calculateCommission(2000, 1000).platformFeeCents,
        200
    );

    assert.equal(
        calculateCommission(2000, 1250).platformFeeCents,
        250
    );
});

test("supports commission boundary values", () => {
    assert.equal(
        calculateCommission(2000, 0).creatorCents,
        2000
    );

    assert.equal(
        calculateCommission(2000, 10000).creatorCents,
        0
    );
});

test("rejects invalid commission rates", () => {
    for (const rate of [-1, 10001, 15.5, NaN]) {
        assert.throws(
            () => calculateCommission(2000, rate),
            RangeError
        );
    }
});

test("rejects invalid sale amounts", () => {
    for (const price of [-1, 1.5, NaN, 2147483648]) {
        assert.throws(
            () => calculateCommission(price, 1500),
            RangeError
        );
    }
});

test("rounds half-cent commissions up", () => {
    assert.equal(
        calculateCommission(10, 1500).platformFeeCents,
        2
    );
});

const eligibleEvent: DownloadEligibility = {
    downloaderId: "customer",
    creatorId: "creator",

    adsEnabledAtDownload: true,
    adsBypassed: false,

    completed: true,
    advertisingVerified: true,
    abuseCheckPassed: true,
};

test("registered downloads can earn points", () => {
    assert.equal(
        isDownloadPointEligible(eligibleEvent),
        true
    );
});

test("guest downloads can earn points", () => {
    assert.equal(
        isDownloadPointEligible({
            ...eligibleEvent,
            downloaderId: null,
        }),
        true
    );
});

test("creator self-downloads cannot earn points", () => {
    assert.equal(
        isDownloadPointEligible({
            ...eligibleEvent,
            downloaderId: "creator",
        }),
        false
    );
});

test("ineligible guest and user downloads are rejected", () => {
    for (const downloaderId of [null, "customer"]) {
        const event = {
            ...eligibleEvent,
            downloaderId,
        };

        const restrictions = [
            {adsEnabledAtDownload: false},
            {adsBypassed: true},
            {completed: false},
            {advertisingVerified: false},
            {abuseCheckPassed: false},
        ];

        for (const restriction of restrictions) {
            assert.equal(
                isDownloadPointEligible({
                    ...event,
                    ...restriction,
                }),
                false
            );
        }
    }
});
