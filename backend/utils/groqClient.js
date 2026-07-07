// Thin client for calling the Groq (console.groq.com) chat completions API.
// Groq offers a genuinely free tier (no billing card required) and is
// OpenAI-compatible. Requires GROQ_API_KEY to be set in .env.
//
// Note: Groq (fast-inference company, console.groq.com) is a different
// company from xAI's Grok model (console.x.ai) -- easy to mix up given
// the near-identical names, but they use different API keys/endpoints.
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Sends a prompt to Groq and returns the raw text response.
 * Throws if the API key is missing or the request fails, so callers
 * can fall back to the local weighted-scoring engine.
 */
export const askGroq = async ({ systemPrompt, userPrompt, model = "llama-3.3-70b-versatile" }) => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
};
