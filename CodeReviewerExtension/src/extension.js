const vscode = require('vscode');
const { ChatViewProvider } = require('./ChatViewProvider');

function activate(context) {
    console.log('Congratulations, your extension "code-reviewer-ai" is now active!');

    // Register Webview View Provider
    const provider = new ChatViewProvider(context.extensionUri, context);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(ChatViewProvider.viewType, provider)
    );

    // Register Command to Open Settings for API Key
    context.subscriptions.push(
        vscode.commands.registerCommand('codeReviewer.addApiKey', async () => {
            const key = await vscode.window.showInputBox({
                prompt: 'Enter your Gemini API Key',
                password: true,
                ignoreFocusOut: true
            });
            if (key) {
                await context.secrets.store('gemini_api_key', key);
                vscode.window.showInformationMessage('API Key saved securely.');
                // Notify provider (optional, but good practice if it needs to reload)
            }
        })
    );
}

function deactivate() { }

module.exports = {
    activate,
    deactivate
};
