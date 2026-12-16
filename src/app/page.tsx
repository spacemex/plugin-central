import {ThemeSwitcher} from "@/components/ui/theme-switcher";

export default function Home() {
    const colors = [
        {name: "Background", style: "bg-background"},
        {name: "Mantle", style: "bg-mantle"},
        {name: "Crust", style: "bg-crust"},
        {name: "Surface", style: "bg-surface"},
        {name: "Primary", style: "bg-primary"},
        {name: "Success", style: "bg-success"},
        {name: "Danger", style: "bg-danger"},
        {name: "Warning", style: "bg-warning"},
        {name: "Info", style: "bg-info"},
        {name: "Lavender", style: "bg-lavender"},
    ];

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-6 p-6">

            {/* Welcome Island */}
            <section className="rounded-2xl bg-mantle p-8">
                <p className="mb-2 text-sm font-semibold text-primary">
                    DEVELOPMENT PREVIEW
                </p>

                <h1 className="text-4xl font-bold sm:text-5xl">
                    Plugin Central
                </h1>

                <p className="mt-3 text-muted">
                    Discover, publish, and share Minecraft plugins
                    and mods with the community.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ThemeSwitcher/>

                    <div className="rounded-xl bg-surface px-4 py-2">
                        Theme system initialized
                    </div>
                </div>
            </section>

            {/* Color Palette Island */}
            <section className="rounded-2xl bg-mantle p-6">
                <h2 className="mb-4 text-xl font-semibold">
                    Theme Palette
                </h2>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {colors.map((color) => (
                        <div key={color.name}
                             className="rounded-xl bg-background p-3">
                            <div className={`h-16 rounded-lg
                                border border-border ${color.style}`}
                            />

                            <p className="mt-2 text-sm text-muted">
                                {color.name}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Component Testing Island */}
            <section className="rounded-2xl bg-mantle p-6">
                <h2 className="mb-4 text-xl font-semibold">
                    Component Preview
                </h2>

                <div className="flex flex-wrap gap-3">
                    <button
                        className="rounded-xl bg-primary px-5 py-2 font-medium text-primary-foreground hover:opacity-90">
                        Primary
                    </button>

                    <button className="rounded-xl bg-surface px-5 py-2 font-medium hover:bg-surface-hover">
                        Secondary
                    </button>

                    <button className="rounded-xl border border-border px-5 py-2 hover:bg-surface">
                        Outline
                    </button>
                </div>
            </section>

        </main>
    );
}

