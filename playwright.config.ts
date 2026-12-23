import {defineConfig, devices} from "@playwright/test";

export default defineConfig({
    testDir: "./tests/e2e",

    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),

    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 2 : undefined,

    timeout: 120_000,

    expect: {
        timeout: 15_000
    },

    reporter: [
        ["list"],
        ["html", {open: "never"}],
    ],

    use: {
        baseURL: "http://127.0.0.1:3100",

        trace: "retain-on-failure",
        screenshot: "only-on-failure",

        navigationTimeout: 30_000,
        actionTimeout: 20_000
    },

    projects: [
        {
            name: "chromium",
            use: {
                ...devices["Desktop Chrome"],
            },
        },
    ],

    webServer: {
        command: "npm run start -- --port 3100 --hostname 127.0.0.1",
        url: "http://127.0.0.1:3100",
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
            BETTER_AUTH_URL: "http://127.0.0.1:3100",
            AUTH_REGISTRATION_ENABLED: "true",
            SMTP_HOST: "127.0.0.1",
            SMTP_PORT: "1025",
            SMTP_SECURE: "false",
            SMTP_USER: "",
            SMTP_PASSWORD: "",
            MAIL_FROM: "Plugin Central <noreply@plugin-central.invalid>",
        },
    },
});
