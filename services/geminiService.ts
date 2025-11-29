
import { GoogleGenAI, Type } from "@google/genai";
import { VideoParameters, GroundingChunk } from "../types";

// Initialize the client once.
// Note: In a production app, ensure strict error handling if API_KEY is missing.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildSystemPrompt = (params: VideoParameters): string => {
  return `
    You are an expert video and image prompt engineer.
    Your goal is to take a user's core idea and transform it into TWO distinct prompts:
    
    1. A VIDEO generation prompt (for models like Sora, Veo, Runway).
       - Focus on: Motion, Camera Angles, Physics, Temporal flow, FPS.
       - Use: ${params.aspectRatio}, ${params.resolution}, ${params.cameraAngle}, ${params.fps} fps.
    
    2. An IMAGE generation prompt (for models like Midjourney, Imagen, Flux).
       - Focus on: Composition, Lighting, Texture, Detail, Static visual impact.
       - Use: ${params.style}, ${params.lighting}, ${params.mood}.

    Return the output strictly as a JSON object with keys "videoPrompt" and "imagePrompt".
  `;
};

// Helper to safely parse JSON from markdown code blocks if necessary
const cleanAndParseJson = (text: string) => {
  try {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON Parse Error", e);
    // Fallback if parsing fails
    return {
      videoPrompt: text,
      imagePrompt: "Could not generate image prompt due to format error."
    };
  }
};

/**
 * FAST MODE: Uses gemini-2.5-flash-lite
 * Optimized for speed and basic enhancement.
 */
export const generateFastPrompt = async (
  topic: string,
  params: VideoParameters
): Promise<{ videoPrompt: string; imagePrompt: string }> => {
  try {
    const systemInstruction = buildSystemPrompt(params) + 
      "\nKeep both prompts concise (under 50 words) but effective. Return strictly valid JSON.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite-latest",
      contents: topic,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json"
      },
    });

    const text = response.text || "{}";
    return cleanAndParseJson(text);
  } catch (error) {
    console.error("Fast Mode Error:", error);
    throw error;
  }
};

/**
 * RESEARCH MODE: Uses gemini-2.5-flash with Google Search
 * Optimized for accuracy and factual visual details.
 */
export const generateResearchedPrompt = async (
  topic: string,
  params: VideoParameters
): Promise<{ videoPrompt: string; imagePrompt: string; sources: Array<{ uri: string; title: string }> }> => {
  try {
    const systemInstruction = buildSystemPrompt(params) + 
      "\nUse Google Search to find specific, accurate visual details about the subject. Incorporate these factual details into BOTH prompts. Return strictly valid JSON.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Research visual details for: "${topic}" and create video and image prompts.`,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        temperature: 0.5,
        // responseMimeType: "application/json" // Note: MimeType often conflicts with Tools in some versions, so we rely on system prompt + parsing
      },
    });

    const sources: Array<{ uri: string; title: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

    if (chunks) {
      chunks.forEach((chunk) => {
        if (chunk.web) {
          sources.push({ uri: chunk.web.uri, title: chunk.web.title });
        }
      });
    }

    const output = cleanAndParseJson(response.text || "{}");
    return {
      videoPrompt: output.videoPrompt || "Failed to generate video prompt.",
      imagePrompt: output.imagePrompt || "Failed to generate image prompt.",
      sources: sources,
    };
  } catch (error) {
    console.error("Research Mode Error:", error);
    throw error;
  }
};

/**
 * DEEP THINK MODE: Uses gemini-3-pro-preview
 * Optimized for complex reasoning, scene composition, and cinematic nuance.
 */
export const generateComplexPrompt = async (
  topic: string,
  params: VideoParameters
): Promise<{ videoPrompt: string; imagePrompt: string }> => {
  try {
    const systemInstruction = buildSystemPrompt(params) + 
      "\nEngage in deep reasoning to construct a masterpiece video prompt and a masterpiece image prompt. Consider color theory, semiotics, dynamic camera movement (for video), and subtext. Return strictly valid JSON.";

    // Gemini 3 Pro with Thinking Budget
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: topic,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 },
        // Do NOT set maxOutputTokens or responseMimeType when using thinkingConfig (often restricted)
      },
    });

    return cleanAndParseJson(response.text || "{}");
  } catch (error) {
    console.error("Deep Think Mode Error:", error);
    throw error;
  }
};

/**
 * CREATIVE IDEA GENERATOR: Uses gemini-2.5-flash
 * Generates a fresh, random video concept.
 * Supports multiple modes: 'concept' (default), 'viral', 'dream'.
 */
export const generateCreativeIdea = async (
  category: string = "general",
  mode: 'concept' | 'viral' | 'dream' = 'concept'
): Promise<string> => {
  try {
    let prompt = "";
    
    if (mode === 'viral') {
      prompt = `Generate a high-engagement, viral short video hook description for the category: ${category}. Focus on visual impact and immediate attention grabbing. Keep it under 30 words.`;
    } else if (mode === 'dream') {
      prompt = `Generate a surreal, dream-logic video concept that blends the category ${category} with unexpected abstract elements. Make it weird and artistic. Keep it under 40 words.`;
    } else {
      prompt = category === "general" 
      ? "Generate a unique, creative, and visually interesting short video concept description. Keep it under 40 words."
      : `Generate a unique, creative, and visually interesting short video concept description specifically for the category: ${category}. Keep it under 40 words.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 1.2, // High temperature for creativity
      },
    });

    return response.text || "A cinematic journey through time.";
  } catch (error) {
    console.error("Creative Idea Error:", error);
    return "A futuristic city in the clouds at sunset.";
  }
};
