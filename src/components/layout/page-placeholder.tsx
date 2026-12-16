import Link from "next/link";
import {Construction, ArrowLeft} from "lucide-react";

import {Island} from "@/components/ui/island";
import {Badge} from "@/components/ui/badge";

interface PagePlaceholderProps {
    title: string;
    description: string;
}

export function PagePlaceholder({title, description,}: PagePlaceholderProps) {
    return (
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center p-6">

            <Island
                variant="outline"
                padding="lg"
                className="w-full max-w-xl text-center"
            >
                <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-2xl bg-surface">
                    <Construction
                        size={36}
                        className="text-primary"
                        aria-hidden="true"
                    />
                </div>

                <Badge variant="warning">
                    Under Development
                </Badge>

                <h1 className="mt-4 text-3xl font-bold">
                    {title}
                </h1>

                <p className="mt-3 text-muted">
                    {description}
                </p>

                <Link
                    href="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                    <ArrowLeft size={17} aria-hidden="true"/>
                    Return Home
                </Link>
            </Island>

        </main>
    );
}
