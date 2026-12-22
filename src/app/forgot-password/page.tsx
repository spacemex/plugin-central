import type {Metadata} from "next";

import {
    RecoveryPage,
} from "@/components/auth/recovery-page";

import {
    EmailRequestForm,
} from "@/components/auth/email-request-form";

export const metadata: Metadata = {
    title: "Forgot Password",

    robots: {
        index: false,
        follow: false,
    },

    referrer: "no-referrer",
};

export default function ForgotPasswordPage() {
    return (
        <RecoveryPage
            title="Forgot your password?"
            description="Enter your account email address to request a password reset link."
        >
            <EmailRequestForm mode="password-reset"/>
        </RecoveryPage>
    );
}