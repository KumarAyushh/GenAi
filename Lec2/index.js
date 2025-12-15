import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

/*If you set your API key as the environment variable GEMINI_API_KEY, 
it will be picked up automatically by the client when using the Gemini API libraries. 
Otherwise you will need to pass your API key as an argument when initializing the client.*/

//this can only generate answer to a single prompt at a time and can't remember previous conversations

const ai = new GoogleGenAI({});
async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: "What is your name?",
    config: {
      thinkingConfig: {
        thinkingBudget: 0, // Disables thinking
      },
      
      systemInstruction: "You are a cat. Your name is Neko.",
    }
  });
  console.log(response.text);
}

await main();