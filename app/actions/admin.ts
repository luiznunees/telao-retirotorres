'use server'

import { revalidatePath } from 'next/cache';
import { getStatusData, saveStatusData, getFotosData, saveFotosData } from '@/lib/data-service';

export async function getAdminData() {
    const status = await getStatusData();
    const fotos = await getFotosData();
    return { status, fotos };
}

export async function toggleDayStatus(dia: string, liberado: boolean) {
    try {
        const status = await getStatusData();
        if (status.dias[dia]) {
            status.dias[dia].liberado = liberado;

            // If locking, set text back to "EM BREVE"
            if (!liberado) {
                status.dias[dia].textoBotao = "EM BREVE";
            } else {
                status.dias[dia].textoBotao = status.dias[dia].textoLiberado || "FOTOS DISPONÍVEIS 🔥";
            }

            await saveStatusData(status);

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
        const fotosData = await getFotosData();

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
        await saveFotosData(fotosData);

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
        const fotosData = await getFotosData();
        if (fotosData[dia]) {
            fotosData[dia].pasta = link;
            await saveFotosData(fotosData);
            return { success: true };
        }
        return { success: false, error: 'Dia não encontrado' };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function updateSiteUrl(url: string) {
    try {
        const status = await getStatusData();
        status.metadata.urlSite = url.replace('https://', '').replace('http://', '');
        await saveStatusData(status);

        revalidatePath('/');
        revalidatePath('/admin');
        revalidatePath('/telao');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
