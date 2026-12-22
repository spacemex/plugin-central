export interface DeviceInfo {
    browser: string;
    operatingSystem: string;
    mobile: boolean;
}

export function describeDevice(userAgent: string | null): DeviceInfo {
    const agent = userAgent ?? "";

    let browser = "Unknown browser";
    let operatingSystem = "Unknown operating system";

    if (/Edg(?:A|iOS)?\//i.test(agent)) {
        browser = "Microsoft Edge";
    } else if (/OPR\/|Opera/i.test(agent)) {
        browser = "Opera";
    } else if (/Firefox\/|FxiOS\//i.test(agent)) {
        browser = "Firefox";
    } else if (/Chrome\/|CriOS\//i.test(agent)) {
        browser = "Chrome";
    } else if (/Safari\//i.test(agent)) {
        browser = "Safari";
    }

    if (/Android/i.test(agent)) {
        operatingSystem = "Android";
    } else if (/iPhone|iPad|iPod/i.test(agent)) {
        operatingSystem = "iOS";
    } else if (/Windows/i.test(agent)) {
        operatingSystem = "Windows";
    } else if (/Macintosh|Mac OS X/i.test(agent)) {
        operatingSystem = "macOS";
    } else if (/Linux/i.test(agent)) {
        operatingSystem = "Linux";
    }

    return {
        browser,
        operatingSystem,
        mobile: /Mobile|Android|iPhone|iPad/i.test(agent),
    };
}
