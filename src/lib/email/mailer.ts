import nodemailer from "nodemailer";

interface EmailMessage {
    to: string;
    subject: string;
    text: string;
}

function createTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const secure = process.env.SMTP_SECURE === "true";
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    if (!host) {
        throw new Error("SMTP_HOST is required.");
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("Invalid SMTP_PORT.");
    }

    if (Boolean(user) !== Boolean(pass)) {
        throw new Error("SMTP username and password must be configured together.");
    }

    const local = ["localhost", "127.0.0.1",].includes(host);

    return nodemailer.createTransport({
        host,
        port,
        secure,

        requireTLS: !local && !secure,
        auth: user && pass ? {user, pass} : undefined,

        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
    });
}

export async function sendEmail(message: EmailMessage): Promise<void> {
    const from = process.env.MAIL_FROM;

    if (!from) {
        throw new Error("MAIL_FROM is required.");
    }

    try {
        const transporter = createTransporter();

        await transporter.sendMail({
            from,
            to: message.to,
            subject: message.subject,
            text: message.text,
        });
    } catch {
        console.error("[Email] SMTP delivery failed.");
        throw new Error("Email delivery failed.");
    }
}
