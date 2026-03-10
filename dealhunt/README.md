# 🔥 DealHunt — Cacciatore di Sconti

App AI-powered che cerca sconti su qualsiasi e-commerce usando Claude + web search.

---

## 🚀 Deploy su GitHub + Netlify (passo dopo passo)

### 1. Crea il repository su GitHub
1. Vai su [github.com](https://github.com) → **New repository**
2. Nome: `dealhunt` → **Create repository**
3. Carica tutti i file di questo progetto:
   ```
   dealhunt/
   ├── public/
   │   └── index.html
   ├── netlify/functions/
   │   └── search.js
   ├── netlify.toml
   └── README.md
   ```

### 2. Collega Netlify a GitHub
1. Vai su [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
2. Scegli **GitHub** → seleziona il repo `dealhunt`
3. Impostazioni build:
   - **Publish directory:** `public`
   - **Functions directory:** `netlify/functions`
4. Clicca **Deploy site**

### 3. Aggiungi la chiave API Anthropic
1. Nel pannello Netlify → **Site configuration** → **Environment variables**
2. Clicca **Add variable**:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** la tua chiave da [console.anthropic.com](https://console.anthropic.com)
3. **Save** → poi **Trigger deploy** per riavviare con la nuova variabile

### 4. ✅ Il sito è online!
Netlify ti dà un URL tipo `https://dealhunt-xyz123.netlify.app` — puoi anche collegare un dominio personalizzato gratuitamente.

---

## 📁 Struttura file

| File | Descrizione |
|------|-------------|
| `public/index.html` | Frontend completo (HTML + CSS + JS) |
| `netlify/functions/search.js` | Backend serverless — chiama Anthropic API |
| `netlify.toml` | Config Netlify (redirect `/api/*` → functions) |

---

## 🔑 Come funziona

```
Utente → index.html → POST /api/search
                            ↓
                   netlify/functions/search.js
                            ↓
                   Anthropic API (Claude + web search)
                            ↓
                   JSON con offerte → frontend
```

La chiave API rimane **solo sul server Netlify**, mai esposta al browser.

---

## 💡 Aggiornare il sito

Basta modificare i file e fare push su GitHub — Netlify fa il deploy automatico in ~30 secondi.
