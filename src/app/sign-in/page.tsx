import type {Metadata} from "next";
import {PagePlaceholder} from "@/components/layout/page-placeholder";

export const metadata: Metadata = {
    title: "Sign In",
};

export default function SignInPage() {
    return (
        <PagePlaceholder
            title="Sign in to Plugin Central"
            description="Account registration, authentication, and user profiles are currently under development."
        />
    );
}
