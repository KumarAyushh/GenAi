import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

/*If you set your API key as the environment variable GEMINI_API_KEY, 
it will be picked up automatically by the client when using the Gemini API libraries. 
Otherwise you will need to pass your API key as an argument when initializing the client.*/
const ai = new GoogleGenAI({});

async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: `The current user name is Kumar Ayush, his age is 22 years and today's date is ${new Date()}.`,
    },
    contents: "What is current date?",
  });
  console.log(response.text);
}

await main();