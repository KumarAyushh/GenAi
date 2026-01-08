import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq();


//step 1 : Create JS functions for each tool

//crypto currency tool
async function cryptoCurrency({coin, curr})
{
    console.log("Function calling");
    const currency = curr ?? "inr";
    const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=${currency}
`)
   const data = await response.json();
   return data;
}

//cryptoCurrency({coin: "bitcoin"}).then(data => console.log(data));

//weather tool
async function getWeather({city})
{
    console.log("Function calling");
    const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=0ebfd4a3d7c74b878b3100506252012&q=${city}&aqi=no`);
    const data = await response.json();
    return data;
}
//getWeather({city: "London"}).then(data => console.log(data));


// Step 2: Create a Map (Connects AI names to your JS functions)
const availableFunctions = {
    cryptoCurrency: cryptoCurrency,
    getWeather: getWeather
};

const tools = [
  {
    type: "function",
    function: {
      name: "cryptoCurrency",
      description: "We can give you the current price or other information about a cypto currency.",
      parameters: {
        type: "object",
        properties: {
          coin: { type: "string", description: "The coin name, e.g. bitcoin,ethereum etc." },
          curr: { type: "string", description: "The currency to get the value in, e.g. inr, usd etc, if nothing mentioned then default currency for answer should be inr" } 
        },
        required: ["coin", "curr"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getWeather",
      description: "Get the current weather for a specific city.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "The city name, e.g. San Francisco, Mumbai etc." }
        },
        required: ["city"],
      },
    },
  },
];

const History = [];

async function main() {

    //step 3 : Set up initial conversation context
    const initialMessages = [
        {
            role: "system",
            content: "You are a helpful assistant that helps users to get information about crypto currency prices and weather information by using the appropriate tools.",
        },
      {
        role: "user",
        content: "kya haal hai bhai mujhe etherum ka price aur delhi ka weather bataao aur also tell me about aqi of delhi is it good",
      },
    ];

    //Adding messages to history
   History.push(...initialMessages);
    console.log(History)

    //Step 4 : first call -asking LLM what to do
   const response =  await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: History,
    tools: tools,        // Pass the whole array here
    tool_choice: "auto" , // This tells the AI to choose the right tools automatically
    
  });
  
  const responseMessageFirst = response.choices[0].message;
  History.push(responseMessageFirst);
   
  const toolCalls = responseMessageFirst.tool_calls;
  for (const toolCall of toolCalls) {
  const result = await executeToolCall(toolCall);

  History.push({
    role: "tool",
    tool_call_id: toolCall.id,
    name: toolCall.function.name,
    content: String(result),
  });
}
  const final = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: History,
  //console.log(JSON.stringify(response, null, 2));
//  console.log(response.choices[0]?.message?.content);
});

console.log(final.choices[0]?.message?.content);
}
main();

async function executeToolCall(toolCall) {
  /**
   * Parse and execute a single tool call
   */
  console.log("Executing tool call:", toolCall);

  // Map of available functions
  const functionName = toolCall.function.name;
  const functionToCall = availableFunctions[functionName];
  const functionArgs = JSON.parse(toolCall.function.arguments); //You parse because Groq speaks in JSON strings, but JavaScript speaks in Objects. JSON.parse is the "translator" between the two.

  // Call the function with unpacked arguments
  const data =  await functionToCall(functionArgs);
  return data;
  };

