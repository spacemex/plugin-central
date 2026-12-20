import {Hero} from "@/components/home/hero";
import {Suspense} from "react";
import {CategoryCard} from "@/components/home/category-card";
import {
    FeaturedProjects,
    FeaturedProjectsLoading,
} from "@/components/home/featured-projects";
import {CreatorSection} from "@/components/home/creator-section";

export default function Home() {
    return (
        <main className="page-shell flex flex-1 flex-col gap-6 py-4 sm:gap-8 sm:py-6">

            {/* Hero section */}
            <Hero/>

            {/* Project categories */}
            <section
                aria-labelledby="project-categories"
                className="space-y-5"
            >
                <div>
                    <h2
                        id="project-categories"
                        className="text-2xl font-bold sm:text-3xl"
                    >
                        Find your next adventure
                    </h2>

                    <p className="mt-2 text-sm text-muted">
                        Explore our Minecraft project categories.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <CategoryCard type="plugin"/>
                    <CategoryCard type="mod"/>
                </div>
            </section>

            {/* Featured projects */}
            <Suspense fallback={<FeaturedProjectsLoading/>}>
                <FeaturedProjects/>
            </Suspense>
            {/* Creator section */}
            <CreatorSection/>

        </main>
    );
}
