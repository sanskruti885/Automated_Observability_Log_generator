import React, { useRef } from 'react';
import { Button } from './ui/button'; // adjust path if needed
import { Upload, File } from 'lucide-react';

export const FileUpload = ({ label, accept, fileName, onFileSelect }) => {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div
        onClick={handleClick}
        className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer transition-colors hover:border-primary hover:bg-primary/5"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        {fileName ? (
          <div className="flex items-center justify-center gap-2 text-primary">
            <File className="h-5 w-5" />
            <span className="font-medium">{fileName}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Upload className="h-8 w-8" />
            <p>Click to upload {label.toLowerCase()}</p>
            <p className="text-xs">Supported: {accept}</p>
          </div>
        )}
      </div>
    </div>
  );
};
