
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeFile = async (base64Data: string, mimeType: string): Promise<AnalysisResult> => {
  // Always initialize with the exact pattern: new GoogleGenAI({ apiKey: process.env.API_KEY })
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isPdf = mimeType === 'application/pdf';
  const prompt = `Analyze this ${isPdf ? 'PDF document' : 'landing page screenshot'} for typos, spelling errors, grammar mistakes, and punctuation issues. 
  Be extremely precise. Look for errors in headings, subheadings, body text, buttons, and navigation menus.
  Provide an overall quality score out of 100 based on text accuracy.
  ${isPdf ? 'For each error, specify the page number it was found on.' : ''}`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data.split(',')[1] || base64Data,
          },
        },
        { text: prompt }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                originalText: { type: Type.STRING, description: 'The exact text found that contains an error.' },
                correctedText: { type: Type.STRING, description: 'The suggested correction.' },
                context: { type: Type.STRING, description: 'The surrounding text or location context.' },
                errorType: { 
                  type: Type.STRING, 
                  description: 'Category: spelling, grammar, punctuation, typography, or design_consistency.' 
                },
                explanation: { type: Type.STRING, description: 'Why this is an error.' },
                severity: { type: Type.STRING, description: 'high, medium, or low.' },
                page: { type: Type.INTEGER, description: 'The page number where the error was found (starting from 1).' }
              },
              required: ['originalText', 'correctedText', 'errorType', 'severity']
            }
          },
          summary: { type: Type.STRING, description: 'A brief summary of the findings.' },
          overallScore: { type: Type.NUMBER, description: 'A score from 0 to 100 for the page quality.' }
        },
        required: ['errors', 'summary', 'overallScore']
      },
    },
  });

  const resultText = response.text;
  if (!resultText) {
    throw new Error("No response from AI");
  }

  return JSON.parse(resultText) as AnalysisResult;
};
