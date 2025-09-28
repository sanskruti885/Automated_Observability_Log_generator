import React, { useState } from 'react';

export default function App() {
  const [jsFile, setJsFile] = useState(null);
  const [pkgFile, setPkgFile] = useState(null);
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!jsFile) return setStatus('Please attach a .js file');
    if (!botToken || !chatId) return setStatus('Bot token and Chat ID are required');
  
    setIsSubmitting(true);
    setStatus('Uploading...');
  
    try {
      const form = new FormData();
      form.append('jsFile', jsFile);
      if (pkgFile) form.append('pkgFile', pkgFile);
      form.append('botToken', botToken);
      form.append('chatId', chatId);
  
      // Connect to backend
      const res = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: form
      });
  
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Server responded ${res.status}`);
      }
  
      // --- DOWNLOAD THE ZIP FILE ---
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'injected_project.zip'; // filename for download
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
  
      setStatus('Upload successful! ZIP downloaded.');
    } catch (err) {
      setStatus('Upload failed: ' + (err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  };
  

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>JS Logger Injector</h1>
      <form onSubmit={onSubmit}>
        <div>
          <label>JS File:</label>
          <input type="file" accept=".js" required onChange={(e) => setJsFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label>package.json (optional):</label>
          <input type="file" accept=".json" onChange={(e) => setPkgFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label>Telegram Bot Token:</label>
          <input type="text" value={botToken} onChange={(e) => setBotToken(e.target.value)} required />
        </div>
        <div>
          <label>Telegram Chat ID:</label>
          <input type="text" value={chatId} onChange={(e) => setChatId(e.target.value)} required />
        </div>
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Uploading...' : 'Submit'}</button>
      </form>
      <p>{status}</p>
    </div>
  );
}
