import React, { useState } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { FileUpload } from './components/FileUpload';
import { TutorialSection } from './components/TutorialSection';
import { Bot, Download, Zap } from 'lucide-react';
import { useToast } from './components/hooks/use-toast';

const Index = () => {
  const [jsFiles, setJsFiles] = useState([]); // 🟡 changed from single file to array
  const [packageFile, setPackageFile] = useState(null);
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const { toast } = useToast();

  const handleFolderChange = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file =>
      file.name.endsWith('.js')
    );
    setJsFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (jsFiles.length === 0 || !botToken || !chatId) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields and upload at least one JavaScript file.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus('Uploading...');

    try {
      const form = new FormData();
      jsFiles.forEach(file => form.append('jsFiles', file));
      if (packageFile) form.append('pkgFile', packageFile);
      form.append('botToken', botToken);
      form.append('chatId', chatId);

      const res = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: form,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Server responded ${res.status}`);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'injected_project.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setStatus('Upload successful! ZIP downloaded.');
      toast({
        title: 'Success!',
        description: 'Your Telegram bot package has been generated and downloaded.',
      });
    } catch (err) {
      setStatus('Upload failed: ' + (err.message || err));
      toast({
        title: 'Error',
        description: 'Failed to generate bot package: ' + (err.message || err),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const botTokenSteps = [
    'Open Telegram and search for @BotFather',
    'Send /newbot command to create a new bot',
    'Choose a name and username for your bot',
    'Copy the bot token provided by BotFather',
    'Paste the token in the form above',
  ];

  const chatIdSteps = [
    'Add your bot to a chat or send it a message',
    'Visit https://api.telegram.org/bot<YourBOTToken>/getUpdates',
    'Replace <YourBOTToken> with your actual bot token',
    "Find the 'chat' object in the response",
    "Copy the 'id' value - this is your chat ID",
  ];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="h-12 w-12 text-white" />
            <h1 className="text-4xl font-bold text-white">Log Automator</h1>
          </div>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Upload your entire JavaScript project folder, configure your Telegram bot, and
            download a ready-to-deploy package with logging injected automatically.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Main Form */}
          <div className="bg-gradient-card rounded-2xl p-8 shadow-elegant border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Zap className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold text-foreground">Bot Configuration</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-lg p-4 border border-border shadow-sm">
                <label className="text-sm font-medium text-foreground block mb-2">
                  Select JS Folder
                </label>
                <input
                  type="file"
                  webkitdirectory="true"
                  directory=""
                  multiple
                  onChange={handleFolderChange}
                  className="block w-full text-sm"
                />
                {jsFiles.length > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {jsFiles.length} JavaScript file(s) selected
                  </p>
                )}
              </div>

              <div className="bg-white rounded-lg p-4 border border-border shadow-sm">
                <FileUpload
                  label="Package.json File (Optional)"
                  accept=".json"
                  fileName={packageFile?.name}
                  onFileSelect={setPackageFile}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Telegram Bot Token</label>
                <Input
                  type="text"
                  placeholder="Enter your bot token (e.g., 123456789:ABC-DEF1234...)"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  className="font-mono bg-white rounded-lg p-4 border border-border shadow-sm"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Telegram Chat ID</label>
                <Input
                  type="text"
                  placeholder="Enter chat ID (e.g., -123456789 or 987654321)"
                  value={chatId}
                  onChange={(e) => setChatId(e.target.value)}
                  className="font-mono bg-white rounded-lg p-4 border border-border shadow-sm"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-primary hover:opacity-90 text-white font-semibold py-3 text-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    Generate Bot Package
                  </div>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground bg-secondary/50 rounded-lg p-3">
                {status || 'A zip file will be downloaded after successful completion'}
              </p>
            </form>
          </div>

          {/* Tutorial Sections */}
          <div className="space-y-6 text-xl">
            <TutorialSection
              title="How to Get Telegram Bot Token"
              description="Follow these steps to create a new Telegram bot and get your bot token from BotFather."
              steps={botTokenSteps}
              videoUrl="https://www.youtube.com/embed/EOke01hZgZ0"
              className="te"
            />
            <TutorialSection
              title="How to Get Telegram Chat ID"
              description="Learn how to find your Telegram chat ID using the Telegram Bot API."
              steps={chatIdSteps}
              videoUrl="https://www.youtube.com/embed/b81_8ekbKpg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
