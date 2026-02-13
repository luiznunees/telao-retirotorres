import { createClient } from '@vercel/kv';
import fs from 'fs';
import path from 'path';
import { StatusData, FotosData } from '@/app/types';

const STATUS_PATH = path.join(process.cwd(), 'data/status.json');
const FOTOS_PATH = path.join(process.cwd(), 'data/fotos.json');

const KV_STATUS_KEY = 'retiro_2026_status';
const KV_FOTOS_KEY = 'retiro_2026_fotos';

// Support both Vercel KV, Upstash integration, and the user's custom 'STORAGE_' prefix
const kv = createClient({
    url: process.env.STORAGE_KV_REST_API_URL || process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.STORAGE_KV_REST_API_TOKEN || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

const isKvConfigured = !!(
    process.env.STORAGE_KV_REST_API_URL ||
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_URL
);

export async function getStatusData(): Promise<StatusData> {
    if (isKvConfigured) {
        try {
            const data = await kv.get<StatusData>(KV_STATUS_KEY);
            if (data) return data;
        } catch (error) {
            console.error('KV Error (status):', error);
        }
    }

    // Fallback to JSON
    const jsonData = JSON.parse(fs.readFileSync(STATUS_PATH, 'utf8'));

    // Seed KV if configured but empty
    if (isKvConfigured) {
        await kv.set(KV_STATUS_KEY, jsonData);
    }

    return jsonData;
}

export async function saveStatusData(data: StatusData): Promise<void> {
    data.metadata.ultimaAtualizacao = new Date().toISOString();

    if (isKvConfigured) {
        await kv.set(KV_STATUS_KEY, data);
    } else {
        // Only write to FS if NOT in production (or if KV not configured)
        fs.writeFileSync(STATUS_PATH, JSON.stringify(data, null, 2));
    }
}

export async function getFotosData(): Promise<FotosData> {
    if (isKvConfigured) {
        try {
            const data = await kv.get<FotosData>(KV_FOTOS_KEY);
            if (data) return data;
        } catch (error) {
            console.error('KV Error (fotos):', error);
        }
    }

    // Fallback to JSON
    const jsonData = JSON.parse(fs.readFileSync(FOTOS_PATH, 'utf8'));

    // Seed KV if configured but empty
    if (isKvConfigured) {
        await kv.set(KV_FOTOS_KEY, jsonData);
    }

    return jsonData;
}

export async function saveFotosData(data: FotosData): Promise<void> {
    if (isKvConfigured) {
        await kv.set(KV_FOTOS_KEY, data);
    } else {
        fs.writeFileSync(FOTOS_PATH, JSON.stringify(data, null, 2));
    }
}
