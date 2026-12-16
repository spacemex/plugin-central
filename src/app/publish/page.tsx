import type {Metadata} from "next";
import {PagePlaceholder} from "@/components/layout/page-placeholder";

export const metadata: Metadata = {
    title: "Publish",
};

export default function PublishPage() {
    return (
        <PagePlaceholder
            title="Publish a Project"
            description="Project creation, version uploads, and publishing tools will be available in a future development phase."
        />
    );
}