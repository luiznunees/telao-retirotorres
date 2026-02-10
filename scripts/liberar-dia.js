#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Argumentos: node liberar-dia.js [dia] [linkDrive]
// Exemplo: node liberar-dia.js dia1 https://drive.google.com/drive/folders/XXXXX

const dia = process.argv[2]; // ex: dia1, dia2, dia3, dia4
const linkDrive = process.argv[3]; // opcional: link da pasta do Drive

if (!dia || !['dia1', 'dia2', 'dia3', 'dia4'].includes(dia)) {
    console.error('❌ Uso: node scripts/liberar-dia.js [dia1|dia2|dia3|dia4] [linkDrive]');
    process.exit(1);
}

const statusPath = path.join(__dirname, '../data/status.json');
const fotosPath = path.join(__dirname, '../data/fotos.json');

// Ler arquivos
try {
    const status = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
    const fotos = JSON.parse(fs.readFileSync(fotosPath, 'utf8'));

    // Liberar dia
    status.dias[dia].liberado = true;
    status.metadata.ultimaAtualizacao = new Date().toISOString();

    // Atualizar link do Drive se fornecido
    if (linkDrive) {
        fotos[dia].pasta = linkDrive;
        console.log(`🔗 Link do Drive atualizado para ${dia}`);
    }

    // Salvar arquivos
    fs.writeFileSync(statusPath, JSON.stringify(status, null, 2));
    fs.writeFileSync(fotosPath, JSON.stringify(fotos, null, 2));

    console.log(`\n🔥 ${dia.toUpperCase()} LIBERADO COM SUCESSO! 🔥\n`);
    console.log(`📅 Dia: ${status.dias[dia].titulo}`);
    console.log(`📆 Data: ${status.dias[dia].subtitulo}`);
    console.log(`🔗 Drive: ${fotos[dia].pasta || 'Não configurado'}`);
    console.log(`\n✅ Próximos passos:`);
    console.log(`   1. git add .`);
    console.log(`   2. git commit -m "Liberar ${dia}"`);
    console.log(`   3. git push`);
    console.log(`   4. Vercel vai deployar automaticamente em ~30s\n`);

} catch (error) {
    console.error('Erro ao processar arquivos:', error);
    process.exit(1);
}
