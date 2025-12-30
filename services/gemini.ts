import { GoogleGenAI, Type } from "@google/genai";
import { Post } from "../types";

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

export const generatePostIdeas = async (
  topic: string,
  startDate: string,
  count: number = 5
): Promise<Post[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    You are a professional social media manager specializing in X (Twitter).
    Your goal is to create engaging, concise, and high-quality posts.
    Return the response as a JSON array of objects.
    Each object must have a 'content' field and a 'date' field.
    The content must be under 140 characters, suitable for Japanese X users.
    The dates should start from ${startDate} and increment daily.
  `;

  const prompt = `
    Create ${count} distinct X posts about the following topic: "${topic}".
    Ensure the tone is natural and engaging. 
    Strictly follow the requested JSON schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              content: {
                type: Type.STRING,
                description: "The text content of the post, optimized for X."
              },
              date: {
                type: Type.STRING,
                description: "The scheduled date for the post in YYYY-MM-DD format."
              }
            },
            required: ["content", "date"]
          }
        }
      }
    });

    const rawData = response.text;
    if (!rawData) throw new Error("No data returned from Gemini");

    const parsedData = JSON.parse(rawData) as { content: string; date: string }[];

    return parsedData.map(item => ({
      id: generateId(),
      content: item.content,
      date: item.date,
      status: 'draft',
      createdAt: Date.now()
    }));

  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};

export const parseRawTextToPosts = async (rawText: string): Promise<Post[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const systemInstruction = `
        You are a data parser. The user will provide unstructured text containing dates and post ideas.
        Extract them into a structured JSON array.
        If a year is missing, assume the current year.
        Format dates as YYYY-MM-DD.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Parse this list of posts: \n\n${rawText}`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            content: { type: Type.STRING },
                            date: { type: Type.STRING }
                        },
                        required: ["content", "date"]
                    }
                }
            }
        });

        const rawData = response.text;
        if (!rawData) return [];

        const parsedData = JSON.parse(rawData) as { content: string; date: string }[];

        return parsedData.map(item => ({
            id: generateId(),
            content: item.content,
            date: item.date,
            status: 'draft',
            createdAt: Date.now()
        }));
    } catch (error) {
        console.error("Gemini parsing error:", error);
        throw error;
    }
};
