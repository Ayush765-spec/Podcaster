
import { GoogleGenAI, Modality } from '@google/genai';
import { Voice } from '../types';

export const generatePodcastAudio = async (script: string, voice: Voice): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    
    // Gemini TTS has an input character limit.
    const MAX_CHARS = 5000;
    if (script.length > MAX_CHARS) {
      throw new Error(`Script is too long (${script.length} characters). Please shorten it to ${MAX_CHARS} characters or less.`);
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: script }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voice },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("Audio data not found in Gemini API response.");
    }

    return base64Audio;
  } catch (error) {
    console.error("Error generating podcast audio:", error);
    // If it's our custom error, re-throw it to be displayed to the user.
    if (error instanceof Error && error.message.startsWith('Script is too long')) {
        throw error;
    }
    // For other errors, provide a more helpful message.
    throw new Error("Failed to generate podcast audio. The script might be too long or there could be an issue with the API key.");
  }
};

export const generateScriptFromPrompt = async (prompt: string): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            systemInstruction: "You are a creative assistant that writes engaging and well-structured podcast scripts based on a given topic. The script should be conversational and easy to read aloud. IMPORTANT: The total length of the script must not exceed 4500 characters.",
        },
    });

    const script = response.text;
    if (!script) {
        throw new Error("Failed to generate a script from the prompt.");
    }
    return script;

  } catch (error) {
    console.error("Error generating podcast script:", error);
    throw new Error("Failed to generate podcast script. Please check your prompt and API key.");
  }
};
