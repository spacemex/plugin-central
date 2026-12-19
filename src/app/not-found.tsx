import Link from "next/link";
import {SearchX, ArrowLeft, Compass} from "lucide-react";

import {Island} from "@/components/ui/island";

export default function NotFound() {
    return (
        <main className="page-shell flex flex-1 items-center
                         justify-center py-6">

            <Island
                variant="outline"
                className="w-full max-w-xl text-center
                           p-6 sm:p-10"
            >
                <div className="mx-auto mb-6 flex size-20
                                items-center justify-center
                                rounded-2xl bg-surface">
                    <SearchX
                        size={36}
                        className="text-primary"
                        aria-hidden="true"
                    />
                </div>

                <p className="text-6xl font-bold text-primary">
                    404
                </p>

                <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                    Page not found
                </h1>

                <p className="mt-3 leading-relaxed text-muted">
                    The page you are looking for may have been
                    moved, removed, or never existed.
                </p>

                <div className="mt-6 flex flex-wrap
                                justify-center gap-3">

                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center
                                   gap-2 rounded-xl bg-primary
                                   px-5 py-2 text-sm font-medium
                                   text-primary-foreground
                                   hover:opacity-90"
                    >
                        <ArrowLeft size={17} aria-hidden="true"/>
                        Return home
                    </Link>

                    <Link
                        href="/discover"
                        className="inline-flex min-h-11 items-center
                                   gap-2 rounded-xl bg-surface
                                   px-5 py-2 text-sm font-medium
                                   hover:bg-surface-hover"
                    >
                        <Compass size={17} aria-hidden="true"/>
                        Discover projects
                    </Link>

                </div>
            </Island>

        </main>
    );
}
