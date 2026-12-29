// HTML structure setup
document.body.innerHTML = `
  <div style="display: flex; height: 100vh; font-family: sans-serif; margin: 0; background: #1e1e1e; color: #fff;">
    <div style="flex: 1; display: flex; flex-direction: column; border-right: 1px solid #333;">
      <div style="background: #252526; padding: 8px; font-weight: bold; font-size: 14px;">HTML</div>
      <textarea id="html-code" style="flex: 1; background: #1e1e1e; color: #d4d4d4; border: none; padding: 10px; resize: none; font-family: monospace; outline: none;"></textarea>
      
      <div style="background: #252526; padding: 8px; font-weight: bold; font-size: 14px; border-top: 1px solid #333;">CSS</div>
      <textarea id="css-code" style="flex: 1; background: #1e1e1e; color: #d4d4d4; border: none; padding: 10px; resize: none; font-family: monospace; outline: none;"></textarea>
      
      <div style="background: #252526; padding: 8px; font-weight: bold; font-size: 14px; border-top: 1px solid #333;">JavaScript</div>
      <textarea id="js-code" style="flex: 1; background: #1e1e1e; color: #d4d4d4; border: none; padding: 10px; resize: none; font-family: monospace; outline: none;"></textarea>
    </div>
    
    <div style="flex: 1; display: flex; flex-direction: column; background: #fff;">
      <div style="background: #f3f3f3; padding: 8px; font-weight: bold; font-size: 14px; color: #333; border-bottom: 1px solid #ccc;">Output</div>
      <iframe id="output-preview" style="flex: 1; border: none; width: 100%; height: 100%;"></iframe>
    </div>
  </div>
`;

// Element References
const htmlInput = document.getElementById('html-code') as HTMLTextAreaElement;
const cssInput = document.getElementById('css-code') as HTMLTextAreaElement;
const jsInput = document.getElementById('js-code') as HTMLTextAreaElement;
const previewFrame = document.getElementById('output-preview') as HTMLIFrameElement;

// Default Starter Code
htmlInput.value = '<h1>Hello World</h1>\n<p>Start typing your code...</p>';
cssInput.value = 'h1 { color: #007acc; }\np { font-size: 16px; }';
jsInput.value = 'console.log("Compiler active!");';

// Compilation Function
function compileCode(): void {
  const html = htmlInput.value;
  const css = cssInput.value;
  const js = jsInput.value;

  const combinedOutput = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>${css}</style>
    </head>
    <body>
      ${html}
      <script>
        try {
          ${js}
        } catch (error) {
          console.error(error);
        }
      </script>
    </body>
    </html>
  `;

  const frameDoc = previewFrame.contentDocument || previewFrame.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(combinedOutput);
    frameDoc.close();
  }
}

// Event Listeners for Live Compilation
htmlInput.addEventListener('input', compileCode);
cssInput.addEventListener('input', compileCode);
jsInput.addEventListener('input', compileCode);

// Initial Load Render
compileCode();
