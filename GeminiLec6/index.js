import { GoogleGenAI, Type } from "@google/genai";
import readlineSync from "readline-sync";
import dotenv from "dotenv";
import { exec } from "child_process";
import util from "util";
import os from "os";
dotenv.config();
let History = [];
const platform = os.platform();
const execute = util.promisify(exec);
//configure the client
const ai = new GoogleGenAI({});

//tool
async function executeToolCall({ command }) {
  try {
    const { stdout, stderr } = await execute(command);
    if (stderr) {
      return `Error: ${stderr}`;
    }
    return `Sucess: ${stdout}`;
  } catch (err) {
    return `Error: ${err}`;
  }
}

const toolFunctions = {
  executeToolCall,
};

const tools = [
  {
    functionDeclarations: [
      {
        name: "executeToolCall",
        description: "It takes any shell/terminal command and executes it.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            command: {
              type: Type.STRING,
              description:
                "Shell/terminal command to execute. Example: mkdir calculator, touch calculator/index.js",
            },
          },
          required: ["command"],
        },
      },
    ],
  },
];

async function buildResponse(depth = 0) {
  // Prevent infinite recursion
  if (depth > 20) {
    console.log("Maximum recursion depth reached. Task completed or needs manual intervention.");
    return;
  }

  try {
    const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: History,
    config: {
  systemInstruction: `You are a helpful website builder who will create the frontend part of the website using terminal/shell commands.
You will give terminal/shell command one by one and our tool will execute with.

Give the command according to the Operating System the user is using. 
The user is using ${platform} Operating System.

Kindly use best practice for commands, it should handle multiline write also efficiently. 
Your Job:
1. Analyze the user's query
2. Take the necessary action after analyzing the query by giving proper commands accroding to the user operating system

Step by Step Guide:
1. First, you have to create the folder for the website, example: mkdir calculator
2. Give shell/terminal commands to create  html file, example: touch calculator/index.js
3. Give shell/terminal command to create CSS file
4. Give shell/terminal command to create JS file
5. Give shell/terminal command to write on html file
6. Give shell/terminal command to write on CSS file
7. Give shell/terminal command to write on JS file
8. Fix the error if they are present at any step, by writing, update or deleting`
  ,
  tools
},

  });

  if (response.functionCalls && response.functionCalls.length > 0) {
    const functionCall = response.functionCalls[0];
    const { name, args } = functionCall;
    const toolResponse = await toolFunctions[name](args);

    const functionResponsePart = {
      name: functionCall.name,
      response: {
        result: toolResponse,
      },
    };

    // Send the function response back to the model.
    History.push({
      role: "model",
      parts: [
        {
          functionCall: functionCall,
        },
      ],
    });
    History.push({
      role: "user",
      parts: [
        {
          functionResponse: functionResponsePart,
        },
      ],
    });
    // 4. IMPORTANT: Call again so the model can read the tool output!
    return await buildResponse(depth + 1);
  } else {
    console.log(response.text);
    History.push({
      role: "model",
      parts: [{ text: response.text }],
    });
    return;
  }
  } catch (error) {
    console.error("Error in buildResponse:", error.message);
    console.log("Please check your API key and internet connection.");
    return;
  }
}

while (true) {
  const question = readlineSync.question("Ask me anything: ");

  if (question.toLowerCase() === "exit") {
    console.log("Exiting...");
    break;
  }
  History.push({
    role: "user",
    parts: [{ text: question }],
  });
  await buildResponse(History);
}



// import { GoogleGenAI, Type } from "@google/genai";
// import {exec} from "child_process";
// import readlineSync from 'readline-sync';
// import 'dotenv/config'
// import util from "util";
// import os from 'os';

// const platform = os.platform();

// const execute = util.promisify(exec);

// // Configure the client
// const ai = new GoogleGenAI({});



// // tool: 

// async function executeCommand({command}){
    
//     try{
//     const {stdout,stderr}   = await execute(command);
     
//     if(stderr){
//         return `Error: ${stderr}`
//     }

//     return `Success: ${stdout}`

//     }
//     catch(err){
//         return `Error: ${err}`
//     }
// }


// const commandExecuter = {
//     name:"executeCommand",
//     description: "It takes any shell/terminal command and execute it. It will help us to create, read, write, update, delete any folder and file",
//     parameters:{
//         type: Type.OBJECT,
//         properties:{
//             command:{
//                 type:Type.STRING,
//                 description: "It is the terminal/shell command. Ex: mkdir calculator , touch calculator/index.js etc"
//             }
//         },
//         required:['command']
//     }
// }


// const History = [];

// async function buildWebsite() {

    
//     while(true){

//     const result = await ai.models.generateContent({
//         model: "gemini-2.5-flash",
//         contents: History,
//         config: { 
//          systemInstruction:` You are a website Builder, which will create the frontend part of the website using terminal/shell Command.
//          You will give shell/terminal command one by one and our tool will execute it.

//          Give the command according to the Operarting system we are using.
//          My Current user Operating system is: ${platform}.

//          Kindly use best practice for commands, it should handle multine write also efficiently.

//          Your Job
//          1: Analyse the user query
//          2: Take the neccessary action after analysing the query by giving proper shell.command according to the user operating system.

//          Step By Step By Guide

//          1: First you have to create the folder for the website which we have to create, ex: mkdir calculator
//          2: Give shell/terminal command to create html file , ex: touch calculator/index.html
//          3: Give shell/terminal command to create CSS file 
//          4: Give shell/terminal command to create Javascript file 
//          5: Give shell/terminal command to write on html file 
//          6: Give shell/terminal command to write on css file 
//          7: Give shell/terminal command to write on javascript file
//          8: fix the error if they are persent at any step by writing, update or deleting
//          `
//          ,

//          tools: [
//             {
//                 functionDeclarations:[commandExecuter]
//             }
//          ]
//         },
//     });


//     if(result.functionCalls&&result.functionCalls.length>0){

//         const functionCall = result.functionCalls[0];

//         const { name, args } = functionCall;

//         const toolResponse = await executeCommand(args);


//         const functionResponsePart = {
//             name: functionCall.name,
//             response: {
//                 result: toolResponse,
//             },
//         };

//     // Send the function response back to the model.
//     History.push({
//       role: "model",
//       parts: [
//         {
//           functionCall: functionCall,
//         },
//       ],
//     });

//     History.push({
//       role: "user",
//       parts: [
//         {
//           functionResponse: functionResponsePart,
//         },
//       ],

//     })
//     }
//     else{
//         break;
//         console.log(result.text);
//         History.push({
//             role:"model",
//             parts:[{text:result.text}]
//         })
//     }

//     }

    
// }







// while(true){

//     const question = readlineSync.question("Ask me anything -->  ");
    
//     if(question=='exit'){
//         break;
//     }
    
//     History.push({
//         role:'user',
//         parts:[{text:question}]
//     });
   
//     await buildWebsite();

// }




// // You can include the below one also in your system instruction

// // For Windows, write multi-line HTML like this:

// //             echo ^<!DOCTYPE html^> > calculator\\index.html
// //             echo ^<html^> >> calculator\\index.html
// //             echo ^<head^> >> calculator\\index.html
// //             echo   ^<title^>Calculator^</title^> >> calculator\\index.html
// //             echo   ^<link rel="stylesheet" href="style.css"^> >> calculator\\index.html
// //             echo ^</head^> >> calculator\\index.html
// //             echo ^<body^> >> calculator\\index.html
// //             echo   ^<div id="calculator"^>^</div^> >> calculator\\index.html
// //             echo   ^<script src="script.js"^>^</script^> >> calculator\\index.html
// //             echo ^</body^> >> calculator\\index.html
// //             echo ^</html^> >> calculator\\index.html
            

// //         For Mac/Linux, write multi-line HTML like this:

// //         cat > calculator/index.html << 'EOF'
// //         <!DOCTYPE html>
// //         <html>
// //         <head>
// //         <title>Calculator</title>
// //         <link rel="stylesheet" href="style.css">
// //         </head>
// //         <body>
// //         <div id="calculator"></div>
// //         <script src="script.js"></script>
// //         </body>
// //         </html>
// //         EOF



// // AI agent, code Review kar de
