'use server'

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const ADMIN_PASSWORD = 'euamojesus2026';
const SESSION_COOKIE = 'retiro_admin_session';

export async function loginAction(password: string) {
    if (password === ADMIN_PASSWORD) {
        (await cookies()).set(SESSION_COOKIE, 'authenticated', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
        });
        return { success: true };
    }
    return { success: false, error: 'Senha incorreta' };
}

export async function logoutAction() {
    (await cookies()).delete(SESSION_COOKIE);
    redirect('/');
}

export async function isAuthenticated() {
    return (await cookies()).has(SESSION_COOKIE);
}
