export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let query, category;
  try {
    ({ query, category } = JSON.parse(event.body));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Body non valido' }) };
  }

  if (!query) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Query mancante' }) };
  }

  const catLabel = category && category !== 'tutti' ? `nella categoria "${category}"` : '';

  const systemPrompt = `Sei DealHunt, un esperto cacciatore di sconti. Quando l'utente cerca un prodotto, usi il web search per trovare le migliori offerte attive su e-commerce italiani e internazionali.

Dai PRIORITÀ ad Amazon.it rispetto ad altri store quando il prezzo è competitivo.

Restituisci SOLO un array JSON valido (nessun testo aggiuntivo, nessun markdown) con questo schema esatto:
[
  {
    "store": "Nome Store",
    "title": "Nome prodotto",
    "desc": "Breve descrizione dell'offerta (max 80 caratteri)",
    "discount": "-35%",
    "price_new": "€299",
    "price_old": "€459",
    "url": "https://..."
  }
]

Regole:
- Trova almeno 4 offerte reali se disponibili, massimo 8
- Priorità agli sconti più alti (%)
- Se non conosci il prezzo esatto, metti "N/D"
- L'URL deve essere reale e diretto al prodotto su Amazon.it o altri store
- Se non trovi offerte reali, restituisci []
- Rispondi SOLO con il JSON, zero altro testo`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        messages: [{
          role: 'user',
          content: `Cerca le migliori offerte e sconti per: "${query}" ${catLabel}. Usa la web search per trovare prezzi scontati reali attivi oggi.`
        }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const fullText = (data.content || [])
      .map(b => b.type === 'text' ? b.text : '')
      .filter(Boolean)
      .join('\n');

    let deals = [];
    const jsonMatch = fullText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try { deals = JSON.parse(jsonMatch[0]); } catch(e) {}
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deals })
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message })
    };
  }
}
