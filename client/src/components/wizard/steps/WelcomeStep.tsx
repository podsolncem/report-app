import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, FileJson, CheckCircle2, AlertCircle } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint } from "../WizardStepContent";
import { useToast } from "@/hooks/use-toast";

interface WelcomeStepProps {
  bundleData: any;
  onBundleUpload: (data: any) => void;
}

export default function WelcomeStep({ bundleData, onBundleUpload }: WelcomeStepProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (!data.workplaces?.options) {
        toast({
          title: "Invalid bundle format",
          description: "Bundle must contain workplaces.options array",
          variant: "destructive",
        });
        return;
      }

      onBundleUpload(data);
      toast({
        title: "Bundle loaded",
        description: `Loaded ${data.workplaces.options.length} delivery channels`,
      });
    } catch (error) {
      toast({
        title: "Invalid JSON file",
        description: "Please upload a valid JSON bundle file",
        variant: "destructive",
      });
    }
  };

  return (
    <WizardStepContent>
      <WizardHint variant="tip">
        Welcome! This wizard will guide you through creating a new report specification. 
        Let's start by loading your configuration bundle.
      </WizardHint>

      <WizardSection 
        title="Configuration Bundle" 
        description="Upload a JSON bundle file containing delivery channels and other settings"
        variant="card"
      >
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            className="hidden"
          />

          {bundleData ? (
            <div className="p-4 rounded-xl border-2 border-green-500/30 bg-green-500/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="font-medium text-green-700 dark:text-green-400">Bundle Loaded</p>
                  <p className="text-sm text-muted-foreground">
                    {bundleData.workplaces?.options?.length || 0} delivery channels available
                  </p>
                </div>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {bundleData.workplaces?.options?.slice(0, 5).map((channel: string, idx: number) => (
                  <span key={idx} className="px-2 py-1 bg-green-500/10 text-green-700 dark:text-green-400 rounded text-xs font-medium">
                    {channel}
                  </span>
                ))}
                {bundleData.workplaces?.options?.length > 5 && (
                  <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                    +{bundleData.workplaces.options.length - 5} more
                  </span>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4"
              >
                <Upload className="w-4 h-4 mr-2" />
                Replace Bundle
              </Button>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-primary/30 rounded-xl text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
            >
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <FileJson className="w-6 h-6 text-primary" />
              </div>
              <p className="font-medium text-foreground mb-1">Upload Bundle File</p>
              <p className="text-sm text-muted-foreground">
                Click to select a .json file with your configuration
              </p>
            </div>
          )}
        </div>
      </WizardSection>

      {!bundleData && (
        <WizardSection variant="card">
          <div className="flex items-start gap-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
            <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Bundle Required</p>
              <p className="text-sm text-muted-foreground mt-1">
                Please upload a configuration bundle to proceed. The bundle defines available 
                delivery channels and other settings for your report.
              </p>
            </div>
          </div>
        </WizardSection>
      )}

      <WizardSection 
        title="What's Next?" 
        description="After loading the bundle, you'll configure:"
        variant="card"
      >
        <div className="grid gap-3">
          {[
            { step: 1, title: "Basic Information", desc: "Report name, description, and language" },
            { step: 2, title: "Data Structure", desc: "Columns, filters, and data sources" },
            { step: 3, title: "Processing Rules", desc: "Grouping, sorting, and calculations" },
            { step: 4, title: "Layout & Design", desc: "Page template and visual formatting" },
            { step: 5, title: "Requirements", desc: "Impact analysis and acceptance criteria" },
            { step: 6, title: "Review", desc: "Validate and export your specification" },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center">
                {item.step}
              </span>
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </WizardSection>
    </WizardStepContent>
  );
}
