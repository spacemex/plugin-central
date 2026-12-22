import type {Metadata} from "next";

import {
    RecoveryPage,
} from "@/components/auth/recovery-page";

import {
    ResetPasswordForm,
} from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
    title: "Reset Password",

    robots: {
        index: false,
        follow: false,
    },

    referrer: "no-referrer",
};

export default function ResetPasswordPage() {
    return (
        <RecoveryPage
            title="Reset your password"
            description="Choose a new password for your Plugin Central account."
        >
            <ResetPasswordForm/>
        </RecoveryPage>
    );
}