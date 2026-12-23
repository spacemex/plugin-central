"use client";

import {useState} from "react";
import Image from "next/image";
import {UserRound} from "lucide-react";

import {cn} from "@/lib/utils";
import {isValidAvatarUrl} from "@/lib/users/validation";

interface UserAvatarProps {
    image?: string | null;
    size?: number;
    className?: string;
}

export function UserAvatar({
                               image,
                               size = 48,
                               className,
                           }: UserAvatarProps) {
    const source = image && isValidAvatarUrl(image)
        ? image
        : null;

    return (
        <AvatarContent
            key={source ?? "default"}
            source={source}
            size={size}
            className={className}
        />
    );
}

function AvatarContent({
                           source,
                           size,
                           className,
                       }: {
    source: string | null;
    size: number;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);

    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center justify-center",
                "overflow-hidden rounded-full bg-surface text-primary",
                className
            )}
            style={{
                width: size,
                height: size,
            }}
        >
            {source && !failed ? (
                <Image
                    src={source}
                    alt=""
                    width={size}
                    height={size}
                    unoptimized
                    referrerPolicy="no-referrer"
                    onError={() => setFailed(true)}
                    className="size-full object-cover"
                />
            ) : (
                <UserRound
                    size={Math.round(size * 0.55)}
                    aria-hidden="true"
                />
            )}
        </span>
    );
}
