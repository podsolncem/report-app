import { useState, useCallback } from "react";
import { Upload, Check, X, FileJson } from "lucide-react";
import { reportBundleSchema, type ReportBundle } from "@shared/bundleSchema";
import { Button } from "@/components/ui/button";

interface JsonUploadZoneProps {
  onValidBundle: (bundle: ReportBundle) => void;
  onReset?: () => void;
}

export default function JsonUploadZone({ onValidBundle, onReset }: JsonUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [uploadedBundle, setUploadedBundle] = useState<ReportBundle | null>(null);

  const validateAndProcessFile = useCallback((file: File) => {
    if (!file.name.endsWith('.json') && !file.name.endsWith('.txt')) {
      setUploadStatus('error');
      setErrorMessage('Please upload a JSON file (.json or .txt)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const jsonData = JSON.parse(content);
        
        // Validate against schema
        const validatedBundle = reportBundleSchema.parse(jsonData);
        
        setUploadedBundle(validatedBundle);
        setUploadStatus('success');
        setErrorMessage('');
        onValidBundle(validatedBundle);
      } catch (error) {
        setUploadStatus('error');
        if (error instanceof SyntaxError) {
          setErrorMessage('Invalid JSON format');
        } else {
          // Handle Zod validation errors with better formatting
          const errorObj = error as any;
          if (errorObj.errors && Array.isArray(errorObj.errors)) {
            const messages = errorObj.errors.map((e: any) => {
              const path = e.path.join('.');
              return path ? `${path}: ${e.message}` : e.message;
            }).join('; ');
            setErrorMessage('Bundle validation failed: ' + messages);
          } else {
            setErrorMessage('Bundle validation failed: ' + (error as Error).message);
          }
        }
      }
    };
    reader.readAsText(file);
  }, [onValidBundle]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  }, [validateAndProcessFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
    // Clear the input value to allow re-uploading the same file
    e.target.value = "";
  }, [validateAndProcessFile]);

  const handleReset = useCallback(() => {
    setUploadStatus('idle');
    setErrorMessage('');
    setUploadedBundle(null);
    // Notify parent to clear the bundle
    if (onReset) {
      onReset();
    }
  }, [onReset]);

  if (uploadStatus === 'success' && uploadedBundle) {
    return (
      <div className="w-full max-w-3xl mx-auto mb-8 p-6 border-2 border-green-500 rounded-2xl bg-green-50 dark:bg-green-950/20">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center">
            <Check className="w-10 h-10 text-white" />
          </div>
        </div>
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-2">Bundle Loaded Successfully!</h3>
          <p className="text-muted-foreground mb-1">
            <strong>{uploadedBundle.bundle_name}</strong> (v{uploadedBundle.version})
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            {uploadedBundle.reports.length} report{uploadedBundle.reports.length !== 1 ? 's' : ''} • Created by {uploadedBundle.created_by}
          </p>
          <Button variant="outline" size="sm" onClick={handleReset}>
            Upload Different Bundle
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative p-8 border-2 border-dashed rounded-2xl transition-all
          ${isDragging 
            ? 'border-primary bg-emerald-50 dark:bg-emerald-950/30 scale-105' 
            : uploadStatus === 'error'
            ? 'border-red-500 bg-red-50 dark:bg-red-950/20'
            : 'border-border hover:border-primary/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20'
          }
        `}
      >
        <input
          type="file"
          id="json-upload"
          accept=".json,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <div className="text-center">
          <div className="flex justify-center mb-4">
            {uploadStatus === 'error' ? (
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <X className="w-8 h-8 text-red-500" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                {isDragging ? (
                  <Upload className="w-8 h-8 text-primary animate-bounce" />
                ) : (
                  <FileJson className="w-8 h-8 text-primary" />
                )}
              </div>
            )}
          </div>

          {uploadStatus === 'error' ? (
            <>
              <h3 className="text-lg font-semibold mb-2 text-red-600 dark:text-red-400">Upload Failed</h3>
              <p className="text-sm text-red-600 dark:text-red-400 mb-4">{errorMessage}</p>
              <Button variant="outline" onClick={handleReset}>
                Try Again
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-2">
                {isDragging ? 'Drop your bundle here' : 'Upload Customer Report Bundle'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Drag and drop a JSON file or click to browse
              </p>
              <label htmlFor="json-upload">
                <Button variant="outline" asChild>
                  <span className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    Choose File
                  </span>
                </Button>
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
