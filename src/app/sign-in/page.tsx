import type {Metadata} from "next";

import {Puzzle} from "lucide-react";

import {Island} from "@/components/ui/island";
import {SignInForm} from "@/components/auth/sign-in-form";
import {GuestOnly} from "@/components/auth/guests-only";

import {Suspense} from "react";

export const metadata: Metadata = {
    title: "Sign In",
    description: "Sign in to your Plugin Central account.",

    robots: {
        index: false,
        follow: false,
    },
};

export default function SignInPage() {
    return (
        <Suspense fallback={
                      <main className="page-shell py-8">
                          <Island>
                              <p role="status" className="text-muted">
                                  Checking account...
                              </p>
                          </Island>
                      </main>
                  }>
            <GuestOnly>
                <main className="page-shell flex flex-1
                         items-center justify-center
                         py-8 sm:py-12">

                    <Island
                        variant="outline"
                        className="w-full max-w-md p-6 sm:p-8"
                    >
                        <div className="mb-6 space-y-3">
                            <div className="flex size-12
                                    items-center justify-center
                                    rounded-xl bg-primary
                                    text-primary-foreground">
                                <Puzzle
                                    size={26}
                                    aria-hidden="true"
                                />
                            </div>

                            <h1 className="text-3xl font-bold">
                                Welcome back.
                            </h1>

                            <p className="text-sm text-muted">
                                Sign in to your Plugin Central account.
                            </p>
                        </div>

                        <SignInForm/>
                    </Island>
                </main>
            </GuestOnly>
        </Suspense>
    );
}
