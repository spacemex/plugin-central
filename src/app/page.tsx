import {Hero} from "@/components/home/hero";
import {CategoryCard} from "@/components/home/category-card";
import {FeaturedProjects} from "@/components/home/featured-projects";
import {CreatorSection} from "@/components/home/creator-section";

export default function Home() {
    return (
        <main className="mx-auto flex w-full max-w-6xl
                         flex-1 flex-col gap-8
                         p-4 sm:p-6">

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
            <FeaturedProjects/>

            {/* Creator section */}
            <CreatorSection/>

        </main>
    );
}
