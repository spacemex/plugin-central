import type {ReactNode} from "react";
import {Suspense} from "react";

import {ShieldCheck} from "lucide-react";
import {Island} from "@/components/ui/island";

interface RecoveryPageProps {
    title: string;
    description: string;
    children: ReactNode;
}

export function RecoveryPage({
                                 title,
                                 description,
                                 children,
                             }: RecoveryPageProps) {
    return (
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
                        <ShieldCheck
                            size={26}
                            aria-hidden="true"
                        />
                    </div>

                    <h1 className="text-3xl font-bold">
                        {title}
                    </h1>

                    <p className="text-sm text-muted">
                        {description}
                    </p>
                </div>

                <Suspense fallback={
                               <p role="status" className="text-muted">
                                  Loading...
                              </p>
                          }>
                    {children}
                </Suspense>
            </Island>
        </main>
    );
}
