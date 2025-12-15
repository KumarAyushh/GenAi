import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({});

async function main() {
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    history: [],
    config: {
      systemInstruction: `The current user name is Kumar Ayush, his age is 22 years and today's date is ${new Date()}.`,
    },
  });

  while (true) {
    const question = readlineSync.question("Ask me a question: ")

    if(question === "exit" || question === "quit"){
      console.log("Exiting the chat. Goodbye!");
      break;
    }
    const response = await chat.sendMessage({
        message: question,

    })
    console.log("Chat response:", response.text);
//   const response1 = await chat.sendMessage({
//     message: "What is an array in 10 words?",
//   });
//   console.log("Chat response 1:", response1.text);
}
}
await main();