import Image from "next/image";


export default function Home() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#1e1e2e] text-[#cdd6f4]">
            <div className="mx-4 max-w-xl rounded-2xl bg-[#313244] p-10 text-center">

                <p className="mb-3 text-sm font-semibold text-[#cba6f7]">
                    CURRENTLY IN DEVELOPMENT
                </p>

                <h1 className="text-5xl font-bold">
                    Plugin Central
                </h1>

                <p className="mt-4 text-[#a6adc8]">
                    Discover, publish, and share Minecraft plugins
                    and mods with the community.
                </p>

                <div className="mt-8 rounded-xl bg-[#45475a] p-4">
          <span className="text-[#a6e3a1]">
            ● Development server online
          </span>
                </div>

            </div>
        </main>
    );
}
