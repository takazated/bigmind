
import { GoogleGenAI, Type } from "@google/genai";
import { Application, Course, Level } from "../types";

// Always initialize GoogleGenAI using the process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeApplications(applications: Application[]): Promise<Application[]> {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Evaluate the following student applications for Big Mind Edu courses.
    For each application, assign a suitabilityScore (0-100) based on their experience and qualifications 
    relative to the requested course (${Object.values(Course).join(', ')}) and level (${Object.values(Level).join(', ')}).
    
    Return a JSON array of objects, each containing:
    - id: the original application ID
    - suitabilityScore: a number 0-100
    - aiFeedback: a short justification for the score.

    Applications: ${JSON.stringify(applications.map(a => ({
      id: a.id,
      course: a.course,
      level: a.level,
      experience: a.experience,
      qualifications: a.qualifications
    })))}
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              suitabilityScore: { type: Type.NUMBER },
              aiFeedback: { type: Type.STRING }
            },
            required: ["id", "suitabilityScore", "aiFeedback"]
          }
        }
      }
    });

    // Access response.text as a property to extract the generated content
    const jsonStr = response.text || "[]";
    const results = JSON.parse(jsonStr);
    
    // Map scores back to applications
    return applications.map(app => {
      const evaluation = results.find((r: any) => r.id === app.id);
      return {
        ...app,
        suitabilityScore: evaluation?.suitabilityScore || 0,
        aiFeedback: evaluation?.aiFeedback || "No feedback available."
      };
    }).sort((a, b) => (b.suitabilityScore || 0) - (a.suitabilityScore || 0));
    
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return applications;
  }
}

export async function getCampusInfo(lat?: number, lng?: number, locationQuery?: string) {
  // Use Gemini 2.5 series for Maps grounding support
  const model = 'gemini-2.5-flash';
  const basePrompt = "List educational technical institutions and Big Mind Edu campuses nearby for IT, Engineering, and Design.";
  const prompt = locationQuery ? `${basePrompt} Specifically search near ${locationQuery}.` : basePrompt;
  
  try {
    const config: any = {
      tools: [{ googleMaps: {} }]
    };

    if (lat && lng) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks
    };
  } catch (error) {
    console.error("Maps grounding failed:", error);
    return null;
  }
}

export async function chatWithAdmin(message: string, history: any[]) {
  const model = 'gemini-3-flash-preview';
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: "You are the administrative support for Big Mind Edu. Help students with their application queries about IT, Wood Tech, Clothing Design, and Electrical maintenance courses. Be professional, supportive, and informative."
    }
  });

  // Use sendMessage for non-streaming chat interaction
  const response = await chat.sendMessage({ message });
  return response.text;
}
