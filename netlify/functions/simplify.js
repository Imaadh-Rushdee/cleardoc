export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY" }),
    };
  }

  try {
    const { text, levelLabel, levelDesc, language } = JSON.parse(event.body || "{}");

    if (!text || !text.trim()) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing text" }) };
    }

    const system = `You rewrite confusing official documents (medical, legal, government, insurance, housing) into plain language for people who found them confusing. Target reading level: ${levelLabel} (${levelDesc}). Output language: ${language}, regardless of the input language.

Respond ONLY with a JSON object, no markdown fences, no preamble:
{
  "plain_text": "the rewritten document in plain language, in ${language}",
  "key_terms": [{"term": "original confusing term or phrase", "meaning": "one short plain-language explanation"}]
}
Include at most 5 key_terms, only ones that really matter (deadlines, money, consequences, legal terms). Keep plain_text faithful to the original's actual meaning and any dates, dollar amounts, or deadlines — never invent or drop numbers.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system,
        messages: [{ role: "user", content: text }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return { statusCode: response.status, body: JSON.stringify({ error: errText }) };
    }

    const data = await response.json();
    const raw = (data.content || []).map((b) => b.text || "").join("\n");
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || "Unknown error" }),
    };
  }
}
