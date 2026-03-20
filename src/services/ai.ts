import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function askAgent(history: { role: 'user' | 'agent', content: string }[]) {
  const contents = history.map(msg => ({
    role: msg.role === 'agent' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: contents,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: "You are an advanced, agentic AI assistant. You have access to Google Search to find real-time information. When a user asks a question, search the web to find the most accurate, up-to-date, and relevant information. Synthesize the results into a clear, concise, and well-structured response. Use markdown for formatting. Always rely on the search results for factual claims.",
    },
  });

  const text = response.text;
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  
  const sources = chunks?.map(chunk => chunk.web).filter(Boolean) || [];

  // Deduplicate sources by URI
  const uniqueSources = Array.from(new Map(sources.map(item => [item?.uri, item])).values());

  return { text, sources: uniqueSources as { uri: string; title: string }[] };
}
