import {expect} from "@playwright/test";

const mailpitOrigin = "http://127.0.0.1:8025";
const applicationOrigin = "http://127.0.0.1:3100";

export async function getMailLink(
    email: string,
    expectedPath: string
): Promise<string> {
    let link = "";

    const url = new URL(
        "/view/latest.txt",
        mailpitOrigin
    );

    url.searchParams.set(
        "query",
        `to:${email}`
    );

    await expect.poll(async () => {
        const response = await fetch(url, {
            cache: "no-store",
            signal: AbortSignal.timeout(3000),
        });

        if (response.status === 404) {
            return false;
        }

        if (!response.ok) {
            throw new Error(
                "Unable to retrieve Mailpit email."
            );
        }

        const body = await response.text();

        for (const line of body.split(/\r?\n/)) {
            try {
                const candidate = new URL(line.trim());

                if (
                    candidate.origin === applicationOrigin &&
                    candidate.pathname === expectedPath &&
                    candidate.searchParams.has("token")
                ) {
                    link = candidate.href;
                    return true;
                }
            } catch {
                // Ignore normal email text.
            }
        }

        return false;
    }, {
        message: "Expected authentication email to arrive",
        timeout: 15_000,
        intervals: [250, 500, 1000],
    }).toBe(true);

    return link;
}
