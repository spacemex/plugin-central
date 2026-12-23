import type {Metadata} from "next";
import {Suspense} from "react";
import {notFound} from "next/navigation";

import {
    CalendarDays,
    Download,
    Heart,
    Package,
} from "lucide-react";

import {Island} from "@/components/ui/island";
import {UserAvatar} from "@/components/users/user-avatar";
import {ProjectCard} from "@/components/projects/project-card";
import {getPublicProfile} from "@/lib/projects/queries";

export const metadata: Metadata = {
    title: "User Profile",
};

const numberFormatter = new Intl.NumberFormat("en-US");

const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
});

interface ProfilePageProps {
    params: Promise<{
        username: string;
    }>;
}

export default function ProfilePage({
                                        params,
                                    }: ProfilePageProps) {
    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-6">
            <Suspense fallback={
                           <Island>
                              <p role="status" className="text-muted">
                                  Loading profile...
                              </p>
                          </Island>
                      }>
                <ProfileContent params={params}/>
            </Suspense>
        </main>
    );
}

async function ProfileContent({
                                  params,
                              }: ProfilePageProps) {
    const {username} = await params;

    const profile = await getPublicProfile(username);

    if (!profile) {
        notFound();
    }

    const statistics = [
        {
            label: "Projects",
            value: profile.projectCount,
            icon: Package,
        },
        {
            label: "Downloads",
            value: profile.downloadCount,
            icon: Download,
        },
        {
            label: "Likes received",
            value: profile.likeCount,
            icon: Heart,
        },
    ];

    return (
        <>
            <Island padding="lg" className="space-y-6">
                <div className="flex flex-wrap items-center gap-5">
                    <UserAvatar
                        image={profile.image}
                        size={88}
                    />

                    <div className="min-w-0 space-y-1">
                        <h1 className="wrap-anywhere text-3xl font-bold">
                            {profile.displayName}
                        </h1>

                        <p className="text-muted">
                            @{profile.username}
                        </p>

                        <p className="flex items-center gap-2 text-sm text-muted">
                            <CalendarDays
                                size={16}
                                aria-hidden="true"
                            />
                            Joined {dateFormatter.format(profile.createdAt)}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-border/50 pt-6 sm:grid-cols-3">
                    {statistics.map((stat) => (
                        <Island
                            key={stat.label}
                            variant="elevated"
                            padding="sm"
                            className="space-y-2"
                        >
                            <stat.icon
                                size={20}
                                className="text-primary"
                                aria-hidden="true"
                            />

                            <p className="wrap-anywhere text-2xl font-bold">
                                {numberFormatter.format(stat.value)}
                            </p>

                            <p className="text-sm text-muted">
                                {stat.label}
                            </p>
                        </Island>
                    ))}
                </div>
            </Island>

            <section
                aria-label="Published projects"
                className="space-y-4"
            >
                <div>
                    <h2 className="text-2xl font-semibold">
                        Published projects
                    </h2>

                    <p className="text-sm text-muted">
                        Showing {profile.projects.length} of{" "}
                        {profile.projectCount} projects.
                    </p>
                </div>

                {profile.projects.length === 0 ? (
                    <Island variant="outline">
                        <p className="text-muted">
                            This user has not published any projects yet.
                        </p>
                    </Island>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {profile.projects.map((project) => (
                            <ProjectCard
                                key={project.slug}
                                {...project}
                            />
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}
