import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Plus, Trash2, Eye, ImagePlus, X, Filter, FileDown, Sparkles, Layers, ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import StepIndicator from "@/components/StepIndicator";
import ChoiceButton from "@/components/ChoiceButton";
import FileUpload from "@/components/FileUpload";
import ReportPreview from "@/components/ReportPreview";
import { useBundle } from "@/contexts/BundleContext";
import { useToast } from "@/hooks/use-toast";
import { generateTechnicalDescriptionHTML, downloadHTML } from "@/lib/generateTechnicalDescription";

const STEPS = [
  { id: 1, label: "Report Configuration", description: "Define report structure and settings" },
  { id: 2, label: "Review & Conclude", description: "Review and finalize your report" }
];

export default function CreateNewReportConsultation() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { bundle } = useBundle();
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);
  const [formData, setFormData] = useState<Record<string, any>>({
    // Report Identity
    reportName: "",
    reportDescription: "",
    
    // Filters
    filters: [] as Array<{
      id: string;
      name: string;
      sample: string;
      required: boolean;
      defaultValue: string;
    }>,
    
    // Column Structure
    columns: [] as Array<{
      id: string;
      header: string;
      sample: string;
      description: string;
      alignment: string;
      isMergeColumn: boolean;
      childColumns: string[];
    }>,
    
    // Totals
    hasTotals: false,
    totalsPlacement: "bottom",
    
    // Data Processing - Groupings
    groupings: [] as Array<{
      id: string;
      field: string;
      showHeader: boolean;
    }>,
    
    // Data Processing - Group Totals
    groupTotals: [] as Array<{
      id: string;
      columnId: string;
      aggregationType: string; // sum, avg, min, max, count
    }>,
    
    // Data Processing - Sorting Rules
    sortingRules: [] as Array<{
      id: string;
      field: string;
      direction: string; // asc, desc
    }>,
    
    // Signatures
    signatures: [] as Array<{
      id: string;
      label: string;
    }>,
    signaturesOnEachPage: false,
    
    // Page Template specifics for first/last pages
    firstPageNotes: "",
    lastPageNotes: "",
    
    // Report Format
    reportFormats: ["PDF"] as string[],
    csvDelimiter: "comma" as string,
    
    // Report Language
    language: "English",
    specifyLanguage: "",
    
    // Report Settings
    layout: "Landscape",
    pageFormat: "A4",
    
    // Page Template fields
    orientation: "Portrait",
    repeatHeaderRow: false,
    logoFile: null,
    
    // Report Footer
    showPageNumber: false,
    pageNumberFormat: "Page N of M",
    pageNumberAlignment: "center",
    showTimestamp: false,
    
    // Report Misc
    fontFamily: "Arial",
    fontSizeTitle: "14",
    fontSizeColumns: "10",
    fontSizeDetails: "8",
    dateFormat: "DD.MM.YYYY",
    timeFormat: "HH24:MI:SS",
    timestampFormat: "DD.MM.YYYY HH24:MI",
    thousandsSeparator: "none",
    decimalSeparator: "comma",
    decimalPlaces: "2",
    
    // Page Margins (in mm)
    marginTop: "10",
    marginLeft: "20",
    marginRight: "10",
    marginBottom: "10",
    
    // Layout fields
    layoutDescription: "",
    layoutFile: null,
    
    // Report Header Info (right side)
    headerInfo: [
      { id: "1", label: "Report generated:", value: "DD.MM.YYYY" },
      { id: "2", label: "User:", value: "UserCode" }
    ] as Array<{
      id: string;
      label: string;
      value: string;
    }>,
    
    // Delivery channels
    deliveryChannels: [],
    
    // Contact info
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    
    // Supportive Documentation (stores actual File objects for embedding)
    supportiveDocuments: [] as File[],
    supportiveDocsMetadata: [] as Array<{
      id: string;
      name: string;
      size: number;
      type: string;
    }>
  });

  // Check for import parameter and load data from localStorage
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('import') === 'true') {
      try {
        const importData = localStorage.getItem('importFormData');
        if (importData) {
          const parsedData = JSON.parse(importData);
          // Remove metadata fields that can't be restored
          delete parsedData._exportMetadata;
          delete parsedData.logoFileMetadata;
          delete parsedData.layoutFileMetadata;
          delete parsedData.supportiveDocumentsMetadata;
          
          // Merge with existing formData (preserving array structures)
          setFormData(prev => ({
            ...prev,
            ...parsedData
          }));
          
          // Clear the import data and URL param
          localStorage.removeItem('importFormData');
          window.history.replaceState({}, '', '/consultation/create');
          
          toast({
            title: "Form Data Imported",
            description: "Previous form data has been loaded successfully. Note: Uploaded files need to be re-added.",
          });
        }
      } catch (e) {
        console.error('Failed to import form data:', e);
        toast({
          title: "Import Failed",
          description: "Could not import form data. Please try again.",
          variant: "destructive"
        });
      }
    }
  }, [toast]);

  // Redirect if no bundle
  if (!bundle) {
    navigate("/");
    return null;
  }

  const workplaceOptions = bundle.workplaces?.options || [];
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (PNG, JPG, etc.)",
          variant: "destructive"
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Logo file must be less than 10MB",
          variant: "destructive"
        });
        return;
      }
      handleInputChange("logoFile", file);
      toast({
        title: "Logo uploaded",
        description: file.name
      });
    }
  };

  const removeLogo = () => {
    handleInputChange("logoFile", null);
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDeliveryChannelToggle = (channel: string) => {
    const current = formData.deliveryChannels || [];
    const updated = current.includes(channel)
      ? current.filter((c: string) => c !== channel)
      : [...current, channel];
    
    handleInputChange("deliveryChannels", updated);
  };

  const handleFormatToggle = (format: string) => {
    const current = formData.reportFormats || [];
    
    if (format === "CSV") {
      if (current.includes("CSV")) {
        handleInputChange("reportFormats", []);
      } else {
        handleInputChange("reportFormats", ["CSV"]);
      }
    } else {
      if (current.includes("CSV")) {
        return;
      }
      const updated = current.includes(format)
        ? current.filter((f: string) => f !== format)
        : [...current, format];
      handleInputChange("reportFormats", updated);
    }
  };

  const isCSVOnly = formData.reportFormats.includes("CSV");

  const handleLanguageChange = (language: string) => {
    handleInputChange("language", language);
    
    // Clear specifyLanguage if switching away from "Other"
    if (language !== "Other") {
      handleInputChange("specifyLanguage", "");
    }
  };

  const handleThousandsSeparatorChange = (value: string) => {
    // If choosing same as decimal separator, swap them
    if (value === "comma" && formData.decimalSeparator === "comma") {
      setFormData(prev => ({ ...prev, thousandsSeparator: value, decimalSeparator: "dot" }));
    } else if (value === "dot" && formData.decimalSeparator === "dot") {
      setFormData(prev => ({ ...prev, thousandsSeparator: value, decimalSeparator: "comma" }));
    } else {
      handleInputChange("thousandsSeparator", value);
    }
  };

  const handleDecimalSeparatorChange = (value: string) => {
    // If choosing same as thousands separator, change thousands to none
    if (value === "comma" && formData.thousandsSeparator === "comma") {
      setFormData(prev => ({ ...prev, decimalSeparator: value, thousandsSeparator: "none" }));
    } else if (value === "dot" && formData.thousandsSeparator === "dot") {
      setFormData(prev => ({ ...prev, decimalSeparator: value, thousandsSeparator: "none" }));
    } else {
      handleInputChange("decimalSeparator", value);
    }
  };

  // Filter management functions
  const addFilter = () => {
    const newFilter = {
      id: `filter-${Date.now()}`,
      name: "",
      sample: "",
      required: false,
      defaultValue: ""
    };
    handleInputChange("filters", [...formData.filters, newFilter]);
  };

  const updateFilter = (id: string, field: string, value: string | boolean) => {
    const updated = formData.filters.map((f: any) => 
      f.id === id ? { ...f, [field]: value } : f
    );
    handleInputChange("filters", updated);
  };

  const removeFilter = (id: string) => {
    handleInputChange("filters", formData.filters.filter((f: any) => f.id !== id));
  };

  // Column management functions
  const addColumn = () => {
    const newColumn = {
      id: `col-${Date.now()}`,
      header: "",
      sample: "",
      description: "",
      alignment: "left",
      isMergeColumn: false,
      childColumns: [] as string[]
    };
    handleInputChange("columns", [...formData.columns, newColumn]);
  };

  const updateColumn = (id: string, field: string, value: string | boolean | string[]) => {
    const updated = formData.columns.map((col: any) => 
      col.id === id ? { ...col, [field]: value } : col
    );
    handleInputChange("columns", updated);
  };

  const toggleChildColumn = (parentId: string, childId: string) => {
    const parent = formData.columns.find((col: any) => col.id === parentId);
    if (!parent) return;
    
    const childColumns = parent.childColumns || [];
    const newChildColumns = childColumns.includes(childId)
      ? childColumns.filter((id: string) => id !== childId)
      : [...childColumns, childId];
    
    updateColumn(parentId, "childColumns", newChildColumns);
  };

  const getAvailableChildColumns = (parentId: string) => {
    const parentIndex = formData.columns.findIndex((col: any) => col.id === parentId);
    if (parentIndex === -1) return [];
    const nextCol = formData.columns[parentIndex + 1];
    if (!nextCol) return [];
    return [nextCol];
  };

  const removeColumn = (id: string) => {
    handleInputChange("columns", formData.columns.filter((col: any) => col.id !== id));
  };

  // Header Info management functions
  const addHeaderInfo = () => {
    if (formData.headerInfo.length >= 4) return;
    const newInfo = {
      id: `info-${Date.now()}`,
      label: "",
      value: ""
    };
    setFormData(prev => ({ ...prev, headerInfo: [...prev.headerInfo, newInfo] }));
  };

  const updateHeaderInfo = (id: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      headerInfo: prev.headerInfo.map((info: any) => 
        info.id === id ? { ...info, [field]: value } : info
      )
    }));
  };

  const removeHeaderInfo = (id: string) => {
    setFormData(prev => ({
      ...prev,
      headerInfo: prev.headerInfo.filter((info: any) => info.id !== id)
    }));
  };

  // Signature management functions
  const addSignature = () => {
    const newSignature = {
      id: `sig-${Date.now()}`,
      label: ""
    };
    handleInputChange("signatures", [...formData.signatures, newSignature]);
  };

  const updateSignature = (id: string, value: string) => {
    const updated = formData.signatures.map((sig: any) => 
      sig.id === id ? { ...sig, label: value } : sig
    );
    handleInputChange("signatures", updated);
  };

  const removeSignature = (id: string) => {
    handleInputChange("signatures", formData.signatures.filter((sig: any) => sig.id !== id));
  };

  const canProceedToStep = (stepIndex: number): boolean => {
    if (stepIndex === 0) return true;
    
    // Check if previous step (Report Configuration) is completed
    if (stepIndex === 1) {
      const hasReportName = formData.reportName.trim() !== "";
      const hasOtherLanguage = formData.language === "Other";
      const hasSpecifiedLanguage = hasOtherLanguage ? formData.specifyLanguage.trim() !== "" : true;
      
      return hasReportName && hasSpecifiedLanguage;
    }
    
    return false;
  };

  const handleNext = () => {
    if (!canProceedToStep(currentStep + 1)) {
      toast({
        title: "Required Fields Missing",
        description: "Please fill in all required fields before proceeding.",
        variant: "destructive"
      });
      return;
    }

    // Update highest completed step
    if (currentStep > highestCompletedStep) {
      setHighestCompletedStep(currentStep);
    }

    setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleStepClick = (stepIndex: number) => {
    // Can only jump to steps up to highestCompletedStep + 1
    if (stepIndex <= highestCompletedStep + 1) {
      setCurrentStep(stepIndex);
    }
  };

  const handleDownloadTechnicalDescription = async () => {
    try {
      const html = await generateTechnicalDescriptionHTML(formData, bundle?.bundle_name);
      const filename = `${formData.reportName || 'Report'}_Technical_Description.html`;
      downloadHTML(html, filename.replace(/[^a-zA-Z0-9_\-\.]/g, '_'));
      toast({
        title: "Downloaded",
        description: "Technical description has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate technical description.",
        variant: "destructive"
      });
    }
  };

  const handleFillSampleData = () => {
    const sampleColumns = [
      { id: "col-1", header: "Department", sample: "Finance", description: "Department code or name", alignment: "left", isMergeColumn: true, childColumns: ["col-2"] },
      { id: "col-2", header: "Employee ID", sample: "EMP-001", description: "Unique employee identifier", alignment: "left", isMergeColumn: false, childColumns: [] },
      { id: "col-3", header: "Full Name", sample: "John Smith", description: "Employee full name from HR system", alignment: "left", isMergeColumn: false, childColumns: [] },
      { id: "col-4", header: "Salary", sample: "85,500.00", description: "Monthly gross salary in local currency", alignment: "right", isMergeColumn: false, childColumns: [] },
      { id: "col-5", header: "Status", sample: "Active", description: "Current employment status", alignment: "center", isMergeColumn: false, childColumns: [] }
    ];

    const sampleFilters = [
      { id: "filter-1", name: "Date From", sample: "01.01.2024", required: true, defaultValue: "First day of current month" },
      { id: "filter-2", name: "Date To", sample: "31.12.2024", required: true, defaultValue: "Last day of current month" },
      { id: "filter-3", name: "Department", sample: "All Departments", required: false, defaultValue: "All" },
      { id: "filter-4", name: "Employee Status", sample: "Active", required: false, defaultValue: "Active" }
    ];

    const sampleHeaderInfo = [
      { id: "info-1", label: "Report generated:", value: "DD.MM.YYYY HH:MI" },
      { id: "info-2", label: "User:", value: "CurrentUser" },
      { id: "info-3", label: "Period:", value: "DateFrom - DateTo" }
    ];

    const sampleSignatures = [
      { id: "sig-1", label: "Prepared by" },
      { id: "sig-2", label: "Approved by" }
    ];

    const sampleGroupings = [
      { id: "grp-1", field: "Department", showHeader: true },
      { id: "grp-2", field: "Status", showHeader: true }
    ];

    const sampleGroupTotals = [
      { id: "gtotal-1", columnId: "col-5", aggregationType: "sum" },
      { id: "gtotal-2", columnId: "col-1", aggregationType: "count" }
    ];

    const sampleSortingRules = [
      { id: "sort-1", field: "Department", direction: "asc" },
      { id: "sort-2", field: "Full Name", direction: "asc" }
    ];

    setFormData(prev => ({
      ...prev,
      reportName: "Monthly Employee Report",
      reportDescription: "Comprehensive monthly report showing all employees with their department assignments, hire dates, and current salary information.",
      language: "English",
      orientation: "Landscape",
      pageFormat: "A4",
      reportFormats: ["PDF", "Excel"],
      columns: sampleColumns,
      filters: sampleFilters,
      headerInfo: sampleHeaderInfo,
      signatures: sampleSignatures,
      groupings: sampleGroupings,
      groupTotals: sampleGroupTotals,
      sortingRules: sampleSortingRules,
      hasTotals: true,
      totalsPlacement: "bottom",
      showPageNumber: true,
      pageNumberFormat: "Page N of M",
      pageNumberAlignment: "right",
      showTimestamp: true,
      timestampFormat: "DD-MM-YYYY HH:MI",
      repeatHeaderRow: true,
      fontFamily: "Arial",
      fontSizeTitle: "12",
      fontSizeColumns: "9",
      fontSizeDetails: "8",
      thousandsSeparator: "space",
      decimalSeparator: "comma",
      decimalPlaces: "2",
      dateFormat: "DD.MM.YYYY",
      timeFormat: "HH24:MI:SS",
      marginTop: "15",
      marginLeft: "20",
      marginRight: "15",
      marginBottom: "15",
      deliveryChannels: workplaceOptions.slice(0, 2)
    }));

    toast({
      title: "Sample Data Loaded",
      description: "All fields have been populated with sample data.",
    });
  };

  const renderStep1 = () => (
    <QuestionCard
      question=""
    >
      <Tabs defaultValue="name" className="w-full">
        <TabsContent value="name" className="space-y-4">
          {/* Hidden file input for logo */}
          <input
            type="file"
            ref={logoInputRef}
            onChange={handleLogoUpload}
            accept="image/png,image/jpeg,image/jpg,image/svg+xml"
            className="hidden"
          />
          
          {/* Two-column layout: Preview left, Accordion right */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left side - Live Preview */}
            <div className="lg:sticky lg:top-4 lg:self-start">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-semibold text-foreground">Live Preview</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleFillSampleData}
                  className="text-xs h-8 border-dashed border-amber-400 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Fill Sample Data
                </Button>
              </div>
              <ReportPreview
                reportName={formData.reportName}
                columns={formData.columns}
                filters={formData.filters}
                hasTotals={formData.hasTotals}
                logoFile={formData.logoFile}
                orientation={formData.orientation}
                headerInfo={formData.headerInfo}
                signatures={formData.signatures}
                isCSVOnly={isCSVOnly}
                showPageNumber={formData.showPageNumber}
                pageNumberFormat={formData.pageNumberFormat}
                pageNumberAlignment={formData.pageNumberAlignment}
                showTimestamp={formData.showTimestamp}
                csvDelimiter={formData.csvDelimiter}
                thousandsSeparator={formData.thousandsSeparator}
                decimalSeparator={formData.decimalSeparator}
                timestampFormat={formData.timestampFormat}
                fontFamily={formData.fontFamily}
                fontSizeTitle={formData.fontSizeTitle}
                fontSizeColumns={formData.fontSizeColumns}
                fontSizeDetails={formData.fontSizeDetails}
                deliveryChannels={formData.deliveryChannels}
                marginTop={formData.marginTop}
                marginLeft={formData.marginLeft}
                marginRight={formData.marginRight}
                marginBottom={formData.marginBottom}
                groupings={formData.groupings}
                groupTotals={formData.groupTotals}
                sortingRules={formData.sortingRules}
              />
              
              {/* Format, Delivery, Language & Settings Accordion */}
              <Accordion type="multiple" defaultValue={[]} className="w-full mt-4">
                {/* Report Format */}
                <AccordionItem value="previewFormat">
                  <AccordionTrigger className="text-sm font-semibold">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-violet-500" />
                      Report Format
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                        ({formData.reportFormats.join(", ") || "None"})
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <div className="flex gap-2 mb-3">
                      {["PDF", "Excel", "CSV"].map((format) => {
                        const isDisabled = isCSVOnly && format !== "CSV";
                        return (
                          <div key={format} className={isDisabled ? "opacity-40 cursor-not-allowed" : ""}>
                            <ChoiceButton
                              label={format}
                              selected={formData.reportFormats.includes(format)}
                              onClick={() => !isDisabled && handleFormatToggle(format)}
                            />
                          </div>
                        );
                      })}
                    </div>
                    {formData.reportFormats.includes("CSV") && (
                      <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 dark:bg-amber-500/20 rounded-lg">
                        <label className="text-sm font-medium text-muted-foreground block mb-2">
                          CSV Delimiter
                        </label>
                        <RadioGroup
                          value={formData.csvDelimiter}
                          onValueChange={(value) => handleInputChange("csvDelimiter", value)}
                          className="flex gap-4"
                        >
                          <div className="flex items-center space-x-1.5">
                            <RadioGroupItem value="comma" id="delimiterComma" className="w-3.5 h-3.5" />
                            <Label htmlFor="delimiterComma" className="font-normal cursor-pointer text-sm">
                              Comma (,)
                            </Label>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <RadioGroupItem value="tab" id="delimiterTab" className="w-3.5 h-3.5" />
                            <Label htmlFor="delimiterTab" className="font-normal cursor-pointer text-sm">
                              Tab
                            </Label>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <RadioGroupItem value="semicolon" id="delimiterSemicolon" className="w-3.5 h-3.5" />
                            <Label htmlFor="delimiterSemicolon" className="font-normal cursor-pointer text-sm">
                              Semicolon (;)
                            </Label>
                          </div>
                        </RadioGroup>
                        {isCSVOnly && (
                          <p className="text-xs text-amber-700 mt-2 italic">
                            CSV-only mode: Preview shows columns only
                          </p>
                        )}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Delivery Channels */}
                <AccordionItem value="previewDelivery">
                  <AccordionTrigger className="text-sm font-semibold">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-green-500" />
                      Delivery Channels
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                        ({formData.deliveryChannels.length} selected)
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <div className="grid grid-cols-2 gap-2">
                      {workplaceOptions.map((channel) => (
                        <ChoiceButton
                          key={channel}
                          label={channel}
                          selected={formData.deliveryChannels.includes(channel)}
                          onClick={() => handleDeliveryChannelToggle(channel)}
                        />
                      ))}
                    </div>
                    {workplaceOptions.length === 0 && (
                      <p className="text-xs text-amber-500 dark:text-amber-400 italic">
                        No workplaces defined in bundle
                      </p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Report Language */}
                <AccordionItem value="previewLanguage">
                  <AccordionTrigger className="text-sm font-semibold">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-sky-500" />
                      Report Language
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.language === "Other" ? formData.specifyLanguage || "Other" : "English"})</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <RadioGroup
                      value={formData.language}
                      onValueChange={handleLanguageChange}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-1.5">
                        <RadioGroupItem value="English" id="languageEnglish2" className="w-3.5 h-3.5" />
                        <Label htmlFor="languageEnglish2" className="font-normal cursor-pointer text-sm">
                          English
                        </Label>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <RadioGroupItem value="Other" id="languageOther2" className="w-3.5 h-3.5" />
                        <Label htmlFor="languageOther2" className="font-normal cursor-pointer text-sm">
                          Other
                        </Label>
                      </div>
                    </RadioGroup>
                    {formData.language === "Other" && (
                      <div className="mt-2">
                        <Input
                          id="specifyLanguage2"
                          placeholder="Specify language *"
                          value={formData.specifyLanguage}
                          onChange={(e) => handleInputChange("specifyLanguage", e.target.value)}
                          className="h-7 text-xs"
                        />
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>

                {/* Report Settings */}
                <AccordionItem value="previewSettings">
                  <AccordionTrigger className="text-sm font-semibold">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-slate-500" />
                      Report Settings
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.layout}, {formData.pageFormat})</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-4">
                    <div className="flex gap-6">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground block mb-1">Layout</span>
                        <RadioGroup
                          value={formData.layout}
                          onValueChange={(value) => handleInputChange("layout", value)}
                          className="flex gap-3"
                        >
                          <div className="flex items-center space-x-1">
                            <RadioGroupItem value="Portrait" id="layoutPortrait2" className="w-3.5 h-3.5" />
                            <Label htmlFor="layoutPortrait2" className="font-normal cursor-pointer text-sm">Portrait</Label>
                          </div>
                          <div className="flex items-center space-x-1">
                            <RadioGroupItem value="Landscape" id="layoutLandscape2" className="w-3.5 h-3.5" />
                            <Label htmlFor="layoutLandscape2" className="font-normal cursor-pointer text-sm">Landscape</Label>
                          </div>
                        </RadioGroup>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground block mb-1">Format</span>
                        <RadioGroup
                          value={formData.pageFormat}
                          onValueChange={(value) => handleInputChange("pageFormat", value)}
                          className="flex gap-3"
                        >
                          <div className="flex items-center space-x-1">
                            <RadioGroupItem value="A4" id="formatA42" className="w-3.5 h-3.5" />
                            <Label htmlFor="formatA42" className="font-normal cursor-pointer text-sm">A4</Label>
                          </div>
                          <div className="flex items-center space-x-1">
                            <RadioGroupItem value="A3" id="formatA32" className="w-3.5 h-3.5" />
                            <Label htmlFor="formatA32" className="font-normal cursor-pointer text-sm">A3</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Right side - Accordion */}
            <div>
              <Accordion type="multiple" defaultValue={[]} className="w-full">
            
            {/* Report Definition Section */}
            <AccordionItem value="identity">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  Report Definition
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.reportName || "Untitled"})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-blue-500/10 to-card dark:from-blue-500/20 shadow-sm space-y-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                        Report Title <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="Enter the report title"
                        value={formData.reportName}
                        onChange={(e) => handleInputChange("reportName", e.target.value)}
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                        Report Description
                      </label>
                      <Textarea
                        placeholder="Describe the purpose and content of this report..."
                        value={formData.reportDescription || ""}
                        onChange={(e) => handleInputChange("reportDescription", e.target.value)}
                        className="min-h-[80px] resize-none"
                      />
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Header Info Section */}
            <AccordionItem value="headerInfo">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-500" />
                  Report Header
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.headerInfo.length} info lines)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  {/* Logo Upload Section */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-emerald-500/10 to-card dark:from-emerald-500/20 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">Report Logo</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Optional logo for the report header</p>
                      </div>
                      {formData.logoFile ? (
                        <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs">
                          <span className="truncate max-w-[150px]">{formData.logoFile.name}</span>
                          <button
                            type="button"
                            onClick={removeLogo}
                            className="hover:text-red-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => logoInputRef.current?.click()}
                          className="text-xs h-8"
                        >
                          <ImagePlus className="w-3.5 h-3.5 mr-1.5" />
                          Add Logo
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {/* Info Lines Section */}
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">
                      Info Lines
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.headerInfo.length} items)</span>
                    </h4>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={addHeaderInfo}
                      disabled={formData.headerInfo.length >= 4}
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Info {formData.headerInfo.length}/4
                    </Button>
                  </div>
                  
                  {formData.headerInfo.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {formData.headerInfo.map((info: any, index: number) => (
                        <div key={info.id} className="p-4 border rounded-xl bg-gradient-to-br from-primary/10 to-card shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-primary/20 text-primary text-sm font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                                {info.label || "Untitled"}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeHeaderInfo(info.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          {/* Label */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Label</label>
                            <Input
                              placeholder="e.g., Report generated:"
                              value={info.label}
                              onChange={(e) => updateHeaderInfo(info.id, "label", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Value */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Value</label>
                            <Input
                              placeholder="e.g., DD.MM.YYYY"
                              value={info.value}
                              onChange={(e) => updateHeaderInfo(info.id, "value", e.target.value)}
                              className="h-9"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 border-2 border-dashed border-primary/30 rounded-xl text-center bg-primary/10">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/20 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">No info lines defined yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Info" to add header information</p>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Filters Section */}
            <AccordionItem value="filters">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-amber-500" />
                  Report Filters
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.filters.length} filters)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Define the filters/parameters that appear in the report header (e.g., Date Range, Participant, Department).
                </p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">
                      Filters
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.filters.length} filters)</span>
                    </h4>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={addFilter}
                      className="bg-amber-500 hover:bg-amber-600"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Filter
                    </Button>
                  </div>
                  
                  {formData.filters.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {formData.filters.map((filter: any, index: number) => (
                        <div key={filter.id} className="p-4 border rounded-xl bg-gradient-to-br from-amber-500/10 to-card dark:from-amber-500/20 shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-500 dark:text-amber-400 text-sm font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                                {filter.name || "Untitled"}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFilter(filter.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          {/* Filter Name */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Filter Name</label>
                            <Input
                              placeholder="e.g., Date From, Participant"
                              value={filter.name}
                              onChange={(e) => updateFilter(filter.id, "name", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Sample Value */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Sample Value / Format</label>
                            <Input
                              placeholder="e.g., 27-07-2017 To 22-04-2020"
                              value={filter.sample}
                              onChange={(e) => updateFilter(filter.id, "sample", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Default Value */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Default Value</label>
                            <Input
                              placeholder="e.g., Today, All, Empty..."
                              value={filter.defaultValue || ""}
                              onChange={(e) => updateFilter(filter.id, "defaultValue", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Required Checkbox */}
                          <div className="flex items-center space-x-2 pt-1">
                            <Checkbox
                              id={`required-${filter.id}`}
                              checked={filter.required || false}
                              onCheckedChange={(checked) => updateFilter(filter.id, "required", checked as boolean)}
                            />
                            <Label htmlFor={`required-${filter.id}`} className="font-normal cursor-pointer text-sm">
                              Required
                            </Label>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 border-2 border-dashed border-amber-500/30 rounded-xl text-center bg-amber-500/10 dark:bg-amber-500/20">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-500/20 flex items-center justify-center">
                        <Filter className="w-6 h-6 text-amber-400" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">No filters defined yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Filter" to define report parameters</p>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Columns Section */}
            <AccordionItem value="columns">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-500" />
                  Report Columns
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.columns.length} columns)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                {/* Column Editor */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">
                      Column Editor
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.columns.length} columns)</span>
                    </h4>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={addColumn}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Column
                    </Button>
                  </div>
                  
                  {formData.columns.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {formData.columns.map((col: any, index: number) => (
                        <div key={col.id} className="p-4 border rounded-xl bg-gradient-to-br from-gray-500/10 to-card dark:from-gray-500/20 shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 text-sm font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                                {col.header || "Untitled"}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeColumn(col.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          {/* Header */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Header</label>
                            <Input
                              placeholder="e.g., Row Number, Name, Amount"
                              value={col.header}
                              onChange={(e) => updateColumn(col.id, "header", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Sample */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Sample</label>
                            <Input
                              placeholder="e.g., 123,456.99 or DD.MM.YYYY"
                              value={col.sample}
                              onChange={(e) => updateColumn(col.id, "sample", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Description */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Description</label>
                            <Input
                              placeholder="What data this column shows"
                              value={col.description}
                              onChange={(e) => updateColumn(col.id, "description", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          
                          {/* Alignment */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Alignment</label>
                            <Select
                              value={col.alignment}
                              onValueChange={(value) => updateColumn(col.id, "alignment", value)}
                            >
                              <SelectTrigger className="h-9">
                                <SelectValue placeholder="Select alignment" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="center">Center</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          {/* Merge Column */}
                          {(() => {
                            const colIndex = formData.columns.findIndex((c: any) => c.id === col.id);
                            const isFirstColumn = colIndex === 0;
                            const prevColumn = colIndex > 0 ? formData.columns[colIndex - 1] : null;
                            const isPrevMergeColumn = prevColumn?.isMergeColumn && prevColumn?.childColumns?.includes(col.id);
                            const canBeMergeColumn = isFirstColumn || isPrevMergeColumn;
                            const isLastColumn = colIndex === formData.columns.length - 1;
                            
                            if (isLastColumn) return null;
                            
                            return (
                              <div className="pt-2 border-t border-border/50">
                                <div className="flex items-center space-x-2 mb-2">
                                  <Checkbox
                                    id={`merge-${col.id}`}
                                    checked={col.isMergeColumn === true}
                                    disabled={!canBeMergeColumn && !col.isMergeColumn}
                                    onCheckedChange={(checked) => {
                                      const isChecked = checked === true;
                                      
                                      setFormData(prev => {
                                        let updatedColumns = prev.columns.map((c: any) => 
                                          c.id === col.id 
                                            ? { ...c, isMergeColumn: isChecked, childColumns: isChecked ? c.childColumns : [] } 
                                            : c
                                        );
                                        
                                        if (!isChecked) {
                                          const thisColIndex = prev.columns.findIndex((c: any) => c.id === col.id);
                                          updatedColumns = updatedColumns.map((c: any, idx: number) => {
                                            if (idx > thisColIndex && c.isMergeColumn) {
                                              return { ...c, isMergeColumn: false, childColumns: [] };
                                            }
                                            return c;
                                          });
                                        }
                                        
                                        const mergeColumnHeaders = updatedColumns
                                          .filter((c: any) => c.isMergeColumn)
                                          .map((c: any) => c.header);
                                        
                                        let updatedGroupings = prev.groupings.filter((g: any) => 
                                          !g.id.startsWith('group-auto-') || mergeColumnHeaders.includes(g.field)
                                        );
                                        
                                        if (isChecked && col.header) {
                                          const existingGrouping = updatedGroupings.find((g: any) => g.field === col.header);
                                          if (!existingGrouping) {
                                            updatedGroupings = [...updatedGroupings, {
                                              id: `group-auto-${col.id}`,
                                              field: col.header,
                                              showHeader: true
                                            }];
                                          }
                                        }
                                        
                                        return {
                                          ...prev,
                                          columns: updatedColumns,
                                          groupings: updatedGroupings
                                        };
                                      });
                                    }}
                                  />
                                  <label
                                    htmlFor={`merge-${col.id}`}
                                    className={`text-sm font-medium cursor-pointer ${!canBeMergeColumn && !col.isMergeColumn ? 'text-muted-foreground/40' : 'text-muted-foreground'}`}
                                  >
                                    Groups child columns
                                  </label>
                                  {!canBeMergeColumn && !col.isMergeColumn && (
                                    <span className="text-xs text-muted-foreground/50 italic">
                                      (previous column must group this one first)
                                    </span>
                                  )}
                                </div>
                                
                                {col.isMergeColumn && getAvailableChildColumns(col.id).length > 0 && (
                                  <div className="ml-6 space-y-1.5 p-2 bg-indigo-500/5 rounded-lg">
                                    <p className="text-xs text-muted-foreground mb-2">
                                      Select columns that belong to this group:
                                    </p>
                                    {getAvailableChildColumns(col.id).map((childCol: any) => (
                                      <div key={childCol.id} className="flex items-center space-x-2">
                                        <Checkbox
                                          id={`child-${col.id}-${childCol.id}`}
                                          checked={(col.childColumns || []).includes(childCol.id)}
                                          onCheckedChange={() => toggleChildColumn(col.id, childCol.id)}
                                        />
                                        <label
                                          htmlFor={`child-${col.id}-${childCol.id}`}
                                          className="text-xs cursor-pointer"
                                        >
                                          {childCol.header || "Untitled"}
                                        </label>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                
                                {col.isMergeColumn && getAvailableChildColumns(col.id).length === 0 && (
                                  <p className="text-xs text-muted-foreground/70 ml-6 italic">
                                    Add more columns after this one to group them
                                  </p>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 border-2 border-dashed border-border rounded-xl text-center bg-muted/50">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                        <Plus className="w-6 h-6 text-muted-foreground/70" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">No columns defined yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Column" above to start building your report table</p>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Totals Section */}
            <AccordionItem value="totals">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-orange-500" />
                  Report Totals
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.hasTotals ? formData.totalsPlacement : "Off"})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasTotals"
                      checked={formData.hasTotals}
                      onCheckedChange={(checked) => handleInputChange("hasTotals", checked)}
                    />
                    <Label htmlFor="hasTotals" className="font-normal cursor-pointer text-sm">
                      Include totals row(s)
                    </Label>
                  </div>
                  
                  {formData.hasTotals && (
                    <div className="p-4 border rounded-xl bg-gradient-to-br from-orange-500/10 to-card dark:from-orange-500/20 shadow-sm">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Placement</label>
                        <RadioGroup
                          value={formData.totalsPlacement}
                          onValueChange={(value) => handleInputChange("totalsPlacement", value)}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="bottom" id="totalsBottom" />
                              <Label htmlFor="totalsBottom" className="font-normal text-sm">Bottom of report</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="per-page" id="totalsPerPage" />
                              <Label htmlFor="totalsPerPage" className="font-normal text-sm">Per page</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="both" id="totalsBoth" />
                              <Label htmlFor="totalsBoth" className="font-normal text-sm">Both</Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Data Processing Section */}
            <AccordionItem value="dataProcessing">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-500" />
                  Data Processing
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.groupings.length} groups, {formData.sortingRules.length} sorts)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-6">
                  
                  {/* Groupings Subsection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <Layers className="w-4 h-4 text-cyan-500" />
                          Groupings
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Define how data is grouped in the report</p>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => {
                          const newGrouping = {
                            id: `grp-${Date.now()}`,
                            field: "",
                            showHeader: true
                          };
                          handleInputChange("groupings", [...formData.groupings, newGrouping]);
                        }}
                        className="bg-cyan-600 hover:bg-cyan-700"
                        disabled={formData.columns.length === 0}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Group
                      </Button>
                    </div>
                    
                    {formData.groupings.length > 0 ? (
                      <div className="space-y-2">
                        {formData.groupings.map((grp: any, index: number) => (
                          <div key={grp.id} className="flex items-center gap-3 p-3 border rounded-lg bg-gradient-to-br from-cyan-500/10 to-card dark:from-cyan-500/20">
                            <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {index + 1}
                            </span>
                            <Select
                              value={grp.field}
                              onValueChange={(value) => {
                                const updated = formData.groupings.map((g: any) =>
                                  g.id === grp.id ? { ...g, field: value } : g
                                );
                                handleInputChange("groupings", updated);
                              }}
                            >
                              <SelectTrigger className="flex-1 h-9">
                                <SelectValue placeholder="Select column" />
                              </SelectTrigger>
                              <SelectContent>
                                {formData.columns.map((col: any) => (
                                  <SelectItem key={col.id} value={col.header || col.id}>{col.header || "Untitled"}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`showHeader-${grp.id}`}
                                checked={grp.showHeader}
                                onCheckedChange={(checked) => {
                                  const updated = formData.groupings.map((g: any) =>
                                    g.id === grp.id ? { ...g, showHeader: checked } : g
                                  );
                                  handleInputChange("groupings", updated);
                                }}
                              />
                              <Label htmlFor={`showHeader-${grp.id}`} className="text-xs font-normal whitespace-nowrap">
                                Show header
                              </Label>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleInputChange("groupings", formData.groupings.filter((g: any) => g.id !== grp.id));
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-8 w-8 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded-lg">
                        {formData.columns.length === 0 
                          ? "Add columns first to define groupings" 
                          : "No groupings defined. Data will be displayed as a flat list."}
                      </div>
                    )}
                  </div>

                  {/* Group Totals Subsection */}
                  <div className="space-y-3 pt-3 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <Eye className="w-4 h-4 text-amber-500" />
                          Group Totals
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Aggregations calculated per group</p>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => {
                          const newTotal = {
                            id: `gtotal-${Date.now()}`,
                            columnId: "",
                            aggregationType: "sum"
                          };
                          handleInputChange("groupTotals", [...formData.groupTotals, newTotal]);
                        }}
                        className="bg-amber-600 hover:bg-amber-700"
                        disabled={formData.columns.length === 0}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Total
                      </Button>
                    </div>
                    
                    {formData.groupTotals.length > 0 ? (
                      <div className="space-y-2">
                        {formData.groupTotals.map((gt: any) => (
                          <div key={gt.id} className="flex items-center gap-3 p-3 border rounded-lg bg-gradient-to-br from-amber-500/10 to-card dark:from-amber-500/20">
                            <Select
                              value={gt.columnId}
                              onValueChange={(value) => {
                                const updated = formData.groupTotals.map((t: any) =>
                                  t.id === gt.id ? { ...t, columnId: value } : t
                                );
                                handleInputChange("groupTotals", updated);
                              }}
                            >
                              <SelectTrigger className="w-[180px] h-9">
                                <SelectValue placeholder="Select column" />
                              </SelectTrigger>
                              <SelectContent>
                                {formData.columns.map((col: any) => (
                                  <SelectItem key={col.id} value={col.id}>{col.header || "Untitled"}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={gt.aggregationType}
                              onValueChange={(value) => {
                                const updated = formData.groupTotals.map((t: any) =>
                                  t.id === gt.id ? { ...t, aggregationType: value } : t
                                );
                                handleInputChange("groupTotals", updated);
                              }}
                            >
                              <SelectTrigger className="w-[120px] h-9">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="sum">Sum</SelectItem>
                                <SelectItem value="avg">Average</SelectItem>
                                <SelectItem value="min">Min</SelectItem>
                                <SelectItem value="max">Max</SelectItem>
                                <SelectItem value="count">Count</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleInputChange("groupTotals", formData.groupTotals.filter((t: any) => t.id !== gt.id));
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-8 w-8 p-0 ml-auto"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded-lg">
                        {formData.columns.length === 0 
                          ? "Add columns first to define group totals" 
                          : "No group totals defined"}
                      </div>
                    )}
                  </div>

                  {/* Sorting Rules Subsection */}
                  <div className="space-y-3 pt-3 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <ArrowUpDown className="w-4 h-4 text-violet-500" />
                          Sorting Rules
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">Order of data within groups or report</p>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => {
                          const newSort = {
                            id: `sort-${Date.now()}`,
                            field: "",
                            direction: "asc"
                          };
                          handleInputChange("sortingRules", [...formData.sortingRules, newSort]);
                        }}
                        className="bg-violet-600 hover:bg-violet-700"
                        disabled={formData.columns.length === 0}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Sort
                      </Button>
                    </div>
                    
                    {formData.sortingRules.length > 0 ? (
                      <div className="space-y-2">
                        {formData.sortingRules.map((sort: any, index: number) => (
                          <div key={sort.id} className="flex items-center gap-3 p-3 border rounded-lg bg-gradient-to-br from-violet-500/10 to-card dark:from-violet-500/20">
                            <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {index + 1}
                            </span>
                            <Select
                              value={sort.field}
                              onValueChange={(value) => {
                                const updated = formData.sortingRules.map((s: any) =>
                                  s.id === sort.id ? { ...s, field: value } : s
                                );
                                handleInputChange("sortingRules", updated);
                              }}
                            >
                              <SelectTrigger className="flex-1 h-9">
                                <SelectValue placeholder="Select column" />
                              </SelectTrigger>
                              <SelectContent>
                                {formData.columns.map((col: any) => (
                                  <SelectItem key={col.id} value={col.header || col.id}>{col.header || "Untitled"}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <div className="flex items-center border rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = formData.sortingRules.map((s: any) =>
                                    s.id === sort.id ? { ...s, direction: "asc" } : s
                                  );
                                  handleInputChange("sortingRules", updated);
                                }}
                                className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors ${
                                  sort.direction === "asc" 
                                    ? "bg-violet-500 text-white" 
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                                }`}
                              >
                                <ChevronUp className="w-3 h-3" />
                                ASC
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = formData.sortingRules.map((s: any) =>
                                    s.id === sort.id ? { ...s, direction: "desc" } : s
                                  );
                                  handleInputChange("sortingRules", updated);
                                }}
                                className={`px-3 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors ${
                                  sort.direction === "desc" 
                                    ? "bg-violet-500 text-white" 
                                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                                }`}
                              >
                                <ChevronDown className="w-3 h-3" />
                                DESC
                              </button>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleInputChange("sortingRules", formData.sortingRules.filter((s: any) => s.id !== sort.id));
                              }}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-8 w-8 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded-lg">
                        {formData.columns.length === 0 
                          ? "Add columns first to define sorting rules" 
                          : "No sorting rules defined. Default database order will be used."}
                      </div>
                    )}
                  </div>
                  
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Signatures Section */}
            <AccordionItem value="signatures">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-500" />
                  Report Signatures
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.signatures.length} signatures)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 p-3 bg-purple-500/10 dark:bg-purple-500/20 rounded-lg border border-purple-500/30">
                    <Checkbox
                      id="signaturesOnEachPage"
                      checked={formData.signaturesOnEachPage}
                      onCheckedChange={(checked) => handleInputChange("signaturesOnEachPage", checked)}
                    />
                    <Label htmlFor="signaturesOnEachPage" className="font-normal cursor-pointer text-sm">
                      Place on each page
                    </Label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">
                      Signature Blocks
                      <span className="text-xs font-normal text-muted-foreground/70 ml-2">({formData.signatures.length} signatures)</span>
                    </h4>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={addSignature}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Signature
                    </Button>
                  </div>
                  
                  {formData.signatures.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {formData.signatures.map((sig: any, index: number) => (
                        <div key={sig.id} className="p-4 border rounded-xl bg-gradient-to-br from-purple-500/10 to-card dark:from-purple-500/20 shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-500 dark:text-purple-400 text-sm font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                                {sig.label || "Untitled"}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeSignature(sig.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          {/* Label */}
                          <div>
                            <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Signature Label</label>
                            <Input
                              placeholder="e.g., Prepared by, Approved by"
                              value={sig.label}
                              onChange={(e) => updateSignature(sig.id, e.target.value)}
                              className="h-9"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 border-2 border-dashed border-purple-500/30 rounded-xl text-center bg-purple-500/10 dark:bg-purple-500/20">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-purple-400" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">No signatures defined yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Signature" to add signature blocks</p>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Footer Section */}
            <AccordionItem value="footer">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-teal-500" />
                  Report Footer
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({[formData.showPageNumber ? "Page#" : "", formData.showTimestamp ? "Timestamp" : ""].filter(Boolean).join(", ") || "None"})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  {/* Page Number */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-teal-500/10 to-card dark:from-teal-500/20 shadow-sm space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="showPageNumber"
                        checked={formData.showPageNumber}
                        onCheckedChange={(checked) => handleInputChange("showPageNumber", checked)}
                      />
                      <Label htmlFor="showPageNumber" className="font-normal cursor-pointer text-sm">
                        Show Page Number
                      </Label>
                    </div>
                    
                    {formData.showPageNumber && (
                      <div className="space-y-3 pl-6 border-l-2 border-teal-500/30 ml-2">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground block">Format</label>
                          <RadioGroup
                            value={formData.pageNumberFormat}
                            onValueChange={(value) => handleInputChange("pageNumberFormat", value)}
                          >
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Page N of M" id="formatNofM" />
                                <Label htmlFor="formatNofM" className="font-normal text-sm cursor-pointer">Page N of M</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="Page N" id="formatN" />
                                <Label htmlFor="formatN" className="font-normal text-sm cursor-pointer">Page N</Label>
                              </div>
                            </div>
                          </RadioGroup>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground block">Alignment</label>
                          <RadioGroup
                            value={formData.pageNumberAlignment}
                            onValueChange={(value) => handleInputChange("pageNumberAlignment", value)}
                          >
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="left" id="alignLeft" />
                                <Label htmlFor="alignLeft" className="font-normal text-sm cursor-pointer">Left</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="center" id="alignCenter" />
                                <Label htmlFor="alignCenter" className="font-normal text-sm cursor-pointer">Center</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="right" id="alignRight" />
                                <Label htmlFor="alignRight" className="font-normal text-sm cursor-pointer">Right</Label>
                              </div>
                            </div>
                          </RadioGroup>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Timestamp */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-teal-500/10 to-card dark:from-teal-500/20 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="showTimestamp"
                        checked={formData.showTimestamp}
                        onCheckedChange={(checked) => handleInputChange("showTimestamp", checked)}
                      />
                      <Label htmlFor="showTimestamp" className="font-normal cursor-pointer text-sm">
                        Show Timestamp
                      </Label>
                    </div>
                    {formData.showTimestamp && (
                      <p className="text-xs text-muted-foreground mt-2 pl-6">
                        Generated timestamp will appear in the footer
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Misc Section */}
            <AccordionItem value="misc">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-rose-500" />
                  Report Misc
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.fontFamily}, {formData.dateFormat})
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  {/* Font Family */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-rose-500/10 to-card dark:from-rose-500/20 shadow-sm space-y-3">
                    <label className="text-sm font-medium text-foreground block">Font Family</label>
                    <RadioGroup
                      value={formData.fontFamily}
                      onValueChange={(value) => handleInputChange("fontFamily", value)}
                    >
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Arial" id="fontArial" />
                          <Label htmlFor="fontArial" className="font-normal text-sm cursor-pointer" style={{ fontFamily: 'Arial' }}>Arial</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Times New Roman" id="fontTimes" />
                          <Label htmlFor="fontTimes" className="font-normal text-sm cursor-pointer" style={{ fontFamily: 'Times New Roman' }}>Times New Roman</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Courier New" id="fontCourier" />
                          <Label htmlFor="fontCourier" className="font-normal text-sm cursor-pointer" style={{ fontFamily: 'Courier New' }}>Courier New</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Font Sizes */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-rose-500/10 to-card dark:from-rose-500/20 shadow-sm space-y-3">
                    <label className="text-sm font-medium text-foreground block">Font Sizes</label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Report Title</label>
                        <Select
                          value={formData.fontSizeTitle}
                          onValueChange={(value) => handleInputChange("fontSizeTitle", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["10", "11", "12", "14", "16", "18", "20", "24"].map((size) => (
                              <SelectItem key={size} value={size}>{size}pt</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Column Headers</label>
                        <Select
                          value={formData.fontSizeColumns}
                          onValueChange={(value) => handleInputChange("fontSizeColumns", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["8", "9", "10", "11", "12", "14"].map((size) => (
                              <SelectItem key={size} value={size}>{size}pt</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Report Details</label>
                        <Select
                          value={formData.fontSizeDetails}
                          onValueChange={(value) => handleInputChange("fontSizeDetails", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["6", "7", "8", "9", "10", "11", "12"].map((size) => (
                              <SelectItem key={size} value={size}>{size}pt</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Date/Time Formats */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-rose-500/10 to-card dark:from-rose-500/20 shadow-sm space-y-3">
                    <label className="text-sm font-medium text-foreground block">Date & Time Formats</label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Date Format</label>
                        <Select
                          value={formData.dateFormat}
                          onValueChange={(value) => handleInputChange("dateFormat", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DD.MM.YYYY">DD.MM.YYYY</SelectItem>
                            <SelectItem value="DD-MM-YYYY">DD-MM-YYYY</SelectItem>
                            <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                            <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                            <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Time Format</label>
                        <Select
                          value={formData.timeFormat}
                          onValueChange={(value) => handleInputChange("timeFormat", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="HH24:MI:SS">HH24:MI:SS</SelectItem>
                            <SelectItem value="HH24:MI">HH24:MI</SelectItem>
                            <SelectItem value="HH:MI:SS AM">HH:MI:SS AM</SelectItem>
                            <SelectItem value="HH:MI AM">HH:MI AM</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Timestamp Format</label>
                        <Select
                          value={formData.timestampFormat}
                          onValueChange={(value) => handleInputChange("timestampFormat", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DD.MM.YYYY HH24:MI">DD.MM.YYYY HH24:MI</SelectItem>
                            <SelectItem value="DD-MM-YYYY HH24:MI">DD-MM-YYYY HH24:MI</SelectItem>
                            <SelectItem value="YYYY-MM-DD HH24:MI">YYYY-MM-DD HH24:MI</SelectItem>
                            <SelectItem value="DD.MM.YYYY HH24:MI:SS">DD.MM.YYYY HH24:MI:SS</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Number Formatting */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-rose-500/10 to-card dark:from-rose-500/20 shadow-sm space-y-3">
                    <label className="text-sm font-medium text-foreground block">Number Formatting</label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Thousands Separator</label>
                        <Select
                          value={formData.thousandsSeparator}
                          onValueChange={handleThousandsSeparatorChange}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="comma" disabled={formData.decimalSeparator === "comma"}>Comma (,)</SelectItem>
                            <SelectItem value="space">Space ( )</SelectItem>
                            <SelectItem value="dot" disabled={formData.decimalSeparator === "dot"}>Dot (.)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Decimal Separator</label>
                        <Select
                          value={formData.decimalSeparator}
                          onValueChange={handleDecimalSeparatorChange}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="comma" disabled={formData.thousandsSeparator === "comma"}>Comma (,)</SelectItem>
                            <SelectItem value="dot" disabled={formData.thousandsSeparator === "dot"}>Dot (.)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground block">Decimal Places</label>
                        <Select
                          value={formData.decimalPlaces}
                          onValueChange={(value) => handleInputChange("decimalPlaces", value)}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["0", "1", "2", "3", "4"].map((n) => (
                              <SelectItem key={n} value={n}>{n}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  
                  {/* Page Margins */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-rose-500/10 to-card dark:from-rose-500/20 shadow-sm space-y-3">
                    <label className="text-sm font-medium text-foreground block">Page Margins (mm)</label>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Top</label>
                        <div className="relative">
                          <Input
                            type="number"
                            min="10"
                            max="35"
                            value={formData.marginTop}
                            onChange={(e) => handleInputChange("marginTop", e.target.value)}
                            className="h-9 pr-8"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/70">mm</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Left</label>
                        <div className="relative">
                          <Input
                            type="number"
                            min="10"
                            max="35"
                            value={formData.marginLeft}
                            onChange={(e) => handleInputChange("marginLeft", e.target.value)}
                            className="h-9 pr-8"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/70">mm</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Right</label>
                        <div className="relative">
                          <Input
                            type="number"
                            min="10"
                            max="35"
                            value={formData.marginRight}
                            onChange={(e) => handleInputChange("marginRight", e.target.value)}
                            className="h-9 pr-8"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/70">mm</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Bottom</label>
                        <div className="relative">
                          <Input
                            type="number"
                            min="10"
                            max="35"
                            value={formData.marginBottom}
                            onChange={(e) => handleInputChange("marginBottom", e.target.value)}
                            className="h-9 pr-8"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground/70">mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="supportiveDocs">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-rose-500" />
                  Supportive Documentation
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    {formData.supportiveDocsMetadata.length > 0 
                      ? `${formData.supportiveDocsMetadata.length} file(s) uploaded`
                      : "No files uploaded"}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Upload any supporting documents such as Excel templates, Word documents, XML files, PDFs, or text files.
                  </p>
                  
                  <div className="border-2 border-dashed border-border rounded-lg p-4 hover:border-rose-300 transition-colors">
                    <input
                      type="file"
                      id="supportiveDocsUpload"
                      className="hidden"
                      multiple
                      accept=".xlsx,.xls,.doc,.docx,.xml,.pdf,.txt,.csv"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        const newMetadata = files.map(file => ({
                          id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          name: file.name,
                          size: file.size,
                          type: file.type || file.name.split('.').pop() || 'unknown'
                        }));
                        handleInputChange("supportiveDocuments", [
                          ...formData.supportiveDocuments,
                          ...files
                        ]);
                        handleInputChange("supportiveDocsMetadata", [
                          ...formData.supportiveDocsMetadata,
                          ...newMetadata
                        ]);
                        e.target.value = '';
                      }}
                    />
                    <label 
                      htmlFor="supportiveDocsUpload"
                      className="flex flex-col items-center justify-center cursor-pointer py-4"
                    >
                      <Upload className="w-8 h-8 text-muted-foreground/70 mb-2" />
                      <span className="text-sm font-medium text-muted-foreground">Click to upload files</span>
                      <span className="text-xs text-muted-foreground/70 mt-1">
                        Excel, Word, XML, PDF, TXT, CSV (max 10MB each)
                      </span>
                    </label>
                  </div>
                  
                  {formData.supportiveDocsMetadata.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Uploaded Files</label>
                      <div className="space-y-2">
                        {formData.supportiveDocsMetadata.map((doc: any, index: number) => (
                          <div key={doc.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-destructive/10 rounded flex items-center justify-center">
                                <Upload className="w-4 h-4 text-rose-500" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-foreground truncate max-w-[200px]">{doc.name}</p>
                                <p className="text-xs text-muted-foreground/70">
                                  {(doc.size / 1024).toFixed(1)} KB
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newMetadata = formData.supportiveDocsMetadata.filter((d: any) => d.id !== doc.id);
                                const newFiles = formData.supportiveDocuments.filter((_: File, i: number) => i !== index);
                                handleInputChange("supportiveDocsMetadata", newMetadata);
                                handleInputChange("supportiveDocuments", newFiles);
                              }}
                              className="text-muted-foreground/70 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
              </Accordion>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="layout" className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="layoutDescription" className="text-sm font-medium text-foreground">
                Layout description
              </label>
              <Textarea
                id="layoutDescription"
                placeholder="Describe the logical structure of the page..."
                value={formData.layoutDescription}
                onChange={(e) => handleInputChange("layoutDescription", e.target.value)}
                rows={6}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Layout file (Excel template)
              </label>
              <p className="text-xs text-muted-foreground mb-2">
                Upload a ready Excel template containing column widths, fonts, borders, placeholder headers, and signature blocks
              </p>
              <FileUpload
                onFileSelect={(_, fileInfo) => handleInputChange("layoutFile", fileInfo)}
                accept={[".xlsx"]}
                maxSize={10 * 1024 * 1024}
                label="Upload Excel template (.xlsx)"
                value={formData.layoutFile}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </QuestionCard>
  );


  const renderStep4 = () => (
    <QuestionCard
      question={STEPS[1].label}
      description={STEPS[1].description}
    >
      <div className="space-y-6">
        <div className="p-6 bg-gradient-to-r from-indigo-50 to-emerald-50 rounded-lg border border-indigo-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Summary</h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="font-medium text-foreground">Report Name:</span>
              <span className="text-gray-900">{formData.reportName || "Not specified"}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="font-medium text-foreground">Delivery Channels:</span>
              <span className="text-gray-900">
                {formData.deliveryChannels.length > 0 
                  ? formData.deliveryChannels.join(", ") 
                  : "None selected"}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="font-medium text-foreground">Contact:</span>
              <span className="text-gray-900">
                {formData.contactName || "Not provided"} ({formData.contactEmail || "No email"})
              </span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button size="lg" className="gap-2">
            Complete & Download Specification
          </Button>
          <p className="text-sm text-muted-foreground mt-2">
            (Download functionality will be implemented later)
          </p>
        </div>
      </div>
    </QuestionCard>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderStep1();
      case 1:
        return renderStep4();
      default:
        return null;
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 pb-24">
      <div className="w-full px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Create New Report
            </h1>
            <p className="text-muted-foreground">
              Define your new report specifications through this guided process
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Button
              type="button"
              onClick={handleDownloadTechnicalDescription}
              className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
            >
              <FileDown className="w-4 h-4" />
              Download Technical Description
            </Button>
            <p className="text-xs text-muted-foreground max-w-[280px] text-right">
              Export complete report specification as HTML document with all settings and data
            </p>
          </div>
        </div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          <div className="mt-8">
            {renderCurrentStep()}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}
