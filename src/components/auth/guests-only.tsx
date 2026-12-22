import type {ReactNode} from 'react';

import {redirect} from 'next/navigation';

import {getCurrentAccount} from '@/lib/auth/session';

export async function GuestOnly({children,}: { children: ReactNode; }) {
    const account = await getCurrentAccount();

    if (account) {
        redirect("/");
    }

    return children;
}
