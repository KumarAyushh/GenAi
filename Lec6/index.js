import Groq from "groq-sdk";
import {exec} from "child_process";
import util from "util";
import dotenv from "dotenv";

dotenv.config();

//configure the client
const groq = new Groq();

const execute = util.promisify(exec);

export async function main() {
  const completion = await getGroqChatCompletion();
  console.log(completion.choices[0]?.message?.content || "");
}

export const getGroqChatCompletion = async () => {
  return groq.chat.completions.create({
    messages: [
      // Set an optional system message. This sets the behavior of the
      // assistant and can be used to provide specific instructions for
      // how it should behave throughout the conversation.
      {
        role: "system",
        content: "You are a helpful assistant.",
      },
      // Set a user message for the assistant to respond to.
      {
        role: "user",
        content: "Explain the importance of fast language models in strictly under 30 words",
      },
    ],
    model: "openai/gpt-oss-20b",
  });
};

main();

//tool

async function executeToolCall({command})
{   
    try 
    {
        const {stdout, stderr} = await execute(command);
        if(stderr)
        {
            return `Error: ${stderr}`;
        }
        return `Success: ${stdout}`;
    }
    catch(err)
    {
        return `Error: ${err}`
    }
}