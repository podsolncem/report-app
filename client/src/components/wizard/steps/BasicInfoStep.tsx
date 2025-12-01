import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Upload, X, ImagePlus } from "lucide-react";
import { WizardStepContent, WizardSection, WizardFieldGroup, WizardHint } from "../WizardStepContent";

interface BasicInfoStepProps {
  formData: {
    reportName: string;
    reportDescription: string;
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
        title="Report Identity" 
        description="How the report will be identified in the system"
        variant="card"
      >
        <WizardFieldGroup>
          <div className="space-y-2">
            <Label htmlFor="reportName" className="text-sm font-medium">
              Report Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="reportName"
              placeholder="e.g., Monthly Transaction Summary"
              value={formData.reportName}
              onChange={(e) => onInputChange("reportName", e.target.value)}
              className="h-10"
            />
            <p className="text-xs text-muted-foreground">
              Choose a clear, descriptive name (3-100 characters)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reportDescription" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="reportDescription"
              placeholder="Describe what this report shows and who uses it..."
              value={formData.reportDescription}
              onChange={(e) => onInputChange("reportDescription", e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>
        </WizardFieldGroup>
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

      <WizardSection 
        title="Appearance Notes (Optional)" 
        description="Any additional styling or branding requirements"
        variant="card"
      >
        <Textarea
          placeholder="e.g., Use corporate blue color scheme, include company tagline in header..."
          value={formData.appearanceNotes}
          onChange={(e) => onInputChange("appearanceNotes", e.target.value)}
          className="min-h-[80px] resize-none"
        />
      </WizardSection>
    </WizardStepContent>
  );
}
