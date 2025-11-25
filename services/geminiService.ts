import { GoogleGenAI } from "@google/genai";
import { CharacterType } from "../types";

// Initialize Gemini
// Note: In a real production app, ensure this is behind a proxy if you want to hide the key totally, 
// but for this Vercel deployment structure, using process.env.API_KEY is standard.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getCharacterMessage = async (
  character: CharacterType,
  childName: string,
  context: 'WELCOME' | 'CORRECT' | 'MISTAKE' | 'LEVEL_UP',
  details?: string
): Promise<string> => {
  
  if (!process.env.API_KEY) {
    // Fallback if no API key is set
    return "Ciao! Sei fortissimo!";
  }

  const modelName = 'gemini-2.5-flash';

  let prompt = "";

  switch (context) {
    case 'WELCOME':
      prompt = `Sei ${character}. Parla direttamente a un bambino di nome ${childName} (7-9 anni). 
      Dagli il benvenuto nella tua squadra per imparare le tabelline. Sii breve (max 2 frasi), entusiasta e usa il tono tipico del tuo personaggio.`;
      break;
    case 'CORRECT':
      prompt = `Sei ${character}. Il bambino ${childName} ha appena risposto correttamente! 
      Dagli un complimento velocissimo ed energico (max 10 parole). Tono del personaggio.`;
      break;
    case 'MISTAKE':
      prompt = `Sei ${character}. Il bambino ${childName} ha sbagliato la tabellina ${details}. 
      Incoraggialo gentilmente a non mollare e riprovare. Sii breve e positivo (max 1 frase).`;
      break;
    case 'LEVEL_UP':
      prompt = `Sei ${character}. ${childName} ha completato il livello! 
      Festeggia alla grande con il tuo stile unico. (max 2 frasi).`;
      break;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini Error:", error);
    // Safe fallbacks to avoid breaking UI
    if (context === 'WELCOME') return `Benvenuto ${childName}! Iniziamo l'avventura!`;
    if (context === 'CORRECT') return "Grande! Continua così!";
    if (context === 'MISTAKE') return "Non preoccuparti, riprova!";
    if (context === 'LEVEL_UP') return "Livello completato! Sei un campione!";
    return "";
  }
};
