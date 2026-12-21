import type {Metadata} from "next";
import Link from "next/link";

import {Island} from "@/components/ui/island";

export const metadata: Metadata = {
    title: "Sign In",
};

export default function SignInPage() {
    return (
        <main className="page-shell flex flex-1 items-center justify-center py-8">

            <Island
                variant="outline"
                className="w-full max-w-md space-y-5 p-6"
            >
                <h1 className="text-3xl font-bold">
                    Sign in to Plugin Central
                </h1>

                <p className="text-sm text-muted">
                    Sign-in functionality is coming soon.
                </p>

                <Link
                    href="/sign-up"
                    className="flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 font-medium text-primary-foreground"
                >
                    Create an account
                </Link>
            </Island>
        </main>
    );
}