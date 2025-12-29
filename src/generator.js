import OpenAI from "openai";
import { config } from './config.js';

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: config.hfToken,
});

export async function generateUniversalDoc(fileName, content) {
    const prompt = `You are an AI Documentation Product. Analyze this file from a repository.
    
    FILE: ${fileName}
    CONTENT:
    ${content}
    
    Provide a professional Markdown documentation including:
    1. **Overview**: Role of this file in the architecture.
    2. **Detailed Breakdown**: Logic, configurations, or parameters.
    3. **Integrations**: Interactions with other system components.`;

    try {
        const response = await client.chat.completions.create({
            model: "openai/gpt-oss-safeguard-20b:groq",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.2,
        });
        return response.choices[0].message.content;
    } catch (error) {
        return `## ${fileName}\n*AI was unable to parse this file.*`;
    }
}