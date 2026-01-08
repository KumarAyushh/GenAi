const vscode = require('vscode');
const path = require('path');
const fs = require('fs');
const { CodeReviewerAgent } = require('./agent');

class ChatViewProvider {
    static viewType = 'codeReviewer.chatView';

    constructor(extensionUri, context) {
        this._extensionUri = extensionUri;
        this._context = context;
        this._agent = null;
    }

    resolveWebviewView(webviewView, context, _token) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                this._extensionUri
            ]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Handle messages from the webview
        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'userMessage':
                    await this._handleUserMessage(data.text);
                    break;
                case 'saveApiKey':
                     await this._context.secrets.store('gemini_api_key', data.key);
                     this._view.webview.postMessage({ type: 'systemMessage', text: 'API Key saved successfully! You can now start chatting.' });
                     break;
            }
        });
    }

    async _handleUserMessage(text) {
        // Echo user message (handled by UI generally, but good for debug)
        // this._view.webview.postMessage({ type: 'userMessage', text: text });

        // Check API Key
        const apiKey = await this._context.secrets.get('gemini_api_key');
        if (!apiKey) {
            this._view.webview.postMessage({ type: 'requestApiKey' });
            return;
        }

        // Initialize Agent if needed
        if (!this._agent) {
             this._agent = new CodeReviewerAgent(apiKey);
        }

        // Identify Workspace
        let workspacePath = '';
        if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            workspacePath = vscode.workspace.workspaceFolders[0].uri.fsPath;
        } else {
             this._view.webview.postMessage({ type: 'aiResponse', text: 'Please open a folder first.' });
             return;
        }

        // Run Agent with Streaming/Callback Integration
        try {
            this._view.webview.postMessage({ type: 'aiThinking', active: true });
            
            // We need to adapt the agent to handle single-turn or multi-turn chat
            // For now, let's treat the message as input to the agent's run loop or a direct chat
            // Since the Agent is designed as a "Goal seeker", we might want to restart it or pass the message as context.
            // Simplified: We will instantiate a NEW agent run for "Review" requests, or just chat for others.
            // For the Hackathon, let's assume the user is chatting with the Reviewer.
            
            await this._agent.chat(text, workspacePath, async (responseChunk) => {
                 this._view.webview.postMessage({ type: 'aiResponse', text: responseChunk });
            }, async (question) => {
                // Handle Confirmation Request from Agent
                // This is tricky because it awaits. We need to send a message to UI and wait for a response.
                 return await this._askUserInWebview(question);
            });

        } catch (error) {
            this._view.webview.postMessage({ type: 'aiResponse', text: 'Error: ' + error.message });
        } finally {
            this._view.webview.postMessage({ type: 'aiThinking', active: false });
        }
    }

    // Helper to ask user via Webview (Async wait)
    async _askUserInWebview(question) {
        return new Promise(resolve => {
            this._view.webview.postMessage({ type: 'confirmationRequest', text: question });
            
            // Listener for one-time response
            const disposable = this._view.webview.onDidReceiveMessage(data => {
                if (data.type === 'confirmationResponse') {
                    disposable.dispose();
                    resolve(data.answer); // true or false
                }
            });
        });
    }

    _getHtmlForWebview(webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'main.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'style.css')); // We will create this
        const fontAwesomeUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'font-awesome', 'css', 'all.min.css')); // Optional

        const nonce = getNonce();

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; font-src ${webview.cspSource};">
            <link href="${styleUri}" rel="stylesheet">
            <title>AI Code Reviewer</title>
        </head>
        <body>
            <div id="chat-container">
                <div class="message system">
                    <div class="avatar">🤖</div>
                    <div class="content">Hello! I'm your AI Code Reviewer. Set your Gemini API Key to start.</div>
                </div>
            </div>
            
            <div id="api-key-container" style="display: none;">
                <input type="password" id="api-key-input" placeholder="Enter Gemini API Key">
                <button id="save-api-key-btn">Save Key</button>
            </div>

            <div id="input-area">
                <textarea id="message-input" placeholder="Ask to review code or find bugs..."></textarea>
                <button id="send-btn">➤</button>
            </div>

            <script nonce="${nonce}" src="${scriptUri}"></script>
        </body>
        </html>`;
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}

module.exports = { ChatViewProvider };
