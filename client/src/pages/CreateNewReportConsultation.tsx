import { useState } from "react";
import { useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, ArrowRight, Home as HomeIcon, Upload } from "lucide-react";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import StepIndicator from "@/components/StepIndicator";
import ChoiceButton from "@/components/ChoiceButton";
import FileUpload from "@/components/FileUpload";
import { useBundle } from "@/contexts/BundleContext";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 1, label: "Report Configuration", description: "Define report structure and settings" },
  { id: 2, label: "Additional Details", description: "Placeholder for future content" },
  { id: 3, label: "Contact Information", description: "Your contact details" },
  { id: 4, label: "Review & Conclude", description: "Review and finalize your report" }
];

export default function CreateNewReportConsultation() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { bundle } = useBundle();
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);
  const [formData, setFormData] = useState<Record<string, any>>({
    reportName: "",
    reportDescription: "",
    language: "English",
    specifyLanguage: "",
    logoFile: null,
    basicAppearanceNotes: "",
    // Page Template fields
    orientation: "Portrait",
    repeatHeaderRow: false,
    showPageNumber: false,
    footerText: "",
    showTimestamp: false,
    // Layout fields
    layoutDescription: "",
    layoutFile: null,
    // Delivery channels
    deliveryChannels: [],
    // Contact info
    contactName: "",
    contactEmail: "",
    contactPhone: ""
  });

  // Redirect if no bundle
  if (!bundle) {
    navigate("/");
    return null;
  }

  const workplaceOptions = bundle.workplaces?.options || [];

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

  const handleLanguageChange = (language: string) => {
    handleInputChange("language", language);
    
    // Clear specifyLanguage if switching away from "Other"
    if (language !== "Other") {
      handleInputChange("specifyLanguage", "");
    }
  };

  const canProceedToStep = (stepIndex: number): boolean => {
    if (stepIndex === 0) return true;
    
    // Check if previous step is completed
    if (stepIndex === 1) {
      const hasReportName = formData.reportName.trim() !== "";
      const hasOtherLanguage = formData.language === "Other";
      const hasSpecifiedLanguage = hasOtherLanguage ? formData.specifyLanguage.trim() !== "" : true;
      
      return hasReportName && hasSpecifiedLanguage;
    }
    
    if (stepIndex === 2) {
      return true; // Step 2 is empty placeholder, always can proceed
    }
    
    if (stepIndex === 3) {
      return formData.contactName.trim() !== "" && formData.contactEmail.trim() !== "";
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

  const renderStep1 = () => (
    <QuestionCard
      question={STEPS[0].label}
      description={STEPS[0].description}
    >
      <Tabs defaultValue="name" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="name">Name and Appearance</TabsTrigger>
          <TabsTrigger value="pageTemplate">Page Template</TabsTrigger>
          <TabsTrigger value="layout">Layout</TabsTrigger>
          <TabsTrigger value="delivery">Delivery Channels</TabsTrigger>
        </TabsList>

        <TabsContent value="name" className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="reportName" className="text-sm font-medium text-gray-700">
              Report Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="reportName"
              placeholder="Enter report name"
              value={formData.reportName}
              onChange={(e) => handleInputChange("reportName", e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="reportDescription" className="text-sm font-medium text-gray-700">
              Report Description
            </label>
            <Textarea
              id="reportDescription"
              placeholder="Describe the purpose of this report"
              value={formData.reportDescription}
              onChange={(e) => handleInputChange("reportDescription", e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">
              Language
            </label>
            <RadioGroup
              value={formData.language}
              onValueChange={handleLanguageChange}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="English" id="languageEnglish" />
                <Label htmlFor="languageEnglish" className="font-normal cursor-pointer">
                  English
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Other" id="languageOther" />
                <Label htmlFor="languageOther" className="font-normal cursor-pointer">
                  Other
                </Label>
              </div>
            </RadioGroup>

            {formData.language === "Other" && (
              <div className="ml-6 space-y-2 mt-3">
                <label htmlFor="specifyLanguage" className="text-sm font-medium text-gray-700">
                  Specify language <span className="text-red-500">*</span>
                </label>
                <Input
                  id="specifyLanguage"
                  placeholder="Enter language name"
                  value={formData.specifyLanguage}
                  onChange={(e) => handleInputChange("specifyLanguage", e.target.value)}
                />
              </div>
            )}
          </div>

          <FileUpload
            label="Logo (Optional)"
            description="Upload a logo image to be used in the report header"
            accept={[".png", ".jpg", ".jpeg", ".svg"]}
            maxSize={10485760}
            onFileSelect={(file, fileInfo) => handleInputChange("logoFile", fileInfo)}
            value={formData.logoFile}
          />

          <div className="space-y-2">
            <label htmlFor="basicAppearanceNotes" className="text-sm font-medium text-gray-700">
              Basic Appearance Notes
            </label>
            <Textarea
              id="basicAppearanceNotes"
              placeholder="Add any notes about the report's appearance, styling preferences, color schemes, fonts, or visual requirements"
              value={formData.basicAppearanceNotes}
              onChange={(e) => handleInputChange("basicAppearanceNotes", e.target.value)}
              rows={4}
            />
          </div>
        </TabsContent>

        <TabsContent value="pageTemplate" className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">
                Orientation
              </label>
              <RadioGroup
                value={formData.orientation}
                onValueChange={(value) => handleInputChange("orientation", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Portrait" id="portrait" />
                  <Label htmlFor="portrait" className="font-normal cursor-pointer">Portrait</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Landscape" id="landscape" />
                  <Label htmlFor="landscape" className="font-normal cursor-pointer">Landscape</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="repeatHeaderRow"
                checked={formData.repeatHeaderRow}
                onCheckedChange={(checked) => handleInputChange("repeatHeaderRow", checked)}
              />
              <Label htmlFor="repeatHeaderRow" className="font-normal cursor-pointer">
                Repeat header row on each page
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showPageNumber"
                checked={formData.showPageNumber}
                onCheckedChange={(checked) => handleInputChange("showPageNumber", checked)}
              />
              <Label htmlFor="showPageNumber" className="font-normal cursor-pointer">
                Show page number
              </Label>
            </div>

            <div className="space-y-2">
              <label htmlFor="footerText" className="text-sm font-medium text-gray-700">
                Footer text
              </label>
              <Textarea
                id="footerText"
                placeholder="Enter footer text (optional)"
                value={formData.footerText}
                onChange={(e) => handleInputChange("footerText", e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="showTimestamp"
                checked={formData.showTimestamp}
                onCheckedChange={(checked) => handleInputChange("showTimestamp", checked)}
              />
              <Label htmlFor="showTimestamp" className="font-normal cursor-pointer">
                Show generated timestamp in footer
              </Label>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="layout" className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="layoutDescription" className="text-sm font-medium text-gray-700">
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
              <label className="text-sm font-medium text-gray-700">
                Layout file (Excel template)
              </label>
              <p className="text-xs text-gray-500 mb-2">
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

        <TabsContent value="delivery" className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Delivery Channels
            </label>
            <p className="text-sm text-gray-500 mb-4">
              Select where this report should be delivered (from bundle workplaces)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
              <p className="text-sm text-amber-600 italic">
                No workplaces defined in bundle
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </QuestionCard>
  );

  const renderStep2 = () => (
    <QuestionCard
      question={STEPS[1].label}
      description={STEPS[1].description}
    >
      <div className="p-12 text-center border-2 border-dashed border-gray-300 rounded-lg">
        <p className="text-gray-500 text-lg">
          This step is currently empty - content will be added later
        </p>
      </div>
    </QuestionCard>
  );

  const renderStep3 = () => (
    <QuestionCard
      question={STEPS[2].label}
      description={STEPS[2].description}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="contactName" className="text-sm font-medium text-gray-700">
            Your Name <span className="text-red-500">*</span>
          </label>
          <Input
            id="contactName"
            placeholder="Enter your name"
            value={formData.contactName}
            onChange={(e) => handleInputChange("contactName", e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="contactEmail" className="text-sm font-medium text-gray-700">
            Email Address <span className="text-red-500">*</span>
          </label>
          <Input
            id="contactEmail"
            type="email"
            placeholder="your.email@company.com"
            value={formData.contactEmail}
            onChange={(e) => handleInputChange("contactEmail", e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="contactPhone" className="text-sm font-medium text-gray-700">
            Phone Number
          </label>
          <Input
            id="contactPhone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={formData.contactPhone}
            onChange={(e) => handleInputChange("contactPhone", e.target.value)}
          />
        </div>
      </div>
    </QuestionCard>
  );

  const renderStep4 = () => (
    <QuestionCard
      question={STEPS[3].label}
      description={STEPS[3].description}
    >
      <div className="space-y-6">
        <div className="p-6 bg-gradient-to-r from-indigo-50 to-emerald-50 rounded-lg border border-indigo-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Summary</h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Report Name:</span>
              <span className="text-gray-900">{formData.reportName || "Not specified"}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Delivery Channels:</span>
              <span className="text-gray-900">
                {formData.deliveryChannels.length > 0 
                  ? formData.deliveryChannels.join(", ") 
                  : "None selected"}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Contact:</span>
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
          <p className="text-sm text-gray-500 mt-2">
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
        return renderStep2();
      case 2:
        return renderStep3();
      case 3:
        return renderStep4();
      default:
        return null;
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 pb-24">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 gap-2"
          >
            <HomeIcon className="w-4 h-4" />
            Home
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create New Report
          </h1>
          <p className="text-gray-600">
            Define your new report specifications through this guided process
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <ProgressBar progress={progress} />
        </div>

        {/* Step Indicators */}
        <StepIndicator
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={handleStepClick}
        />

        {/* Main Content */}
        <AnimatePresence mode="wait">
          <div className="mt-8">
            {renderCurrentStep()}
          </div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          <Button
            onClick={handleNext}
            disabled={currentStep === STEPS.length - 1}
            className="gap-2"
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
