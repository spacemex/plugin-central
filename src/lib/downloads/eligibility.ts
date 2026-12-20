export interface DownloadEligibility {
    downloaderId: string | null;
    creatorId: string;
    adsEnabledAtDownload: boolean;
    adsBypassed: boolean;
    completed: boolean;
    advertisingVerified: boolean;
    abuseCheckPassed: boolean;
}

export function isDownloadPointEligible(event: DownloadEligibility): boolean {
    if (!event.completed) {
        return false;
    }

    if (!event.adsEnabledAtDownload || event.adsBypassed) {
        return false;
    }

    if (!event.advertisingVerified || !event.abuseCheckPassed) {
        return false;
    }

    if (event.downloaderId !== null && event.downloaderId === event.creatorId) {
        return false;
    }

    return true;
}
