import type {Metadata} from "next";

import {RecoveryPage} from "@/components/auth/recovery-page";
import {EmailRequestForm,} from "@/components/auth/email-request-form";

export const metadata: Metadata = {
    title: "Verify Email",
    robots: {
        index: false,
        follow: false,
    },

    referrer: "no-referrer",
};

export default function VerifyEmailPage() {
    return (
        <RecoveryPage
            title="Verify your email"
            description="Confirm your email address to access your Plugin Central account."
        >
            <EmailRequestForm mode="verification"/>
        </RecoveryPage>
    );
}