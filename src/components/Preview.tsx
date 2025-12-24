import { useState, useEffect, useRef } from 'react';
import { Monitor, Smartphone, RefreshCw, Copy, CheckCircle } from 'lucide-react';

interface PreviewProps {
  htmlContent: string;
}

export function Preview({ htmlContent }: PreviewProps) {
  const [copied, setCopied] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const extractAppCode = (html: string): string => {
    const babelScriptMatch = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
    let code = babelScriptMatch ? babelScriptMatch[1].trim() : html.trim();

    if (!code || code.length < 10) {
      return `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; font-family: system-ui, -apple-system, sans-serif;">
          <div style="text-align: center; max-width: 500px; color: white;">
            <div style="width: 80px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 24px; margin: 0 auto 24px; display: flex; align-items: center; justify-content: center; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
              <svg style="width: 40px; height: 40px; color: white;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 1rem;">Ready to Generate</h1>
            <p style="font-size: 1.125rem; opacity: 0.9; margin-bottom: 0.5rem;">Enter a prompt to create your app</p>
            <p style="font-size: 0.875rem; opacity: 0.7;">React + Tailwind + Lucide</p>
          </div>
        </div>
      `;
    }

    return code;
  };

  const createFullHTML = (appCode: string): string => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <script>window.tailwind = { config: {} };</script>
  <script src="https://cdn.tailwindcss.com" crossorigin></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js" crossorigin></script>
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
  <script>
    window.tailwind.config = {
      theme: {
        extend: {
          animation: {
            'fade-in': 'fadeIn 0.6s ease-out',
            'slide-up': 'slideUp 0.5s ease-out',
            'slide-down': 'slideDown 0.5s ease-out',
            'scale-in': 'scaleIn 0.3s ease-out',
            'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          },
          keyframes: {
            fadeIn: {
              '0%': { opacity: '0' },
              '100%': { opacity: '1' }
            },
            slideUp: {
              '0%': { opacity: '0', transform: 'translateY(20px)' },
              '100%': { opacity: '1', transform: 'translateY(0)' }
            },
            slideDown: {
              '0%': { opacity: '0', transform: 'translateY(-20px)' },
              '100%': { opacity: '1', transform: 'translateY(0)' }
            },
            scaleIn: {
              '0%': { opacity: '0', transform: 'scale(0.95)' },
              '100%': { opacity: '1', transform: 'scale(1)' }
            }
          }
        }
      }
    }
  </script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      overflow-x: hidden;
    }
    #root {
      width: 100%;
      min-height: 100vh;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module">
    ${appCode}

    const rootElement = document.getElementById('root');
    if (!window.reactRoot) {
      window.reactRoot = ReactDOM.createRoot(rootElement);
    }
    window.reactRoot.render(<App />);
  </script>
</body>
</html>`;
  };

  useEffect(() => {
    if (!htmlContent || htmlContent.trim() === '') return;

    const appCode = extractAppCode(htmlContent);
    const fullHTML = createFullHTML(appCode);

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
    }

    setBlobUrl(url);

    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [htmlContent, refreshKey]);

  const handleCopy = async () => {
    const appCode = extractAppCode(htmlContent);
    await navigator.clipboard.writeText(appCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (!htmlContent || htmlContent.trim() === '') {
    return (
      <div className="w-full h-full flex items-center justify-center bg-zinc-900">
        <div className="text-center text-zinc-400">
          <div className="w-12 h-12 border-2 border-zinc-700 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Monitor className="w-6 h-6" />
          </div>
          <p className="text-sm">No preview available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-white">
      <div className="flex-1 relative overflow-hidden bg-gray-50">
        {blobUrl && (
          <iframe
            ref={iframeRef}
            key={refreshKey}
            src={blobUrl}
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-presentation"
            title="Preview"
          />
        )}
      </div>
    </div>
  );
}
