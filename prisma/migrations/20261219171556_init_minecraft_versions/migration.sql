-- CreateTable
CREATE TABLE "minecraft_versions" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,

    CONSTRAINT "minecraft_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "minecraft_versions_version_key" ON "minecraft_versions"("version");
