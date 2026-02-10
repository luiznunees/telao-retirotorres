# 🔥 Retiro de Carnaval 2026 - Sistema de Fotos

Sistema web linktree-style para exibição e download de fotos do Retiro de Carnaval 2026 da Missão Maranata.

**Características:**
- 📅 **Liberação Progressiva:** Dias são liberados conforme o evento acontece.
- 📱 **Mobile First:** Design otimizado para acesso celular no evento.
- 📺 **Modo Telão:** Página especial com QR Code e Slideshow.
- 🚀 **Alta Performance:** Next.js + Tailwind CSS, rodando no Vercel (Edge).
- 📂 **Google Drive:** Fotos hospedadas no Drive, site exibe apenas os links.

---

## 🚀 Como Rodar Localmente

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Iniciar servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse: [http://localhost:3000](http://localhost:3000)

---

## 📅 Como Liberar um Dia

O sistema controla a liberação dos dias através do arquivo `data/status.json`. Você pode liberar usando um comando simples:

### **Opção 1: Apenas liberar (usa link padrão)**
```bash
npm run liberar:dia1
# ou
npm run liberar:dia2
```

### **Opção 2: Liberar e atualizar o link da pasta do Drive**
```bash
node scripts/liberar-dia.js dia1 https://drive.google.com/drive/folders/SEU_LINK_AQUI
```
*Isso atualiza automaticamente o status.json e fotos.json.*

### **Após liberar:**
O script vai te lembrar, mas você precisa subir a mudança para o GitHub para que o Vercel atualize o site:
```bash
git add .
git commit -m "Liberando dia 1"
git push
```
🚀 O site será atualizado em ~30 segundos.

---

## 🎨 Design System (Tema Fogo)

Cores configuradas no `tailwind.config.ts` / `globals.css`:
- 🔥 **Laranja:** `#FF6B35` (Principal)
- 🔴 **Vermelho:** `#D32F2F` (Degradês)
- 🟡 **Amarelo:** `#FFC107` (Detalhes)
- ⚫ **Fundo:** `#0A0A0A` → `#1A0E2E` (Gradiente noturno)

---

## 🔗 Configuração do Google Drive

1. Crie uma pasta no Google Drive para cada dia (ex: "Retiro - Dia 1").
2. Clique com botão direito na pasta > **Compartilhar**.
3. Em "Acesso geral", mude para **"Qualquer pessoa com o link"**.
4. Copie o link da pasta e use no comando de liberação.

### **Para adicionar fotos individuais na Galeria:**
Edite o arquivo `data/fotos.json`.
Para conseguir o link direto da imagem (`lh3.googleusercontent.com...`):
1. Use um gerador de link direto do Drive.
2. Ou use links públicos de visualização.
*Dica: O site suporta qualquer URL de imagem, mas links diretos do Google carregam mais rápido.*

---

## 📦 Deploy no Vercel

1. Instale a Vercel CLI: `npm i -g vercel`
2. Login: `vercel login`
3. Deploy: `vercel`
4. Na produção, basta dar `git push` que o Vercel atualiza automático.

---

## 📺 Modo Telão

Acesse `/telao` para exibir no projetor/LED.
- Gera QR Code automaticamente para a URL do site.
- Mostra slideshow das fotos liberadas.
- Design de alto contraste.

---

**Desenvolvido para Missão Maranata - Retiro 2026** 🔥
