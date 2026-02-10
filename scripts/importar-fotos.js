#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Usage: node scripts/importar-fotos.js [dia] [arquivo_links.txt]

const dia = process.argv[2];
const arquivoLinks = process.argv[3];

if (!dia || !['dia1', 'dia2', 'dia3', 'dia4'].includes(dia) || !arquivoLinks) {
    console.error('❌ Uso: node scripts/importar-fotos.js [dia] [arquivo_links.txt]');
    console.log('   Exemplo: node scripts/importar-fotos.js dia1 links.txt');
    process.exit(1);
}

const fotosPath = path.join(__dirname, '../data/fotos.json');
const linksPath = path.resolve(process.cwd(), arquivoLinks);

try {
    // 1. Read JSON
    const fotosData = JSON.parse(fs.readFileSync(fotosPath, 'utf8'));

    // 2. Read Links
    const linksContent = fs.readFileSync(linksPath, 'utf8');

    // 3. Extract IDs from links
    // Patterns: 
    // - https://drive.google.com/file/d/VIDEO_ID/view...
    // - https://drive.google.com/open?id=VIDEO_ID
    // - https://lh3.googleusercontent.com/d/VIDEO_ID

    const idRegex = /[-\w]{25,}/g;
    const ids = Array.from(new Set(linksContent.match(idRegex) || [])); // Deduplicate

    if (ids.length === 0) {
        console.error('❌ Nenhum ID de arquivo compatível encontrado no arquivo de links.');
        process.exit(1);
    }

    // 4. Generate photo objects
    const novasFotos = ids.map((id, index) => ({
        id: id,
        url: `https://lh3.googleusercontent.com/d/${id}`,
        thumbnail: `https://lh3.googleusercontent.com/d/${id}=w400`,
        titulo: `Foto ${index + 1}`,
        credito: "Missão Maranata"
    }));

    // 5. Update JSON
    const countAntes = fotosData[dia].fotos.length;
    fotosData[dia].fotos = novasFotos;

    fs.writeFileSync(fotosPath, JSON.stringify(fotosData, null, 2));

    console.log(`\n✅ SUCESSO! Importação para ${dia.toUpperCase()} concluída.`);
    console.log(`📥 Processados: ${ids.length} links unicos.`);
    console.log(`📊 Fotos atualizadas: ${countAntes} -> ${novasFotos.length}`);
    console.log('\n⚠️ Dica: Os títulos foram gerados como "Foto X". Edite data/fotos.json se quiser legendas específicas.\n');

} catch (error) {
    console.error('Erro ao importar fotos:', error.message);
    process.exit(1);
}
