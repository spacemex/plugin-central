import type {Metadata} from "next";
import {Suspense} from "react";

import {PagePlaceholder} from "@/components/layout/page-placeholder";
import {Island} from "@/components/ui/island";

import {Permission} from "@/lib/auth/permissions";
import {requirePermission} from "@/lib/auth/authorization";

export const metadata: Metadata = {
    title: "Publish",
    robots: {
        index: false,
        follow: false,
    },
};

export default function PublishPage() {
    return (
        <Suspense fallback={
                      <main className="page-shell py-8">
                          <Island>
                              <p role="status" className="text-muted">
                                  Checking publishing permissions...
                              </p>
                          </Island>
                      </main>
                  }>
            <PublishContent/>
        </Suspense>
    );
}

async function PublishContent() {
    await requirePermission(Permission.PROJECT_CREATE);

    return (
        <PagePlaceholder
            title="Publish a Project"
            description="Project creation, version uploads, and publishing tools will be available in a future development phase."
        />
    );
}