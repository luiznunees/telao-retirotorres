'use server'

import fs from 'fs';
import path from 'path';
import { revalidatePath } from 'next/cache';

const STATUS_PATH = path.join(process.cwd(), 'data/status.json');
const FOTOS_PATH = path.join(process.cwd(), 'data/fotos.json');

export async function getAdminData() {
    const status = JSON.parse(fs.readFileSync(STATUS_PATH, 'utf8'));
    const fotos = JSON.parse(fs.readFileSync(FOTOS_PATH, 'utf8'));
    return { status, fotos };
}

export async function toggleDayStatus(dia: string, liberado: boolean) {
    try {
        const status = JSON.parse(fs.readFileSync(STATUS_PATH, 'utf8'));
        if (status.dias[dia]) {
            status.dias[dia].liberado = liberado;

            // If locking, set text back to "EM BREVE"
            if (!liberado) {
                status.dias[dia].textoBotao = "EM BREVE";
            } else {
                status.dias[dia].textoBotao = status.dias[dia].textoLiberado || "FOTOS DISPONÍVEIS 🔥";
            }

            status.metadata.ultimaAtualizacao = new Date().toISOString();
            fs.writeFileSync(STATUS_PATH, JSON.stringify(status, null, 2));
            revalidatePath('/');
            revalidatePath('/admin');
            revalidatePath('/telao');
            revalidatePath(`/dia-${dia.replace('dia', '')}`);
            return { success: true };
        }
        return { success: false, error: 'Dia não encontrado' };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function importPhotosAction(dia: string, linksContent: string) {
    try {
        const fotosData = JSON.parse(fs.readFileSync(FOTOS_PATH, 'utf8'));

        const idRegex = /[-\w]{25,}/g;
        const ids = Array.from(new Set(linksContent.match(idRegex) || []));

        if (ids.length === 0) {
            return { success: false, error: 'Nenhum ID de arquivo compatível encontrado.' };
        }

        const novasFotos = ids.map((id, index) => ({
            id: id,
            url: `https://lh3.googleusercontent.com/d/${id}`,
            thumbnail: `https://lh3.googleusercontent.com/d/${id}=w400`,
            titulo: `Foto ${index + 1}`,
            credito: "Missão Maranata"
        }));

        fotosData[dia].fotos = novasFotos;
        fs.writeFileSync(FOTOS_PATH, JSON.stringify(fotosData, null, 2));

        revalidatePath('/');
        revalidatePath('/admin');
        revalidatePath(`/dia-${dia.replace('dia', '')}`);

        return { success: true, count: ids.length };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function updateFolderLink(dia: string, link: string) {
    try {
        const fotosData = JSON.parse(fs.readFileSync(FOTOS_PATH, 'utf8'));
        if (fotosData[dia]) {
            fotosData[dia].pasta = link;
            fs.writeFileSync(FOTOS_PATH, JSON.stringify(fotosData, null, 2));
            return { success: true };
        }
        return { success: false, error: 'Dia não encontrado' };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
export async function updateSiteUrl(url: string) {
    try {
        const status = JSON.parse(fs.readFileSync(STATUS_PATH, 'utf8'));
        status.metadata.urlSite = url.replace('https://', '').replace('http://', '');
        status.metadata.ultimaAtualizacao = new Date().toISOString();
        fs.writeFileSync(STATUS_PATH, JSON.stringify(status, null, 2));
        revalidatePath('/');
        revalidatePath('/admin');
        revalidatePath('/telao');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
