import { useState, useCallback } from "react";
import { Upload, FileSpreadsheet, Sparkles, BarChart3, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export default function UploadPage() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const navigate = useNavigate();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.xlsx'))) {
      setFile(droppedFile);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setUploadProgress(0);
    setStatusMessage("Uploading file...");

    try {
      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(Math.round(percentComplete));
          setStatusMessage(`Uploading... ${Math.round(percentComplete)}%`);
        }
      });

      // Handle completion
      xhr.addEventListener('load', async () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          // Store file_id in localStorage
          localStorage.setItem('file_id', data.file_id);
          console.log('Stored file_id in localStorage:', data.file_id);
          
          // Update status for cleaning phase
          setStatusMessage("Analyzing and cleaning data... This may take a while for large files.");
          
          // Now call clean-data endpoint
          try {
            const cleanResponse = await fetch(`http://localhost:8000/clean-data?file_id=${data.file_id}`, {
              method: 'POST',
            });
            
            if (cleanResponse.ok) {
              setStatusMessage("Analysis complete!");
              setIsUploading(false);
              // Navigate to cleaning results page
              navigate('/cleaning');
            } else {
              console.error('Cleaning failed:', await cleanResponse.text());
              setStatusMessage("Analysis failed. Please try again.");
              setIsUploading(false);
            }
          } catch (error) {
            console.error('Error calling clean-data:', error);
            setStatusMessage("Analysis failed. Please try again.");
            setIsUploading(false);
          }
        } else {
          console.error('Upload failed:', xhr.responseText);
          setStatusMessage("Upload failed. Please try again.");
          setIsUploading(false);
        }
      });

      // Handle errors
      xhr.addEventListener('error', () => {
        console.error('Error uploading file');
        setStatusMessage("Upload error. Please try again.");
        setIsUploading(false);
      });

      xhr.open('POST', 'http://localhost:8000/upload');
      xhr.send(formData);

    } catch (error) {
      console.error('Error uploading file:', error);
      setStatusMessage("An error occurred. Please try again.");
      setIsUploading(false);
    }
  };

  const steps = [
    {
      icon: Upload,
      title: "Upload your data",
      description: "Drop your CSV or Excel file to get started",
    },
    {
      icon: Sparkles,
      title: "AI cleans & analyzes",
      description: "Our AI automatically detects and fixes issues",
    },
    {
      icon: BarChart3,
      title: "Get insights & reports",
      description: "Receive visual analysis and actionable insights",
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-2xl text-center animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Data Intelligence
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-semibold text-foreground mb-4">
              Turn messy data into
              <span className="text-primary"> actionable insights</span>
            </h1>
            
            <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
              Upload your dataset and let our AI clean, analyze, and generate
              decision-ready reports—no code required.
            </p>

            {/* Upload Zone */}
            <div
              className={cn(
                "upload-zone cursor-pointer",
                isDragOver && "dragover"
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <input
                id="file-input"
                type="file"
                accept=".csv,.xlsx"
                className="hidden"
                onChange={handleFileSelect}
              />
              
              {file ? (
                <div className="animate-scale-in">
                  <div className="w-16 h-16 rounded-xl bg-success/10 flex items-center justify-center mx-auto mb-4">
                    <FileSpreadsheet className="w-8 h-8 text-success" />
                  </div>
                  <p className="text-lg font-medium text-foreground mb-1">{file.name}</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                  </p>
                  
                  {isUploading && (
                    <div className="mb-6 space-y-2">
                      <Progress value={uploadProgress} className="h-2" />
                      <p className="text-sm text-muted-foreground">
                        {statusMessage}
                      </p>
                    </div>
                  )}
                  
                  <Button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnalyze();
                    }}
                    size="lg" 
                    className="gap-2"
                    disabled={isUploading}
                  >
                    {isUploading ? (statusMessage.includes('Analyzing') ? 'Analyzing...' : 'Uploading...') : 'Analyze Data'}
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium text-foreground mb-1">
                    Drop your file here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports CSV and XLSX files up to 50MB
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="border-t border-border bg-secondary/50 py-16 px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-semibold text-center text-foreground mb-12">
              How it works
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="text-center animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-14 h-14 rounded-xl bg-card border border-border shadow-card flex items-center justify-center mx-auto mb-4">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-sm font-medium text-primary mb-2">
                    Step {index + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-border py-6 px-6">
          <div className="max-w-4xl mx-auto flex items-center justify-center text-sm text-muted-foreground">
            <Sparkles className="w-4 h-4 mr-2 text-primary" />
            Powered by AutoInsight AI
          </div>
        </footer>
      </div>
    </DashboardLayout>
  );
}
