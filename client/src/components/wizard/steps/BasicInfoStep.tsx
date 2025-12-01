import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Upload, X, ImagePlus, FileText, Sparkles } from "lucide-react";
import { WizardStepContent, WizardSection, WizardFieldGroup, WizardHint } from "../WizardStepContent";

interface BasicInfoStepProps {
  formData: {
    reportName: string;
    reportDescription: string;
    reportCategory: string;
    languageOption: string;
    specifiedLanguage: string;
    deliveryChannels: string[];
    logoFile: File | null;
    logoPreview: string | null;
    appearanceNotes: string;
  };
  bundleData: any;
  onInputChange: (field: string, value: any) => void;
}

export default function BasicInfoStep({ formData, bundleData, onInputChange }: BasicInfoStepProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      onInputChange("logoFile", file);
      onInputChange("logoPreview", e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    onInputChange("logoFile", null);
    onInputChange("logoPreview", null);
  };

  const toggleChannel = (channel: string) => {
    const current = formData.deliveryChannels || [];
    const updated = current.includes(channel)
      ? current.filter((c: string) => c !== channel)
      : [...current, channel];
    onInputChange("deliveryChannels", updated);
  };

  return (
    <WizardStepContent>
      <WizardHint>
        Let's define the basic information about your report. This includes the name, 
        description, and where the report will be delivered.
      </WizardHint>

      <WizardSection 
        title="Report Definition" 
        description="Core information about the report"
        variant="card"
      >
        <div className="p-4 border rounded-xl bg-gradient-to-br from-blue-500/10 to-card dark:from-blue-500/20 shadow-sm space-y-4">
          {/* Two-Column Layout: Title + Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground block">
                Report Title <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Input
                  placeholder="Enter report title"
                  value={formData.reportName}
                  onChange={(e) => onInputChange("reportName", e.target.value)}
                  className="h-9 pl-8"
                />
                <FileText className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground block">
                Report Category
              </label>
              <div className="flex gap-0.5">
                {["Financial", "Regulations", "Operations", "Other"].map((cat, idx, arr) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onInputChange("reportCategory", cat)}
                    className={`flex-1 px-2 py-1.5 text-xs font-medium border transition-all ${
                      idx === 0 ? "rounded-l-lg" : ""
                    } ${idx === arr.length - 1 ? "rounded-r-lg" : ""} ${
                      formData.reportCategory === cat 
                        ? "bg-blue-500 text-white border-blue-500" 
                        : "bg-background border-border hover:border-blue-500/50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Description with Character Counter + AI Button */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Report Description
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (formData.reportName) {
                      const aiDescription = `This report provides a comprehensive overview of ${formData.reportName.toLowerCase()}. It includes detailed data analysis, key metrics, and actionable insights for stakeholders.`;
                      onInputChange("reportDescription", aiDescription);
                    }
                  }}
                  disabled={!formData.reportName}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-3 h-3" />
                  AI Generate
                </button>
                <span className={`text-xs ${(formData.reportDescription?.length || 0) > 450 ? 'text-amber-500' : 'text-muted-foreground/50'}`}>
                  {formData.reportDescription?.length || 0}/500
                </span>
              </div>
            </div>
            <Textarea
              placeholder="Describe the purpose, content, and intended audience of this report..."
              value={formData.reportDescription || ""}
              onChange={(e) => {
                if (e.target.value.length <= 500) {
                  onInputChange("reportDescription", e.target.value);
                }
              }}
              className="min-h-[60px] resize-none transition-all focus:min-h-[100px]"
            />
          </div>
        </div>
      </WizardSection>

      <WizardSection 
        title="Language" 
        description="Select the primary language for the report"
        variant="card"
      >
        <RadioGroup
          value={formData.languageOption}
          onValueChange={(value) => onInputChange("languageOption", value)}
          className="space-y-3"
        >
          <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
            <RadioGroupItem value="english" id="lang-english" />
            <Label htmlFor="lang-english" className="flex-1 cursor-pointer">
              <span className="font-medium">English</span>
              <span className="text-sm text-muted-foreground block">Standard English language</span>
            </Label>
          </div>
          <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
            <RadioGroupItem value="other" id="lang-other" />
            <Label htmlFor="lang-other" className="flex-1 cursor-pointer">
              <span className="font-medium">Other Language</span>
              <span className="text-sm text-muted-foreground block">Specify a different language</span>
            </Label>
          </div>
        </RadioGroup>

        {formData.languageOption === "other" && (
          <div className="mt-4">
            <Input
              placeholder="Specify language (e.g., Russian, German, French)"
              value={formData.specifiedLanguage}
              onChange={(e) => onInputChange("specifiedLanguage", e.target.value)}
            />
          </div>
        )}
      </WizardSection>

      <WizardSection 
        title="Delivery Channels" 
        description="Select where this report will be available"
        variant="card"
      >
        {bundleData?.workplaces?.options?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {bundleData.workplaces.options.map((channel: string, idx: number) => (
              <div
                key={idx}
                onClick={() => toggleChannel(channel)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  formData.deliveryChannels?.includes(channel)
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={formData.deliveryChannels?.includes(channel)}
                    className="pointer-events-none"
                  />
                  <span className="text-sm font-medium truncate">{channel}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground p-4 text-center border-2 border-dashed rounded-lg">
            No delivery channels available. Please load a bundle first.
          </p>
        )}

        {formData.deliveryChannels?.length > 0 && (
          <p className="text-sm text-muted-foreground mt-3">
            Selected: {formData.deliveryChannels.length} channel(s)
          </p>
        )}
      </WizardSection>

      <WizardSection 
        title="Logo (Optional)" 
        description="Add a logo to appear on the report"
        variant="card"
      >
        <input
          ref={logoInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg"
          onChange={handleLogoUpload}
          className="hidden"
        />

        {formData.logoPreview ? (
          <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/30">
            <img
              src={formData.logoPreview}
              alt="Logo preview"
              className="w-16 h-16 object-contain rounded border bg-white"
            />
            <div className="flex-1">
              <p className="text-sm font-medium">{formData.logoFile?.name}</p>
              <p className="text-xs text-muted-foreground">
                {((formData.logoFile?.size || 0) / 1024).toFixed(1)} KB
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={removeLogo}
              className="text-red-500 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div
            onClick={() => logoInputRef.current?.click()}
            className="p-6 border-2 border-dashed rounded-lg text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
          >
            <ImagePlus className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">Click to upload logo</p>
            <p className="text-xs text-muted-foreground">PNG, JPG, or SVG (max 10MB)</p>
          </div>
        )}
      </WizardSection>
    </WizardStepContent>
  );
}
