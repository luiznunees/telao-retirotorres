#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import prompts from 'prompts';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const statusPath = path.join(__dirname, '../data/status.json');
const fotosPath = path.join(__dirname, '../data/fotos.json');

async function scrapeDrive(url) {
    console.log('\n🕵️  Iniciando robô para ler a pasta do Drive...');
    console.log('    (Isso pode levar alguns segundos, aguarde...)');

    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    try {
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        // Configure viewport for better loading
        await page.setViewport({ width: 1280, height: 800 });

        console.log('📜 Rolando e coletando IDs simultaneamente (Modo Turbo)...');

        const extractedIds = await page.evaluate(async () => {
            const allIds = new Set();
            const folderId = window.location.href.match(/folders\/([^/?]+)/)?.[1];

            // 1. Encontrar o container que realmente rola (geralmente c-wiz ou div[role="main"])
            const findScrollable = () => {
                const candidates = document.querySelectorAll('div, c-wiz, [role="main"]');
                let bestCandidate = null;
                let maxScroll = 0;

                for (const el of candidates) {
                    // Ignorar navegação lateral
                    if (el.tagName === 'NAV' || el.role === 'navigation') continue;

                    const style = window.getComputedStyle(el);
                    const overflowY = style.overflowY;
                    const isScrollable = (overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight;

                    if (isScrollable) {
                        if (el.scrollHeight > maxScroll) {
                            maxScroll = el.scrollHeight;
                            bestCandidate = el;
                        }
                    }
                }
                return bestCandidate || document.body;
            };

            const container = findScrollable();
            // console.log(`Container de scroll encontrado: ${container.tagName} .${container.className}`);

            const collectIds = () => {
                // Estratégia 1: data-target="doc" (muito comum no Drive novo)
                document.querySelectorAll('[data-target="doc"]').forEach(el => {
                    const id = el.getAttribute('data-id');
                    if (id && id.length > 20 && id !== folderId) allIds.add(id);
                });

                // Estratégia 2: Links diretos
                document.querySelectorAll('a[href]').forEach(a => {
                    const href = a.getAttribute('href');
                    if (href && href.includes('/file/d/')) {
                        const match = href.match(/\/file\/d\/([^/?]+)/);
                        if (match && match[1] !== folderId) allIds.add(match[1]);
                    }
                });

                // Estratégia 3: data-id genérico (fallback)
                document.querySelectorAll('[data-id]').forEach(el => {
                    const id = el.getAttribute('data-id');
                    if (id && id.length > 20 && id !== folderId && !id.includes('/')) allIds.add(id);
                });
            };

            await new Promise((resolve) => {
                let totalScrolled = 0;
                const distance = 500; // Pulo menor para garantir carregamento
                let retries = 0;
                const maxRetries = 30; // Mais retries pois a rede pode ser lenta

                const timer = setInterval(() => {
                    const startPos = container.scrollTop;
                    container.scrollBy(0, distance);
                    const endPos = container.scrollTop;
                    const atBottom = (Math.ceil(endPos + container.clientHeight) >= container.scrollHeight);

                    totalScrolled += distance;
                    collectIds(); // Coleta a cada pulo

                    // Se não saiu do lugar OU chegou no fim
                    if (startPos === endPos || atBottom) {
                        retries++;
                        if (retries >= maxRetries) {
                            clearInterval(timer);
                            collectIds();
                            resolve();
                        }
                    } else {
                        // Se moveu, reseta retries
                        retries = 0;
                    }

                    // Safety break (aprox 200 scrolls ou 100k pixels)
                    if (totalScrolled > 200000) {
                        clearInterval(timer);
                        resolve();
                    }
                }, 400); // 400ms delay
            });

            return Array.from(allIds);
        });

        await browser.close();
        return extractedIds;

    } catch (error) {
        await browser.close();
        console.error('❌ Erro no scraper:', error.message);
        return [];
    }
}

async function main() {
    console.clear();
    console.log('🔥 GERENCIADOR DO RETIRO 2026 (Auto-Import v2) 🔥\n');

    try {
        const status = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
        const fotos = JSON.parse(fs.readFileSync(fotosPath, 'utf8'));

        // 1. Select Day
        const { dia } = await prompts({
            type: 'select',
            name: 'dia',
            message: 'Qual dia você quer gerenciar?',
            choices: [
                { title: `Dia 1 (${status.dias.dia1.liberado ? '✅ Liberado' : '🔒 Bloqueado'})`, value: 'dia1' },
                { title: `Dia 2 (${status.dias.dia2.liberado ? '✅ Liberado' : '🔒 Bloqueado'})`, value: 'dia2' },
                { title: `Dia 3 (${status.dias.dia3.liberado ? '✅ Liberado' : '🔒 Bloqueado'})`, value: 'dia3' },
                { title: `Dia 4 (${status.dias.dia4.liberado ? '✅ Liberado' : '🔒 Bloqueado'})`, value: 'dia4' },
            ],
        });

        if (!dia) return;

        const currentStatus = status.dias[dia];

        // Determine Menu Options based on current status
        const choices = [];
        if (!currentStatus.liberado) {
            choices.push({ title: '🔥 LIBERAR este dia', value: 'release' });
        } else {
            choices.push({ title: '🔄 Atualizar fotos (Re-importar)', value: 'update_photos' });
            choices.push({ title: '🔒 BLOQUEAR este dia', value: 'lock' });
        }
        choices.push({ title: '🔙 Cancelar', value: 'exit' });

        const { action } = await prompts({
            type: 'select',
            name: 'action',
            message: 'O que deseja fazer?',
            choices: choices
        });

        if (!action || action === 'exit') return;

        // --- LOCK ACTION ---
        if (action === 'lock') {
            status.dias[dia].liberado = false;
            console.log(`\n🔒 ${dia.toUpperCase()} foi BLOQUEADO.`);
        }

        // --- RELEASE or UPDATE ACTION ---
        if (action === 'release' || action === 'update_photos') {
            const currentLink = fotos[dia].pasta;

            // Force Link Input
            const { link } = await prompts({
                type: 'text',
                name: 'link',
                message: action === 'release' ? 'Cole o LINK DA PASTA do Drive (Obrigatório):' : 'Cole o LINK DA PASTA do Drive:',
                initial: currentLink,
                validate: value => value && value.includes('drive.google.com') ? true : 'Link inválido. Deve ser do Google Drive.'
            });

            if (!link) {
                console.log('❌ Cancelado: Link é obrigatório para liberar.');
                return;
            }

            // Update Link
            fotos[dia].pasta = link;

            // Run Scraper
            const ids = await scrapeDrive(link);

            if (ids.length > 0) {
                // Create Photo Objects
                const novasFotos = ids.map((id, index) => ({
                    id: id,
                    url: `https://lh3.googleusercontent.com/d/${id}`,
                    thumbnail: `https://lh3.googleusercontent.com/d/${id}=w400`,
                    titulo: `Foto ${index + 1}`,
                    credito: "Missão Maranata"
                }));

                fotos[dia].fotos = novasFotos;
                console.log(`\n📥 ${ids.length} fotos encontradas e importadas!`);

                // Only set released=true if successful import or explicit user confirmation? 
                // Let's just release it.
                if (action === 'release') {
                    status.dias[dia].liberado = true;
                    console.log(`🔥 ${dia.toUpperCase()} AGORA ESTÁ LIBERADO!`);
                } else {
                    console.log(`✅ Galeria de ${dia.toUpperCase()} atualizada.`);
                }

            } else {
                console.log('\n⚠️  O robô não encontrou fotos neste link.');
                const { force } = await prompts({
                    type: 'confirm',
                    name: 'force',
                    message: 'Deseja liberar o dia mesmo sem importar fotos agora?',
                    initial: false
                });

                if (force && action === 'release') {
                    status.dias[dia].liberado = true;
                    console.log(`⚠️ ${dia.toUpperCase()} liberado (mas sem fotos novas).`);
                } else if (!force) {
                    console.log('❌ Operação cancelada.');
                    return;
                }
            }
        }

        // SAVE FILES
        status.metadata.ultimaAtualizacao = new Date().toISOString();
        fs.writeFileSync(statusPath, JSON.stringify(status, null, 2));
        fs.writeFileSync(fotosPath, JSON.stringify(fotos, null, 2));

        console.log('\n💾 Arquivos salvos.');
        console.log('🚀 Execute: git add . && git commit -m "Update" && git push');

    } catch (error) {
        console.error('Erro fatal:', error);
    }
}

main();
