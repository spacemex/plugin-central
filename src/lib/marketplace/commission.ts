const MAX_PRICE_CENTS = 2_147_483_647;

export interface CommissionBreakdown {
    grossCents: number;
    commissionBps: number;
    platformFeeCents: number;
    creatorCents: number;
}

export function calculateCommission(grossCents: number, commissionBps: number): CommissionBreakdown {
    if (!Number.isInteger(grossCents) || grossCents < 0 || grossCents > MAX_PRICE_CENTS) {
        throw new RangeError("Invalid sale amount.");
    }

    if (!Number.isInteger(commissionBps) || commissionBps < 0 || commissionBps > 10000) {
        throw new RangeError("Invalid commission rate.");
    }

    const platformFeeCents = Math.floor((grossCents * commissionBps + 5000) / 10000);

    return {
        grossCents,
        commissionBps,
        platformFeeCents,
        creatorCents: grossCents - platformFeeCents,
    };
}
