export const PROJECT_PAGE_SIZE = 12;

export type ProjectFilterType =
    | "all"
    | "plugin"
    | "mod";

export type ProjectSort =
    | "downloads"
    | "newest"
    | "likes"
    | "name";

export type CatalogPath =
    | "/discover"
    | "/plugins"
    | "/mods";

export interface CatalogSearchParams {
    q?: string | string[];
    type?: string | string[];
    sort?: string | string[];
    page?: string | string[];
}

export interface ProjectFilters {
    query: string;
    type: ProjectFilterType;
    sort: ProjectSort;
    page: number;
}

function firstValue(value: string | string[] | undefined): string {
    return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function parseProjectFilters(params: CatalogSearchParams, fixedType?: "plugin" | "mod"): ProjectFilters {
    const query = firstValue(params.q).trim().slice(0, 100);

    const requestedType = firstValue(params.type);
    const requestedSort = firstValue(params.sort);
    const requestedPage = firstValue(params.page);

    const type: ProjectFilterType = fixedType ?? (requestedType === "plugin" || requestedType === "mod" ? requestedType : "all");

    const sort: ProjectSort = requestedSort === "newest" || requestedSort === "likes"
    || requestedSort === "name" ? requestedSort : "downloads";

    const parsedPage = Number(requestedPage);
    const page = /^\d+$/.test(requestedPage) && Number.isSafeInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

    return {
        query,
        type,
        sort,
        page,
    };
}

export function buildCatalogUrl(path: CatalogPath, filters: ProjectFilters, page = filters.page): string {
    const params = new URLSearchParams();

    if (filters.query) {
        params.set("q", filters.query);
    }

    if (path === "/discover" && filters.type !== "all") {
        params.set("type", filters.type);
    }

    if (filters.sort !== "downloads") {
        params.set("sort", filters.sort);
    }

    if (page > 1) {
        params.set("page", String(page));
    }

    const queryString = params.toString();

    return queryString ? `${path}?${queryString}` : path;
}

export function escapeSearchPattern(value: string): string {
    return value.replace(/[\\%_]/g, "\\$&");
}
