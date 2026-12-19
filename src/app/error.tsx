"use client";

import Link from "next/link";
import {TriangleAlert, RefreshCw, Home} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Button} from "@/components/ui/button";

interface ErrorPageProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function ErrorPage({
                                      error,
                                      reset,
                                  }: ErrorPageProps) {
    return (
        <main className="page-shell flex flex-1
                         items-center justify-center py-6">

            <Island
                variant="outline"
                className="w-full max-w-xl p-6
                           text-center sm:p-10"
            >
                <div className="mx-auto mb-6 flex size-20
                                items-center justify-center
                                rounded-2xl bg-danger/10">
                    <TriangleAlert
                        size={36}
                        className="text-danger"
                        aria-hidden="true"
                    />
                </div>

                <h1 className="text-2xl font-bold sm:text-3xl">
                    Something went wrong
                </h1>

                <p className="mt-3 leading-relaxed text-muted">
                    An unexpected error occurred while loading
                    this page. Please try again.
                </p>

                {error.digest && (
                    <p className="mt-4 wrap-anywhere rounded-xl
                                  bg-surface p-3 font-mono
                                  text-xs text-muted">
                        Error reference: {error.digest}
                    </p>
                )}

                <div className="mt-6 flex flex-wrap
                                justify-center gap-3">

                    <Button onClick={() => reset()}>
                        <RefreshCw size={17} aria-hidden="true"/>
                        Try again
                    </Button>

                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center
                                   gap-2 rounded-xl bg-surface
                                   px-4 py-2 text-sm font-medium
                                   hover:bg-surface-hover"
                    >
                        <Home size={17} aria-hidden="true"/>
                        Return home
                    </Link>

                </div>
            </Island>

        </main>
    );
}
