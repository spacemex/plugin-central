-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('PLUGIN', 'MOD');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "VersionStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ReleaseChannel" AS ENUM ('RELEASE', 'BETA', 'ALPHA');

-- CreateEnum
CREATE TYPE "FileFormat" AS ENUM ('JAR', 'ZIP', 'GZIP');

-- CreateEnum
CREATE TYPE "FileStatus" AS ENUM ('QUARANTINED', 'SCANNING', 'CLEAN', 'READY', 'REJECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "ProjectLinkType" AS ENUM ('DONATION', 'SOURCE', 'OTHER');

-- CreateTable
CREATE TABLE "java_versions" (
    "id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,

    CONSTRAINT "java_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "version_minecraft_compatibility" (
    "versionId" TEXT NOT NULL,
    "minecraftVersionId" TEXT NOT NULL,

    CONSTRAINT "version_minecraft_compatibility_pkey" PRIMARY KEY ("versionId","minecraftVersionId")
);

-- CreateTable
CREATE TABLE "version_java_compatibility" (
    "versionId" TEXT NOT NULL,
    "javaVersionId" TEXT NOT NULL,

    CONSTRAINT "version_java_compatibility_pkey" PRIMARY KEY ("versionId","javaVersionId")
);

-- CreateTable
CREATE TABLE "project_links" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "type" "ProjectLinkType" NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "summary" VARCHAR(256) NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "iconKey" TEXT,
    "type" "ProjectType" NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "priceCents" INTEGER NOT NULL DEFAULT 0,
    "adsEnabled" BOOLEAN NOT NULL DEFAULT false,
    "downloadCount" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_versions" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "versionNumber" VARCHAR(64) NOT NULL,
    "title" VARCHAR(100),
    "changelog" TEXT NOT NULL DEFAULT '',
    "channel" "ReleaseChannel" NOT NULL DEFAULT 'RELEASE',
    "status" "VersionStatus" NOT NULL DEFAULT 'DRAFT',
    "downloadCount" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "project_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "version_files" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "format" "FileFormat" NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "sha256" VARCHAR(64) NOT NULL,
    "quarantineKey" TEXT,
    "storageKey" TEXT,
    "status" "FileStatus" NOT NULL DEFAULT 'QUARANTINED',
    "scanMessage" TEXT,
    "scannedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "version_files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "java_versions_version_key" ON "java_versions"("version");

-- CreateIndex
CREATE INDEX "version_minecraft_compatibility_minecraftVersionId_idx" ON "version_minecraft_compatibility"("minecraftVersionId");

-- CreateIndex
CREATE INDEX "version_java_compatibility_javaVersionId_idx" ON "version_java_compatibility"("javaVersionId");

-- CreateIndex
CREATE INDEX "project_links_projectId_type_idx" ON "project_links"("projectId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "projects_iconKey_key" ON "projects"("iconKey");

-- CreateIndex
CREATE INDEX "projects_ownerId_idx" ON "projects"("ownerId");

-- CreateIndex
CREATE INDEX "projects_status_type_idx" ON "projects"("status", "type");

-- CreateIndex
CREATE INDEX "projects_status_downloadCount_idx" ON "projects"("status", "downloadCount");

-- CreateIndex
CREATE INDEX "projects_status_publishedAt_idx" ON "projects"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "project_versions_projectId_status_publishedAt_idx" ON "project_versions"("projectId", "status", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "project_versions_projectId_versionNumber_key" ON "project_versions"("projectId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "version_files_quarantineKey_key" ON "version_files"("quarantineKey");

-- CreateIndex
CREATE UNIQUE INDEX "version_files_storageKey_key" ON "version_files"("storageKey");

-- CreateIndex
CREATE INDEX "version_files_versionId_idx" ON "version_files"("versionId");

-- CreateIndex
CREATE INDEX "version_files_status_idx" ON "version_files"("status");

-- CreateIndex
CREATE INDEX "version_files_sha256_idx" ON "version_files"("sha256");

-- AddForeignKey
ALTER TABLE "version_minecraft_compatibility" ADD CONSTRAINT "version_minecraft_compatibility_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "project_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "version_minecraft_compatibility" ADD CONSTRAINT "version_minecraft_compatibility_minecraftVersionId_fkey" FOREIGN KEY ("minecraftVersionId") REFERENCES "minecraft_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "version_java_compatibility" ADD CONSTRAINT "version_java_compatibility_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "project_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "version_java_compatibility" ADD CONSTRAINT "version_java_compatibility_javaVersionId_fkey" FOREIGN KEY ("javaVersionId") REFERENCES "java_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_links" ADD CONSTRAINT "project_links_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_versions" ADD CONSTRAINT "project_versions_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "version_files" ADD CONSTRAINT "version_files_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "project_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Custom Constraints And Validations

ALTER TABLE "projects"
    ADD CONSTRAINT "projects_price_nonnegative" CHECK ("priceCents" >= 0);

ALTER TABLE "projects"
    ADD CONSTRAINT "projects_mods_must_be_free" CHECK ("type" <> 'MOD' OR "priceCents" = 0);

ALTER TABLE "projects"
    ADD CONSTRAINT "projects_slug_format" CHECK (char_length("slug") >= 3 AND "slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE "projects"
    ADD CONSTRAINT "projects_name_not_empty" CHECK (char_length(btrim("name")) > 0);

ALTER TABLE "projects"
    ADD CONSTRAINT "projects_download_count_nonnegative" CHECK ("downloadCount" >= 0);

ALTER TABLE "project_versions"
    ADD CONSTRAINT "project_versions_number_not_empty" CHECK (char_length(btrim("versionNumber")) > 0);

ALTER TABLE "project_versions"
    ADD CONSTRAINT "project_versions_download_count_nonnegative" CHECK ("downloadCount" >= 0);

ALTER TABLE "version_files"
    ADD CONSTRAINT "version_files_positive_size" CHECK ("sizeBytes" > 0);

ALTER TABLE "version_files"
    ADD CONSTRAINT "version_files_sha256_format" CHECK ("sha256" ~ '^[a-f0-9]{64}$');

ALTER TABLE "version_files"
    ADD CONSTRAINT "version_files_ready_requires_storage"
        CHECK (
            "status" <> 'READY'
                OR (
                "storageKey" IS NOT NULL
                    AND "scannedAt" IS NOT NULL
                )
            );


ALTER TABLE "java_versions"
    ADD CONSTRAINT "java_versions_positive" CHECK ("version" > 0);
