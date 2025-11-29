import { useRef } from "react";
import { useLocation } from "wouter";
import ThemeToggle from "./ThemeToggle";
import { FileText, Home, Upload, X, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useBundle } from "@/contexts/BundleContext";

export default function ConsultationHeader() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const { bundle, setBundle, selectedReportId } = useBundle();
  const jsonImportRef = useRef<HTMLInputElement>(null);
  const isHomePage = location === "/";

  const handleClearBundle = () => {
    setBundle(null);
  };

  const selectedReport = selectedReportId 
    ? bundle?.reports.find(r => r.report_id === selectedReportId)
    : null;

  const handleJsonImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonText = e.target?.result as string;
        const parsedData = JSON.parse(jsonText);
        
        // Validate it looks like form data
        if (!parsedData.reportName && !parsedData.columns && !parsedData.filters) {
          throw new Error('Invalid form data structure');
        }
        
        // Remove metadata fields that can't be restored
        delete parsedData._exportMetadata;
        delete parsedData.logoFileMetadata;
        delete parsedData.layoutFileMetadata;
        delete parsedData.supportiveDocumentsMetadata;
        
        // Store in localStorage for the form to pick up
        localStorage.setItem('importFormData', JSON.stringify(parsedData));
        
        // Check if bundle is loaded, if not show message
        if (!bundle) {
          toast({
            title: "Bundle Required",
            description: "Please upload a Customer Report Bundle first, then import the JSON again.",
            variant: "destructive"
          });
          return;
        }
        
        // Use window.location to force page reload with import flag
        // This ensures the useEffect runs even if already on the page
        window.location.href = '/consultation/create?import=true';
        
        toast({
          title: "JSON Ready",
          description: "Opening form with imported data...",
        });
      } catch (err) {
        console.error('Failed to parse JSON:', err);
        toast({
          title: "Import Failed",
          description: "Invalid JSON file format. Please use a file exported from Technical Description.",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
    
    // Reset file input
    if (jsonImportRef.current) {
      jsonImportRef.current.value = '';
    }
  };

  return (
    <header className="border-b border-border bg-background sticky top-0 z-40">
        <div className="w-[90%] mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-heading font-semibold text-foreground" data-testid="text-app-title">
                  Report Consultation
                </h1>
                <p className="text-xs text-muted-foreground">
                  AI-Powered Specification Generator
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {bundle && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 dark:bg-primary/20 rounded-md border border-primary/20">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    {selectedReport ? selectedReport.report_name : bundle.bundle_name}
                  </span>
                  {isHomePage && (
                    <button
                      onClick={handleClearBundle}
                      className="ml-1 p-0.5 hover:bg-primary/20 rounded text-primary/70 hover:text-primary"
                      title="Clear Bundle"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
              <input
                type="file"
                ref={jsonImportRef}
                onChange={handleJsonImport}
                accept=".json"
                className="hidden"
              />
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2"
                onClick={() => jsonImportRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                Import JSON
              </Button>
              <Link href="/">
                <Button variant="outline" size="sm" className="gap-2">
                  <Home className="w-4 h-4" />
                  Home
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
  );
}
