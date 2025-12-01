import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Upload, FileSpreadsheet, X, AlignLeft, AlignCenter, AlignRight, FileText, Clock } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint, WizardFieldGroup } from "../WizardStepContent";

interface LayoutStepProps {
  formData: {
    pageOrientation: string;
    repeatHeaderRow: boolean;
    showPageNumber: boolean;
    pageNumberFormat: string;
    pageNumberAlignment: string;
    showFooterTimestamp: boolean;
    footerText: string;
    layoutDescription: string;
    supportiveDocuments: File[];
  };
  onInputChange: (field: string, value: any) => void;
}

export default function LayoutStep({ formData, onInputChange }: LayoutStepProps) {
  const templateInputRef = useRef<HTMLInputElement>(null);

  const handleTemplateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validExtensions = /\.(xlsx?|xml|pdf|docx?|txt|csv)$/i;
    const validFiles: File[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.name.match(validExtensions)) continue;
      if (file.size > 10 * 1024 * 1024) continue;
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const currentFiles = formData.supportiveDocuments || [];
      onInputChange("supportiveDocuments", [...currentFiles, ...validFiles]);
    }
    
    // Reset input for re-upload
    if (templateInputRef.current) {
      templateInputRef.current.value = "";
    }
  };

  const removeDocument = (index: number) => {
    const newFiles = (formData.supportiveDocuments || []).filter((_: File, i: number) => i !== index);
    onInputChange("supportiveDocuments", newFiles);
  };

  return (
    <WizardStepContent>
      <WizardHint>
        Configure the visual layout and formatting of your report, including page settings
        and header/footer options.
      </WizardHint>

      {/* Page Template */}
      <WizardSection
        title="Page Orientation"
        description="Choose how the page is oriented"
        variant="card"
      >
        <RadioGroup
          value={formData.pageOrientation}
          onValueChange={(v) => onInputChange("pageOrientation", v)}
          className="flex gap-4"
        >
          <div className={`flex-1 p-4 rounded-lg border cursor-pointer transition-all ${
            formData.pageOrientation === "portrait" ? "border-primary bg-primary/10" : "hover:bg-muted/50"
          }`}>
            <RadioGroupItem value="portrait" id="portrait" className="sr-only" />
            <label htmlFor="portrait" className="cursor-pointer flex flex-col items-center gap-2">
              <div className="w-8 h-12 border-2 border-current rounded" />
              <span className="text-sm font-medium">Portrait</span>
            </label>
          </div>
          <div className={`flex-1 p-4 rounded-lg border cursor-pointer transition-all ${
            formData.pageOrientation === "landscape" ? "border-primary bg-primary/10" : "hover:bg-muted/50"
          }`}>
            <RadioGroupItem value="landscape" id="landscape" className="sr-only" />
            <label htmlFor="landscape" className="cursor-pointer flex flex-col items-center gap-2">
              <div className="w-12 h-8 border-2 border-current rounded" />
              <span className="text-sm font-medium">Landscape</span>
            </label>
          </div>
        </RadioGroup>
      </WizardSection>

      {/* Header Row */}
      <WizardSection
        title="Header Row"
        description="Configure header repetition across pages"
        variant="card"
      >
        <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/20">
          <div>
            <Label className="font-medium">Repeat Header Row</Label>
            <p className="text-xs text-muted-foreground">Show column headers on every page</p>
          </div>
          <Switch
            checked={formData.repeatHeaderRow}
            onCheckedChange={(checked) => onInputChange("repeatHeaderRow", checked)}
          />
        </div>
      </WizardSection>

      {/* Page Number */}
      <WizardSection
        title="Page Number"
        description="Show page numbers in the footer"
        icon={<FileText className="w-4 h-4 text-blue-500" />}
        variant="card"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/20">
            <div>
              <Label className="font-medium">Show Page Number</Label>
              <p className="text-xs text-muted-foreground">Display page numbers in footer</p>
            </div>
            <Switch
              checked={formData.showPageNumber}
              onCheckedChange={(checked) => onInputChange("showPageNumber", checked)}
            />
          </div>

          {formData.showPageNumber && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/10 rounded-lg">
              <div className="space-y-2">
                <Label className="text-sm">Format</Label>
                <div className="flex gap-1">
                  {[
                    { value: "pageNofM", label: "Page N of M" },
                    { value: "pageN", label: "Page N" },
                  ].map(({ value, label }, idx, arr) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onInputChange("pageNumberFormat", value)}
                      className={`px-3 py-2 text-sm border transition-all ${
                        idx === 0 ? "rounded-l-lg" : ""
                      } ${idx === arr.length - 1 ? "rounded-r-lg" : ""} ${
                        formData.pageNumberFormat === value
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "hover:bg-muted"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Alignment</Label>
                <div className="flex gap-1">
                  {[
                    { value: "left", icon: AlignLeft },
                    { value: "center", icon: AlignCenter },
                    { value: "right", icon: AlignRight },
                  ].map(({ value, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => onInputChange("pageNumberAlignment", value)}
                      className={`p-2 rounded border transition-all ${
                        formData.pageNumberAlignment === value
                          ? "border-primary bg-primary/10 text-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </WizardSection>

      {/* Timestamp */}
      <WizardSection
        title="Timestamp"
        description="Show generation time in the footer"
        icon={<Clock className="w-4 h-4 text-amber-500" />}
        variant="card"
      >
        <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/20">
          <div>
            <Label className="font-medium">Show Timestamp</Label>
            <p className="text-xs text-muted-foreground">
              Display report generation date/time
            </p>
          </div>
          <Switch
            checked={formData.showFooterTimestamp}
            onCheckedChange={(checked) => onInputChange("showFooterTimestamp", checked)}
          />
        </div>
        {formData.showFooterTimestamp && (
          <p className="text-xs text-muted-foreground mt-2 pl-4">
            Preview: {new Date().toLocaleString()}
          </p>
        )}
      </WizardSection>

      {/* Footer Text */}
      <WizardSection
        title="Footer Text"
        description="Custom text to appear in the footer"
        variant="card"
      >
        <Input
          placeholder="e.g., Confidential - Internal Use Only"
          value={formData.footerText}
          onChange={(e) => onInputChange("footerText", e.target.value)}
        />
      </WizardSection>

      {/* Supportive Documentation */}
      <WizardSection
        title="Supportive Documentation"
        description="Upload any supporting documents such as Excel templates, Word documents, XML files, PDFs, or text files."
        variant="card"
      >
        <input
          ref={templateInputRef}
          type="file"
          accept=".xlsx,.xls,.xml,.pdf,.doc,.docx,.txt,.csv"
          onChange={handleTemplateUpload}
          className="hidden"
          multiple
        />

        {/* List of uploaded files */}
        {formData.supportiveDocuments && formData.supportiveDocuments.length > 0 && (
          <div className="space-y-2 mb-4">
            {formData.supportiveDocuments.map((file: File, index: number) => (
              <div key={index} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                <FileSpreadsheet className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDocument(index)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-8 w-8 p-0 flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Upload area */}
        <div
          onClick={() => templateInputRef.current?.click()}
          className="p-6 border-2 border-dashed rounded-lg text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
        >
          <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm font-medium">Click to upload files</p>
          <p className="text-xs text-muted-foreground">Excel, Word, XML, PDF, TXT, CSV (max 10MB each)</p>
        </div>
      </WizardSection>

    </WizardStepContent>
  );
}
