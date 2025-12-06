import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Plus, Trash2, Eye, ImagePlus, X, Filter, FileDown, Sparkles, Layers, ArrowUpDown, ChevronUp, ChevronDown, Calculator, Hash, Clock, AlignLeft, AlignCenter, AlignRight, FileText, CheckCircle2, AlertCircle, AlertTriangle, XCircle, Database, ShieldAlert, Target, Shield, TestTube, ClipboardCheck, Ban, GripVertical, Braces } from "lucide-react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable";
import SortableColumnCard from "@/components/SortableColumnCard";
import SortableFilterCard from "@/components/SortableFilterCard";
import SortableInfoLineCard from "@/components/SortableInfoLineCard";
import SortableSignatureCard from "@/components/SortableSignatureCard";
import SortableOutOfScopeCard from "@/components/SortableOutOfScopeCard";
import SortableAssumptionCard from "@/components/SortableAssumptionCard";
import SortableImpactZoneCard from "@/components/SortableImpactZoneCard";
import SortableNfrCard from "@/components/SortableNfrCard";
import SortableTestScenarioCard from "@/components/SortableTestScenarioCard";
import SortableAcceptanceCriterionCard from "@/components/SortableAcceptanceCriterionCard";
import SortableEdgeCaseCard from "@/components/SortableEdgeCaseCard";
import SortableSortingRuleCard from "@/components/SortableSortingRuleCard";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import JsonSchemaBuilder, { JsonPreview, JsonRequestBuilder, JsonRequestPreview } from "@/components/JsonSchemaBuilder";
import StepIndicator from "@/components/StepIndicator";
import ChoiceButton from "@/components/ChoiceButton";
import FileUpload from "@/components/FileUpload";
import ReportPreview from "@/components/ReportPreview";
import ViewModeToggle, { type ViewMode } from "@/components/ViewModeToggle";
import WizardContainer from "@/components/wizard/WizardContainer";
import { useBundle } from "@/contexts/BundleContext";
import { useToast } from "@/hooks/use-toast";
import { generateTechnicalDescriptionHTML, downloadHTML } from "@/lib/generateTechnicalDescription";
import { generateJasperTemplateJRXML, downloadJRXML } from "@/lib/generateJasperTemplate";
import { validateConsultation, ValidationResult, ValidationError, getSectionDisplayName, groupErrorsBySection } from "@/lib/validateConsultation";

const STEPS = [
  { id: 1, label: "Report Configuration", description: "Define report structure and settings" },
  { id: 2, label: "Review & Conclude", description: "Review and finalize your report" }
];

export default function CreateNewReportConsultation() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { bundle, setBundle } = useBundle();
  const [viewMode, setViewMode] = useState<ViewMode>("expert");
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);
  const [formData, setFormData] = useState<Record<string, any>>({
    // Report Identity
    reportName: "",
    reportDescription: "",
    reportCategory: "Other",
    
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
    
    // Data Coverage & Edge Cases
    dataSearchDepth: "activeSchema" as string, // oneDay, activeSchema, allAvailable
    edgeCaseScenarios: [] as Array<{
      id: string;
      title: string;
      impact: string;
      mitigation: string;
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
    
    // Impact & NFRs
    impactZones: [] as Array<{
      id: string;
      zone: string; // module, system, userGroup
      name: string;
      description: string;
    }>,
    nfrItems: [] as Array<{
      id: string;
      category: string; // performance, security, reliability, usability
      requirement: string;
      metric: string;
    }>,
    
    // Acceptance Criteria
    testScenarios: [] as Array<{
      id: string;
      type: string; // positive, negative, edge
      scenario: string;
      expectedResult: string;
    }>,
    acceptanceCriteria: [] as Array<{
      id: string;
      criterion: string;
      verificationMethod: string;
    }>,
    outOfScopeItems: [] as Array<{
      id: string;
      item: string;
    }>,
    assumptionItems: [] as Array<{
      id: string;
      assumption: string;
    }>,
    
    // Report Format
    reportFormats: ["PDF"] as string[],
    csvDelimiter: "comma" as string,
    
    // JSON Schema (for JSON output format)
    jsonSchema: [] as Array<{
      id: string;
      name: string;
      type: "string" | "number" | "boolean" | "date" | "object" | "array";
      description?: string;
      sample?: string;
      sourceColumn?: string;
      children?: Array<any>;
    }>,
    
    // JSON Request Structure
    jsonReportType: "F_RP_YOUR_REPORT_NAME_JSON" as string,
    jsonRequestParams: [] as Array<{
      id: string;
      name: string;
      type: "string" | "number" | "boolean" | "date";
      sample?: string;
      description?: string;
    }>,
    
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

  // Enforce JSON exclusivity - when JSON is in reportFormats, ensure delivery channel is API-only
  useEffect(() => {
    if (formData.reportFormats.includes("JSON")) {
      // Ensure only JSON format is selected (no other formats)
      if (formData.reportFormats.length !== 1) {
        setFormData(prev => ({ ...prev, reportFormats: ["JSON"] }));
      }
      // Ensure delivery channel is API-only
      if (formData.deliveryChannels.length !== 1 || !formData.deliveryChannels.includes("API")) {
        setFormData(prev => ({ ...prev, deliveryChannels: ["API"] }));
      }
    }
  }, [formData.reportFormats]);

  // Redirect if no bundle
  if (!bundle) {
    navigate("/");
    return null;
  }

  const workplaceOptions = bundle.workplaces?.options || [];
  const logoInputRef = useRef<HTMLInputElement>(null);
  
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showValidationPanel, setShowValidationPanel] = useState(false);
  const [sectionErrors, setSectionErrors] = useState<Map<string, ValidationError[]>>(new Map());
  
  const handleValidate = () => {
    const result = validateConsultation(formData);
    setValidationResult(result);
    
    const allIssues = [...result.errors, ...result.warnings];
    const grouped = groupErrorsBySection(allIssues);
    setSectionErrors(grouped);
    
    if (result.isValid && result.warnings.length === 0) {
      toast({
        title: "All checks passed!",
        description: "Your report configuration looks good.",
      });
      setShowValidationPanel(false);
    } else {
      setShowValidationPanel(true);
      if (result.errors.length > 0) {
        toast({
          title: `Found ${result.errors.length} issue${result.errors.length > 1 ? 's' : ''}`,
          description: result.warnings.length > 0 ? `Plus ${result.warnings.length} warning${result.warnings.length > 1 ? 's' : ''}` : "Please review and fix the errors.",
          variant: "destructive"
        });
      } else {
        toast({
          title: `${result.warnings.length} warning${result.warnings.length > 1 ? 's' : ''} found`,
          description: "Review the suggestions to improve your report.",
        });
      }
    }
  };
  
  const getSectionErrorCount = (section: string) => {
    const errors = sectionErrors.get(section) || [];
    return {
      errors: errors.filter(e => e.severity === "error").length,
      warnings: errors.filter(e => e.severity === "warning").length
    };
  };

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

  // Helper: Convert columns to JSON schema (grouped columns become objects)
  const columnsToJsonSchema = (columns: any[]) => {
    const groupMap = new Map<string, any[]>();
    const ungrouped: any[] = [];
    
    columns.forEach((col: any) => {
      if (col.group && col.group.trim()) {
        const groupName = col.group.trim();
        if (!groupMap.has(groupName)) {
          groupMap.set(groupName, []);
        }
        groupMap.get(groupName)!.push(col);
      } else {
        ungrouped.push(col);
      }
    });
    
    const schema: any[] = [];
    
    // Add grouped columns as objects
    groupMap.forEach((groupCols, groupName) => {
      const children = groupCols.map((col: any) => ({
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: col.header?.toLowerCase().replace(/\s+/g, '_') || "",
        type: col.dataType === "number" ? "number" : col.dataType === "date" ? "date" : "string" as const,
        description: col.description || "",
        sample: col.sample || "",
        sourceColumn: col.header || ""
      }));
      
      schema.push({
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: groupName.toLowerCase().replace(/\s+/g, '_'),
        type: "object" as const,
        description: `Group: ${groupName}`,
        children
      });
    });
    
    // Add ungrouped columns as simple fields
    ungrouped.forEach((col: any) => {
      schema.push({
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: col.header?.toLowerCase().replace(/\s+/g, '_') || "",
        type: col.dataType === "number" ? "number" : col.dataType === "date" ? "date" : "string" as const,
        description: col.description || "",
        sample: col.sample || "",
        sourceColumn: col.header || ""
      });
    });
    
    return schema;
  };

  // Helper: Convert JSON schema back to columns
  const jsonSchemaToColumns = (schema: any[]) => {
    const columns: any[] = [];
    
    const snakeToTitle = (str: string) => str?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) || "";
    
    const processField = (field: any, group?: string) => {
      if (field.type === "object" && field.children?.length > 0) {
        // Object becomes a group - process children with group name
        const groupName = field.description?.replace('Group: ', '') || snakeToTitle(field.name);
        field.children.forEach((child: any) => {
          processField(child, groupName);
        });
      } else if (field.type === "array" && field.children?.length > 0) {
        // Array of objects - process children with array name as group
        const groupName = snakeToTitle(field.name);
        field.children.forEach((child: any) => {
          processField(child, groupName);
        });
      } else {
        // Simple field becomes a column (snake_case → Title Case)
        columns.push({
          id: `col-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          header: field.sourceColumn || snakeToTitle(field.name),
          description: field.description || "",
          sample: field.sample || "",
          dataType: field.type === "number" ? "number" : field.type === "date" ? "date" : "string",
          group: group || ""
        });
      }
    };
    
    schema.forEach(field => processField(field));
    return columns;
  };

  const handleFormatToggle = (format: string) => {
    const current = formData.reportFormats || [];
    
    // JSON is exclusive - when selected, only JSON; when deselected, clear all
    if (format === "JSON") {
      if (current.includes("JSON")) {
        // Switching FROM JSON - transfer jsonRequestParams back to filters, jsonSchema back to columns
        // Convert snake_case to Title Case for filter names
        const snakeToTitle = (str: string) => str?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) || "";
        const transferredFilters = formData.jsonRequestParams.map((param: any) => ({
          id: `filter-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: snakeToTitle(param.name),
          sample: param.sample || "",
          required: param.required || false,
          defaultValue: param.sample || "",
          description: param.description || ""
        }));
        
        const transferredColumns = jsonSchemaToColumns(formData.jsonSchema);
        
        setFormData(prev => ({
          ...prev,
          reportFormats: [],
          filters: transferredFilters.length > 0 ? transferredFilters : prev.filters,
          columns: transferredColumns.length > 0 ? transferredColumns : prev.columns,
          jsonSchema: [],
          jsonRequestParams: [],
          jsonReportType: "F_RP_YOUR_REPORT_NAME_JSON"
        }));
      } else {
        // Switching TO JSON - transfer filters to jsonRequestParams, columns to jsonSchema
        // Convert filter names to snake_case for JSON params
        const toSnakeCase = (str: string) => str?.toLowerCase().replace(/\s+/g, '_') || "";
        const transferredParams = formData.filters.map((filter: any) => ({
          id: `param-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: toSnakeCase(filter.name),
          type: "string" as const,
          sample: filter.sample || filter.defaultValue || "",
          description: filter.description || "",
          required: filter.required || false
        }));
        
        const transferredSchema = columnsToJsonSchema(formData.columns);
        
        setFormData(prev => ({
          ...prev,
          reportFormats: ["JSON"],
          deliveryChannels: ["API"],
          jsonRequestParams: transferredParams.length > 0 ? transferredParams : prev.jsonRequestParams,
          jsonSchema: transferredSchema.length > 0 ? transferredSchema : prev.jsonSchema,
          filters: [],
          columns: []
        }));
      }
      return;
    }
    
    // CSV is exclusive
    if (format === "CSV") {
      if (current.includes("CSV")) {
        handleInputChange("reportFormats", []);
      } else {
        handleInputChange("reportFormats", ["CSV"]);
      }
    } else {
      // PDF/Excel - can't select if JSON or CSV is active
      if (current.includes("CSV") || current.includes("JSON")) {
        return;
      }
      const updated = current.includes(format)
        ? current.filter((f: string) => f !== format)
        : [...current, format];
      handleInputChange("reportFormats", updated);
    }
  };

  const isCSVOnly = formData.reportFormats.includes("CSV");
  const isJSONOnly = formData.reportFormats.includes("JSON");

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

  const handleFilterDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.filters.findIndex((f: any) => f.id === active.id);
      const newIndex = prev.filters.findIndex((f: any) => f.id === over.id);
      
      if (oldIndex === -1 || newIndex === -1) return prev;
      
      return {
        ...prev,
        filters: arrayMove(prev.filters, oldIndex, newIndex)
      };
    });
  };

  // Edge Case Scenario management functions
  const addEdgeCaseScenario = () => {
    const newScenario = {
      id: `edge-${Date.now()}`,
      title: "",
      impact: "",
      mitigation: ""
    };
    handleInputChange("edgeCaseScenarios", [...formData.edgeCaseScenarios, newScenario]);
  };

  const updateEdgeCaseScenario = (id: string, field: string, value: string) => {
    const updated = formData.edgeCaseScenarios.map((s: any) => 
      s.id === id ? { ...s, [field]: value } : s
    );
    handleInputChange("edgeCaseScenarios", updated);
  };

  const removeEdgeCaseScenario = (id: string) => {
    handleInputChange("edgeCaseScenarios", formData.edgeCaseScenarios.filter((s: any) => s.id !== id));
  };

  const handleEdgeCaseDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.edgeCaseScenarios.findIndex((s: any) => s.id === active.id);
      const newIndex = prev.edgeCaseScenarios.findIndex((s: any) => s.id === over.id);
      
      if (oldIndex === -1 || newIndex === -1) return prev;
      
      return {
        ...prev,
        edgeCaseScenarios: arrayMove(prev.edgeCaseScenarios, oldIndex, newIndex)
      };
    });
  };

  const addEdgeCaseTemplate = (templateType: string) => {
    const templates: Record<string, { title: string; impact: string; mitigation: string }> = {
      "noData": {
        title: "No data matching filters",
        impact: "Report generates with empty data section",
        mitigation: "Display 'No data found' message with applied filter values"
      },
      "longPeriod": {
        title: "Long data period request",
        impact: "Report generation may take significant time or timeout",
        mitigation: "Implement pagination or limit maximum date range"
      },
      "largeDataset": {
        title: "Dataset exceeds row limit",
        impact: "Report may be truncated or fail to generate",
        mitigation: "Show warning and truncate to maximum rows with notification"
      },
      "timeout": {
        title: "Generation timeout",
        impact: "Report fails to complete within allowed time",
        mitigation: "Queue for background processing and notify user when ready"
      }
    };
    
    const template = templates[templateType];
    if (template) {
      const newScenario = {
        id: `edge-${Date.now()}`,
        ...template
      };
      handleInputChange("edgeCaseScenarios", [...formData.edgeCaseScenarios, newScenario]);
    }
  };

  // Impact Zones management
  const addImpactZone = () => {
    const newZone = {
      id: `zone-${Date.now()}`,
      zone: "module",
      name: "",
      description: ""
    };
    handleInputChange("impactZones", [...formData.impactZones, newZone]);
  };

  const updateImpactZone = (id: string, field: string, value: string) => {
    const updated = formData.impactZones.map((z: any) => 
      z.id === id ? { ...z, [field]: value } : z
    );
    handleInputChange("impactZones", updated);
  };

  const removeImpactZone = (id: string) => {
    handleInputChange("impactZones", formData.impactZones.filter((z: any) => z.id !== id));
  };

  const handleImpactZoneDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.impactZones.findIndex((z: any) => z.id === active.id);
      const newIndex = prev.impactZones.findIndex((z: any) => z.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, impactZones: arrayMove(prev.impactZones, oldIndex, newIndex) };
    });
  };

  // NFR Items management
  const addNfrItem = () => {
    const newNfr = {
      id: `nfr-${Date.now()}`,
      category: "performance",
      requirement: "",
      metric: ""
    };
    handleInputChange("nfrItems", [...formData.nfrItems, newNfr]);
  };

  const updateNfrItem = (id: string, field: string, value: string) => {
    const updated = formData.nfrItems.map((n: any) => 
      n.id === id ? { ...n, [field]: value } : n
    );
    handleInputChange("nfrItems", updated);
  };

  const removeNfrItem = (id: string) => {
    handleInputChange("nfrItems", formData.nfrItems.filter((n: any) => n.id !== id));
  };

  const handleNfrDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.nfrItems.findIndex((n: any) => n.id === active.id);
      const newIndex = prev.nfrItems.findIndex((n: any) => n.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, nfrItems: arrayMove(prev.nfrItems, oldIndex, newIndex) };
    });
  };

  // Test Scenarios management
  const addTestScenario = () => {
    const newScenario = {
      id: `test-${Date.now()}`,
      type: "positive",
      scenario: "",
      expectedResult: ""
    };
    handleInputChange("testScenarios", [...formData.testScenarios, newScenario]);
  };

  const updateTestScenario = (id: string, field: string, value: string) => {
    const updated = formData.testScenarios.map((t: any) => 
      t.id === id ? { ...t, [field]: value } : t
    );
    handleInputChange("testScenarios", updated);
  };

  const removeTestScenario = (id: string) => {
    handleInputChange("testScenarios", formData.testScenarios.filter((t: any) => t.id !== id));
  };

  const handleTestScenarioDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.testScenarios.findIndex((t: any) => t.id === active.id);
      const newIndex = prev.testScenarios.findIndex((t: any) => t.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, testScenarios: arrayMove(prev.testScenarios, oldIndex, newIndex) };
    });
  };

  // Acceptance Criteria management
  const addAcceptanceCriterion = () => {
    const newCriterion = {
      id: `ac-${Date.now()}`,
      criterion: "",
      verificationMethod: ""
    };
    handleInputChange("acceptanceCriteria", [...formData.acceptanceCriteria, newCriterion]);
  };

  const updateAcceptanceCriterion = (id: string, field: string, value: string) => {
    const updated = formData.acceptanceCriteria.map((c: any) => 
      c.id === id ? { ...c, [field]: value } : c
    );
    handleInputChange("acceptanceCriteria", updated);
  };

  const removeAcceptanceCriterion = (id: string) => {
    handleInputChange("acceptanceCriteria", formData.acceptanceCriteria.filter((c: any) => c.id !== id));
  };

  const handleAcceptanceCriteriaDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.acceptanceCriteria.findIndex((c: any) => c.id === active.id);
      const newIndex = prev.acceptanceCriteria.findIndex((c: any) => c.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, acceptanceCriteria: arrayMove(prev.acceptanceCriteria, oldIndex, newIndex) };
    });
  };

  // Out of Scope Items management
  const addOutOfScopeItem = () => {
    const newItem = {
      id: `oos-${Date.now()}`,
      item: ""
    };
    handleInputChange("outOfScopeItems", [...formData.outOfScopeItems, newItem]);
  };

  const updateOutOfScopeItem = (id: string, value: string) => {
    const updated = formData.outOfScopeItems.map((i: any) => 
      i.id === id ? { ...i, item: value } : i
    );
    handleInputChange("outOfScopeItems", updated);
  };

  const removeOutOfScopeItem = (id: string) => {
    handleInputChange("outOfScopeItems", formData.outOfScopeItems.filter((i: any) => i.id !== id));
  };

  const handleOutOfScopeDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.outOfScopeItems.findIndex((i: any) => i.id === active.id);
      const newIndex = prev.outOfScopeItems.findIndex((i: any) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, outOfScopeItems: arrayMove(prev.outOfScopeItems, oldIndex, newIndex) };
    });
  };

  // Assumption Items management
  const addAssumptionItem = () => {
    const newItem = {
      id: `asm-${Date.now()}`,
      assumption: ""
    };
    handleInputChange("assumptionItems", [...formData.assumptionItems, newItem]);
  };

  const updateAssumptionItem = (id: string, value: string) => {
    const updated = formData.assumptionItems.map((i: any) => 
      i.id === id ? { ...i, assumption: value } : i
    );
    handleInputChange("assumptionItems", updated);
  };

  const removeAssumptionItem = (id: string) => {
    handleInputChange("assumptionItems", formData.assumptionItems.filter((i: any) => i.id !== id));
  };

  const handleAssumptionsDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setFormData(prev => {
      const oldIndex = prev.assumptionItems.findIndex((i: any) => i.id === active.id);
      const newIndex = prev.assumptionItems.findIndex((i: any) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, assumptionItems: arrayMove(prev.assumptionItems, oldIndex, newIndex) };
    });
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

  const handleMergeChange = (colId: string, isChecked: boolean, colHeader: string) => {
    setFormData(prev => {
      let updatedColumns = prev.columns.map((c: any) => 
        c.id === colId 
          ? { ...c, isMergeColumn: isChecked, childColumns: isChecked ? c.childColumns : [] } 
          : c
      );
      
      if (!isChecked) {
        const thisColIndex = prev.columns.findIndex((c: any) => c.id === colId);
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
      
      if (isChecked && colHeader) {
        const existingGrouping = updatedGroupings.find((g: any) => g.field === colHeader);
        if (!existingGrouping) {
          updatedGroupings = [...updatedGroupings, {
            id: `group-auto-${colId}`,
            field: colHeader,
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
  };

  const removeColumn = (id: string) => {
    handleInputChange("columns", formData.columns.filter((col: any) => col.id !== id));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleColumnDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.columns.findIndex((col: any) => col.id === active.id);
      const newIndex = prev.columns.findIndex((col: any) => col.id === over.id);
      
      if (oldIndex === -1 || newIndex === -1) return prev;
      
      const reorderedColumns = arrayMove(prev.columns, oldIndex, newIndex);
      
      let finalColumns: any[] = [];
      
      for (let idx = 0; idx < reorderedColumns.length; idx++) {
        const col: any = reorderedColumns[idx];
        const nextColumn: any = reorderedColumns[idx + 1];
        const isLastColumn = idx === reorderedColumns.length - 1;
        
        if (!col.isMergeColumn) {
          finalColumns.push({ ...col, childColumns: [] });
          continue;
        }
        
        if (isLastColumn) {
          finalColumns.push({ ...col, isMergeColumn: false, childColumns: [] });
          continue;
        }
        
        const isFirstColumn = idx === 0;
        const prevFinalColumn = idx > 0 ? finalColumns[idx - 1] : null;
        const isPrevMergeWithThis = prevFinalColumn?.isMergeColumn && 
                                     prevFinalColumn?.childColumns?.includes(col.id);
        const canBeMerge = isFirstColumn || isPrevMergeWithThis;
        
        if (!canBeMerge) {
          finalColumns.push({ ...col, isMergeColumn: false, childColumns: [] });
          continue;
        }
        
        const hasValidChild = col.childColumns?.includes(nextColumn?.id);
        if (hasValidChild) {
          finalColumns.push(col);
        } else {
          finalColumns.push({ ...col, childColumns: [nextColumn.id] });
        }
      }
      
      const mergeColumnHeaders = finalColumns
        .filter((c: any) => c.isMergeColumn && c.header)
        .map((c: any) => c.header);
      
      let updatedGroupings = prev.groupings.filter((g: any) => 
        !g.id.startsWith('group-auto-') || mergeColumnHeaders.includes(g.field)
      );
      
      finalColumns.forEach((col: any) => {
        if (col.isMergeColumn && col.header) {
          const existingGrouping = updatedGroupings.find((g: any) => g.field === col.header);
          if (!existingGrouping) {
            updatedGroupings.push({
              id: `group-auto-${col.id}`,
              field: col.header,
              showHeader: true
            });
          }
        }
      });
      
      return {
        ...prev,
        columns: finalColumns,
        groupings: updatedGroupings
      };
    });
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

  const handleInfoLineDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.headerInfo.findIndex((info: any) => info.id === active.id);
      const newIndex = prev.headerInfo.findIndex((info: any) => info.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, headerInfo: arrayMove(prev.headerInfo, oldIndex, newIndex) };
    });
  };

  const handleSignatureDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.signatures.findIndex((sig: any) => sig.id === active.id);
      const newIndex = prev.signatures.findIndex((sig: any) => sig.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, signatures: arrayMove(prev.signatures, oldIndex, newIndex) };
    });
  };

  const handleSortingRuleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setFormData(prev => {
      const oldIndex = prev.sortingRules.findIndex((r: any) => r.id === active.id);
      const newIndex = prev.sortingRules.findIndex((r: any) => r.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return { ...prev, sortingRules: arrayMove(prev.sortingRules, oldIndex, newIndex) };
    });
  };

  const updateSortingRule = (id: string, field: string, value: string) => {
    const updated = formData.sortingRules.map((r: any) =>
      r.id === id ? { ...r, [field]: value } : r
    );
    handleInputChange("sortingRules", updated);
  };

  const removeSortingRule = (id: string) => {
    handleInputChange("sortingRules", formData.sortingRules.filter((r: any) => r.id !== id));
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

  const handleDownloadJasperTemplate = async () => {
    try {
      const jrxml = await generateJasperTemplateJRXML(formData);
      const filename = `${formData.reportName || 'Report'}_Template.jrxml`;
      downloadJRXML(jrxml, filename.replace(/[^a-zA-Z0-9_\-\.]/g, '_'));
      toast({
        title: "Downloaded",
        description: "Jasper Reports template has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate Jasper template.",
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
              {isJSONOnly ? (
                <div className="space-y-4">
                  {/* JSON Request Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                      <Braces className="w-4 h-4" />
                      JSON Request
                    </div>
                    <JsonRequestPreview 
                      reportType={formData.jsonReportType} 
                      params={formData.jsonRequestParams} 
                    />
                  </div>
                  
                  {/* JSON Response Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-orange-600">
                      <Braces className="w-4 h-4" />
                      JSON Response
                    </div>
                    <JsonPreview schema={formData.jsonSchema} />
                    {formData.jsonSchema.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4">
                        Define fields in the JSON Response Structure section to see the preview
                      </p>
                    )}
                  </div>
                </div>
              ) : (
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
                  dataSearchDepth={formData.dataSearchDepth}
                  edgeCaseScenarios={formData.edgeCaseScenarios}
                  impactZones={formData.impactZones}
                  nfrItems={formData.nfrItems}
                  testScenarios={formData.testScenarios}
                  acceptanceCriteria={formData.acceptanceCriteria}
                  outOfScopeItems={formData.outOfScopeItems}
                  assumptionItems={formData.assumptionItems}
                />
              )}
              
              {/* Action Buttons */}
              <div className="mt-4 flex flex-col gap-3">
                {/* Validate Button */}
                <Button
                  type="button"
                  onClick={handleValidate}
                  variant="outline"
                  className="w-full gap-2 border-amber-300 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Validate Report Setup
                </Button>
                
                {/* Validation Results Panel */}
                {showValidationPanel && validationResult && (
                  <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b">
                      <div className="flex items-center gap-2">
                        {validationResult.errors.length > 0 ? (
                          <XCircle className="w-4 h-4 text-red-500" />
                        ) : validationResult.warnings.length > 0 ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                        <span className="text-xs font-medium">
                          {validationResult.errors.length > 0 
                            ? `${validationResult.errors.length} Error${validationResult.errors.length > 1 ? 's' : ''}`
                            : validationResult.warnings.length > 0 
                              ? `${validationResult.warnings.length} Warning${validationResult.warnings.length > 1 ? 's' : ''}`
                              : 'All Checks Passed'}
                        </span>
                      </div>
                      <button 
                        onClick={() => setShowValidationPanel(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto">
                      {Array.from(sectionErrors.entries()).map(([section, issues]) => (
                        <div key={section} className="border-b last:border-b-0">
                          <div className="px-3 py-2 bg-gray-50/50 flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-600">
                              {getSectionDisplayName(section)}
                            </span>
                            <span className="text-xs text-gray-400">
                              ({issues.length})
                            </span>
                          </div>
                          <div className="px-3 py-2 space-y-1.5">
                            {issues.map((issue: ValidationError, idx: number) => (
                              <div 
                                key={idx}
                                className={`flex items-start gap-2 text-xs ${
                                  issue.severity === "error" ? "text-red-600" : "text-amber-600"
                                }`}
                              >
                                {issue.severity === "error" ? (
                                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                ) : (
                                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                )}
                                <span>{issue.message}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Download Buttons */}
                <div className="space-y-2">
                  <Button
                    type="button"
                    onClick={handleDownloadTechnicalDescription}
                    className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
                  >
                    <FileDown className="w-4 h-4" />
                    Download Technical Description
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Export complete report specification as HTML document with all settings and data
                  </p>
                </div>
                
                {/* JRXML Template Button - only show for non-JSON formats */}
                {!isJSONOnly && (
                  <div className="space-y-2 pt-2 border-t">
                    <Button
                      type="button"
                      onClick={handleDownloadJasperTemplate}
                      variant="outline"
                      className="w-full gap-2 border-orange-300 text-orange-700 hover:bg-orange-50 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-950"
                    >
                      <FileDown className="w-4 h-4" />
                      Download JRXML Template
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      Export Jasper Reports template file for report engine integration
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right side - Unified Accordion */}
            <div>
              <Accordion type="multiple" defaultValue={[]} className="w-full">
            
            {/* Report Definition Section - FIRST */}
            <AccordionItem value="identity">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  Report Definition
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.reportName || "Untitled"})
                  </span>
                  {getSectionErrorCount("report-definition").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("report-definition").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("report-definition").errors === 0 && getSectionErrorCount("report-definition").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("report-definition").warnings} warning(s)`} />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="p-4 border rounded-xl bg-gradient-to-br from-blue-500/10 to-card dark:from-blue-500/20 shadow-sm space-y-4">
                  {/* Two-Column Layout: Title + Category */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground block">
                        Report Title <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Input
                          placeholder="Enter report title"
                          value={formData.reportName}
                          onChange={(e) => handleInputChange("reportName", e.target.value)}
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
                        {["Financial", "Regulations", "Operations", "Other"].map((cat, idx) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleInputChange("reportCategory", cat)}
                            className={`flex-1 px-2 py-1.5 text-xs font-medium border transition-all ${idx === 0 ? 'rounded-l-lg' : ''} ${idx === 3 ? 'rounded-r-lg' : ''} ${formData.reportCategory === cat ? 'bg-blue-500 text-white border-blue-500' : 'bg-background border-border hover:border-blue-500/50'}`}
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
                              handleInputChange("reportDescription", aiDescription);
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
                          handleInputChange("reportDescription", e.target.value);
                        }
                      }}
                      className="min-h-[60px] resize-none transition-all focus:min-h-[100px]"
                      style={{
                        height: formData.reportDescription ? Math.max(60, Math.min(150, 60 + (formData.reportDescription.split('\n').length - 1) * 20 + (formData.reportDescription.length / 50) * 5)) : 60
                      }}
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Overview Section - Format, Delivery, Language, Settings */}
            <AccordionItem value="overview">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-500" />
                  Report Overview
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.reportFormats.join("/") || "PDF"}, {formData.layout}, {formData.language === "Other" ? formData.specifyLanguage || "Other" : "EN"})
                  </span>
                  {getSectionErrorCount("report-format").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("report-format").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("report-format").errors === 0 && getSectionErrorCount("report-format").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("report-format").warnings} warning(s)`} />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  {/* Format & Language Row */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Report Format */}
                    <div className="p-3 border rounded-xl bg-gradient-to-br from-violet-500/10 to-card dark:from-violet-500/20">
                      <label className="text-xs font-medium text-muted-foreground block mb-2">Output Format</label>
                      <div className="flex gap-1">
                        {["PDF", "Excel", "CSV", "JSON"].map((format, idx) => {
                          const isExclusive = isCSVOnly || isJSONOnly;
                          const isDisabled = isExclusive && !formData.reportFormats.includes(format);
                          const isFirst = idx === 0;
                          const isLast = idx === 3;
                          const isSelected = formData.reportFormats.includes(format);
                          const isJSON = format === "JSON";
                          return (
                            <button
                              key={format}
                              type="button"
                              disabled={isDisabled}
                              onClick={() => !isDisabled && handleFormatToggle(format)}
                              className={`flex-1 px-2 py-1.5 text-xs font-medium border transition-all ${isFirst ? 'rounded-l-lg' : ''} ${isLast ? 'rounded-r-lg' : ''} ${isSelected ? (isJSON ? 'bg-orange-500 text-white border-orange-500' : 'bg-violet-500 text-white border-violet-500') : 'bg-background border-border hover:border-violet-500/50'} ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                            >
                              {format}
                            </button>
                          );
                        })}
                      </div>
                      {formData.reportFormats.includes("CSV") && (
                        <div className="mt-2 flex gap-1">
                          {["comma", "semicolon", "tab"].map((delim, idx) => (
                            <button
                              key={delim}
                              type="button"
                              onClick={() => handleInputChange("csvDelimiter", delim)}
                              className={`flex-1 px-2 py-1 text-xs rounded-md border transition-all ${formData.csvDelimiter === delim ? 'bg-amber-500 text-white border-amber-500' : 'bg-background border-border hover:border-amber-500/50'}`}
                            >
                              {delim === "comma" ? "," : delim === "semicolon" ? ";" : "Tab"}
                            </button>
                          ))}
                        </div>
                      )}
                      {isJSONOnly && (
                        <p className="mt-2 text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                          API-only format. Delivery channel locked to API.
                        </p>
                      )}
                    </div>

                    {/* Language - hidden for JSON format */}
                    {!isJSONOnly && (
                      <div className="p-3 border rounded-xl bg-gradient-to-br from-sky-500/10 to-card dark:from-sky-500/20">
                        <label className="text-xs font-medium text-muted-foreground block mb-2">Language</label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleLanguageChange("English")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-l-lg border transition-all ${formData.language === "English" ? 'bg-sky-500 text-white border-sky-500' : 'bg-background border-border hover:border-sky-500/50'}`}
                          >
                            English
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLanguageChange("Other")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-r-lg border transition-all ${formData.language === "Other" ? 'bg-sky-500 text-white border-sky-500' : 'bg-background border-border hover:border-sky-500/50'}`}
                          >
                            Other
                          </button>
                        </div>
                        {formData.language === "Other" && (
                          <Input
                            placeholder="Specify language"
                            value={formData.specifyLanguage}
                            onChange={(e) => handleInputChange("specifyLanguage", e.target.value)}
                            className="h-7 text-xs mt-2"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Layout & Page Format Row - hidden for JSON format */}
                  {!isJSONOnly && (
                    <div className="grid grid-cols-2 gap-4">
                      {/* Layout */}
                      <div className="p-3 border rounded-xl bg-gradient-to-br from-slate-500/10 to-card dark:from-slate-500/20">
                        <label className="text-xs font-medium text-muted-foreground block mb-2">Page Layout</label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleInputChange("layout", "Portrait")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-l-lg border transition-all ${formData.layout === "Portrait" ? 'bg-slate-600 text-white border-slate-600' : 'bg-background border-border hover:border-slate-500/50'}`}
                          >
                            Portrait
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInputChange("layout", "Landscape")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-r-lg border transition-all ${formData.layout === "Landscape" ? 'bg-slate-600 text-white border-slate-600' : 'bg-background border-border hover:border-slate-500/50'}`}
                          >
                            Landscape
                          </button>
                        </div>
                      </div>

                      {/* Page Format */}
                      <div className="p-3 border rounded-xl bg-gradient-to-br from-slate-500/10 to-card dark:from-slate-500/20">
                        <label className="text-xs font-medium text-muted-foreground block mb-2">Page Size</label>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleInputChange("pageFormat", "A4")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-l-lg border transition-all ${formData.pageFormat === "A4" ? 'bg-slate-600 text-white border-slate-600' : 'bg-background border-border hover:border-slate-500/50'}`}
                          >
                            A4
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInputChange("pageFormat", "A3")}
                            className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-r-lg border transition-all ${formData.pageFormat === "A3" ? 'bg-slate-600 text-white border-slate-600' : 'bg-background border-border hover:border-slate-500/50'}`}
                          >
                            A3
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delivery Channels */}
                  <div className={`p-3 border rounded-xl bg-gradient-to-br ${isJSONOnly ? 'from-orange-500/10 to-card dark:from-orange-500/20' : 'from-green-500/10 to-card dark:from-green-500/20'}`}>
                    <label className="text-xs font-medium text-muted-foreground block mb-2">
                      Delivery Channels
                      <span className="ml-2 text-muted-foreground/70">({formData.deliveryChannels.length} selected)</span>
                      {isJSONOnly && <span className="ml-2 text-orange-500">(locked to API)</span>}
                    </label>
                    {isJSONOnly ? (
                      <div className="flex gap-1.5">
                        <span className="px-3 py-1.5 text-xs font-medium rounded-lg bg-orange-500 text-white border border-orange-500">
                          API
                        </span>
                        <span className="text-xs text-muted-foreground italic self-center">
                          JSON format requires API delivery channel
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {workplaceOptions.map((channel) => (
                          <button
                            key={channel}
                            type="button"
                            onClick={() => handleDeliveryChannelToggle(channel)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${formData.deliveryChannels.includes(channel) ? 'bg-green-500 text-white border-green-500' : 'bg-background border-border hover:border-green-500/50'}`}
                          >
                            {channel}
                          </button>
                        ))}
                      </div>
                    )}
                    {!isJSONOnly && workplaceOptions.length === 0 && (
                      <p className="text-xs text-amber-500 dark:text-amber-400 italic">
                        No workplaces defined in bundle
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            
            {/* JSON Configuration Section - Only shown when JSON format is selected */}
            {isJSONOnly && (
              <AccordionItem value="jsonConfig">
                <AccordionTrigger className="text-sm font-semibold">
                  <div className="flex items-center gap-2">
                    <Braces className="w-4 h-4 text-orange-500" />
                    JSON API Structure
                    <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                      (Request: {formData.jsonRequestParams.length} params, Response: {formData.jsonSchema.length} fields)
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                  {/* JSON Request Structure */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-blue-500/10 to-card dark:from-blue-500/20 shadow-sm">
                    <JsonRequestBuilder
                      reportType={formData.jsonReportType}
                      params={formData.jsonRequestParams}
                      onReportTypeChange={(value) => handleInputChange("jsonReportType", value)}
                      onParamsChange={(params) => handleInputChange("jsonRequestParams", params)}
                    />
                  </div>
                  
                  {/* JSON Response Structure */}
                  <div className="p-4 border rounded-xl bg-gradient-to-br from-orange-500/10 to-card dark:from-orange-500/20 shadow-sm space-y-4">
                    <p className="text-xs text-muted-foreground">
                      Define the structure of the JSON response. Add fields, nested objects, and arrays to match your API requirements.
                    </p>
                    <JsonSchemaBuilder
                      schema={formData.jsonSchema}
                      onChange={(schema) => handleInputChange("jsonSchema", schema)}
                      columns={formData.columns.map((col: { id: string; header: string }) => ({ id: col.id, header: col.header }))}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Report Header Info Section - hidden for JSON format */}
            {!isJSONOnly && (
            <AccordionItem value="headerInfo">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-500" />
                  Report Header
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.headerInfo.length} info lines)
                  </span>
                  {getSectionErrorCount("page-template").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("page-template").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("page-template").errors === 0 && getSectionErrorCount("page-template").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("page-template").warnings} warning(s)`} />
                  )}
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
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleInfoLineDragEnd}
                    >
                      <SortableContext
                        items={formData.headerInfo.map((info: any) => info.id)}
                        strategy={rectSortingStrategy}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {formData.headerInfo.map((info: any, index: number) => (
                            <SortableInfoLineCard
                              key={info.id}
                              info={info}
                              index={index}
                              onUpdate={updateHeaderInfo}
                              onRemove={removeHeaderInfo}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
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
            )}

            {/* Filters Section - hidden for JSON format (use JSON Request Params instead) */}
            {!isJSONOnly && (
            <AccordionItem value="filters">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-amber-500" />
                  Report Filters
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.filters.length} filters)
                  </span>
                  {getSectionErrorCount("filters").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("filters").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("filters").errors === 0 && getSectionErrorCount("filters").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("filters").warnings} warning(s)`} />
                  )}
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
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleFilterDragEnd}
                    >
                      <SortableContext
                        items={formData.filters.map((f: any) => f.id)}
                        strategy={rectSortingStrategy}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {formData.filters.map((filter: any, index: number) => (
                            <SortableFilterCard
                              key={filter.id}
                              filter={filter}
                              index={index}
                              onUpdate={updateFilter}
                              onRemove={removeFilter}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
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
            )}

            {/* Data Coverage & Edge Cases Section */}
            <AccordionItem value="dataCoverage">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-500" />
                  Data Coverage & Edge Cases
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.edgeCaseScenarios.length} scenarios)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-6">
                  {/* Data Search Depth */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-cyan-500" />
                      <h4 className="text-sm font-semibold text-foreground">Data Search Depth</h4>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Select the maximum period for data retrieval when generating the report.
                    </p>
                    <div className="flex rounded-lg border bg-muted/30 p-1 w-fit">
                      <button
                        type="button"
                        onClick={() => handleInputChange("dataSearchDepth", "oneDay")}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                          formData.dataSearchDepth === "oneDay"
                            ? "bg-cyan-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        One Day
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInputChange("dataSearchDepth", "activeSchema")}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                          formData.dataSearchDepth === "activeSchema"
                            ? "bg-cyan-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        Days in Active Schema
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInputChange("dataSearchDepth", "allAvailable")}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                          formData.dataSearchDepth === "allAvailable"
                            ? "bg-cyan-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        All Available Data
                      </button>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border" />

                  {/* Edge Case Scenarios */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-orange-500" />
                        <h4 className="text-sm font-semibold text-foreground">
                          Edge Case Scenarios
                          <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                            ({formData.edgeCaseScenarios.length} scenarios)
                          </span>
                        </h4>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={addEdgeCaseScenario}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Scenario
                      </Button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Define edge cases and boundary scenarios for report generation (e.g., no data, large datasets, timeouts).
                    </p>

                    {/* Quick Add Templates */}
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs text-muted-foreground">Quick add:</span>
                      <button
                        type="button"
                        onClick={() => addEdgeCaseTemplate("noData")}
                        className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + No data
                      </button>
                      <button
                        type="button"
                        onClick={() => addEdgeCaseTemplate("longPeriod")}
                        className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + Long period
                      </button>
                      <button
                        type="button"
                        onClick={() => addEdgeCaseTemplate("largeDataset")}
                        className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + Large dataset
                      </button>
                      <button
                        type="button"
                        onClick={() => addEdgeCaseTemplate("timeout")}
                        className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + Timeout
                      </button>
                    </div>

                    {/* Scenarios List */}
                    {formData.edgeCaseScenarios.length > 0 ? (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleEdgeCaseDragEnd}
                      >
                        <SortableContext
                          items={formData.edgeCaseScenarios.map((s: any) => s.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {formData.edgeCaseScenarios.map((scenario: any, index: number) => (
                              <SortableEdgeCaseCard
                                key={scenario.id}
                                scenario={scenario}
                                index={index}
                                onUpdate={updateEdgeCaseScenario}
                                onRemove={removeEdgeCaseScenario}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="p-8 border-2 border-dashed border-orange-500/30 rounded-xl text-center bg-orange-500/5 dark:bg-orange-500/10">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-orange-500/20 flex items-center justify-center">
                          <ShieldAlert className="w-6 h-6 text-orange-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">No edge case scenarios defined</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Click "Add Scenario" or use quick templates above
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Report Columns Section - hidden for JSON format */}
            {!isJSONOnly && (
            <AccordionItem value="columns">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-500" />
                  Report Columns
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.columns.length} columns)
                  </span>
                  {getSectionErrorCount("columns").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("columns").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("columns").errors === 0 && getSectionErrorCount("columns").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("columns").warnings} warning(s)`} />
                  )}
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
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleColumnDragEnd}
                    >
                      <SortableContext
                        items={formData.columns.map((col: any) => col.id)}
                        strategy={rectSortingStrategy}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {formData.columns.map((col: any, index: number) => {
                            const colIndex = formData.columns.findIndex((c: any) => c.id === col.id);
                            const isFirstColumn = colIndex === 0;
                            const prevColumn = colIndex > 0 ? formData.columns[colIndex - 1] : null;
                            const isPrevMergeColumn = prevColumn?.isMergeColumn && prevColumn?.childColumns?.includes(col.id);
                            const canBeMergeColumn = isFirstColumn || isPrevMergeColumn;
                            const isLastColumn = colIndex === formData.columns.length - 1;
                            
                            return (
                              <SortableColumnCard
                                key={col.id}
                                col={col}
                                index={index}
                                isFirstColumn={isFirstColumn}
                                isLastColumn={isLastColumn}
                                canBeMergeColumn={canBeMergeColumn}
                                availableChildColumns={getAvailableChildColumns(col.id)}
                                onUpdate={updateColumn}
                                onRemove={removeColumn}
                                onToggleChildColumn={toggleChildColumn}
                                onMergeChange={handleMergeChange}
                              />
                            );
                          })}
                        </div>
                      </SortableContext>
                    </DndContext>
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
            )}

            {/* Data Processing Section - hidden for JSON format */}
            {!isJSONOnly && (
            <AccordionItem value="dataProcessing">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-500" />
                  Data Processing
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.hasTotals ? "Totals" : ""}{formData.hasTotals && formData.groupings.length > 0 ? ", " : ""}{formData.groupings.length} groups, {formData.sortingRules.length} sorts)
                  </span>
                  {getSectionErrorCount("data-processing").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("data-processing").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("data-processing").errors === 0 && getSectionErrorCount("data-processing").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("data-processing").warnings} warning(s)`} />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-6">
                  
                  {/* Report Totals Subsection */}
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <Calculator className="w-4 h-4 text-orange-500" />
                        Report Totals
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Add totals row to the report</p>
                    </div>
                    
                    <div className="p-4 border rounded-xl bg-gradient-to-br from-orange-500/10 to-card dark:from-orange-500/20 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Switch
                            id="hasTotals"
                            checked={formData.hasTotals}
                            onCheckedChange={(checked) => handleInputChange("hasTotals", checked)}
                          />
                          <Label htmlFor="hasTotals" className="font-medium cursor-pointer text-sm">
                            Include totals row(s)
                          </Label>
                        </div>
                        
                        {formData.hasTotals && (
                          <RadioGroup
                            value={formData.totalsPlacement}
                            onValueChange={(value) => handleInputChange("totalsPlacement", value)}
                            className="flex items-center gap-4"
                          >
                            <div className="flex items-center space-x-1.5">
                              <RadioGroupItem value="bottom" id="totalsBottom" className="w-4 h-4" />
                              <Label htmlFor="totalsBottom" className="font-normal text-xs cursor-pointer">Bottom</Label>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <RadioGroupItem value="per-page" id="totalsPerPage" className="w-4 h-4" />
                              <Label htmlFor="totalsPerPage" className="font-normal text-xs cursor-pointer">Per page</Label>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <RadioGroupItem value="both" id="totalsBoth" className="w-4 h-4" />
                              <Label htmlFor="totalsBoth" className="font-normal text-xs cursor-pointer">Both</Label>
                            </div>
                          </RadioGroup>
                        )}
                      </div>
                    </div>
                  </div>
                  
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
                        {formData.groupings.map((grp: any, index: number) => {
                          const isAutoGenerated = grp.id.startsWith('group-auto-');
                          return (
                            <div 
                              key={grp.id} 
                              className={`flex items-center gap-3 p-3 border rounded-lg ${
                                isAutoGenerated 
                                  ? "bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border-purple-300 dark:border-purple-700" 
                                  : "bg-gradient-to-br from-cyan-500/10 to-card dark:from-cyan-500/20"
                              }`}
                            >
                              <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                                isAutoGenerated 
                                  ? "bg-gradient-to-br from-purple-500 to-cyan-500 text-white" 
                                  : "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400"
                              }`}>
                                {index + 1}
                              </span>
                              
                              {isAutoGenerated ? (
                                <div className="flex-1 flex items-center gap-2">
                                  <span className="text-sm font-medium">{grp.field}</span>
                                  <span className="text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full">
                                    from merge column
                                  </span>
                                </div>
                              ) : (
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
                              )}
                              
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
                              
                              {!isAutoGenerated && (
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
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded-lg">
                        {formData.columns.length === 0 
                          ? "Add columns first to define groupings" 
                          : "No groupings defined. Mark columns as 'merge' or add manually."}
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
                          const firstColumn = formData.columns[0];
                          const newTotal = {
                            id: `gtotal-${Date.now()}`,
                            columnId: firstColumn?.id || "",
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
                              <SelectTrigger className="flex-1 h-9">
                                <SelectValue placeholder="Select column" />
                              </SelectTrigger>
                              <SelectContent>
                                {formData.columns.map((col: any) => (
                                  <SelectItem key={col.id} value={col.id}>{col.header || "Untitled"}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <div className="flex gap-0.5">
                              {[
                                { value: "sum", label: "Σ", title: "Sum" },
                                { value: "avg", label: "x̄", title: "Average" },
                                { value: "min", label: "↓", title: "Min" },
                                { value: "max", label: "↑", title: "Max" },
                                { value: "count", label: "#", title: "Count" }
                              ].map((agg, idx, arr) => (
                                <button
                                  key={agg.value}
                                  type="button"
                                  title={agg.title}
                                  onClick={() => {
                                    const updated = formData.groupTotals.map((t: any) =>
                                      t.id === gt.id ? { ...t, aggregationType: agg.value } : t
                                    );
                                    handleInputChange("groupTotals", updated);
                                  }}
                                  className={`px-2.5 py-1.5 text-sm font-medium border transition-all ${
                                    idx === 0 ? "rounded-l-lg" : ""
                                  } ${idx === arr.length - 1 ? "rounded-r-lg" : ""} ${
                                    gt.aggregationType === agg.value 
                                      ? "bg-amber-500 text-white border-amber-500" 
                                      : "bg-background border-border hover:border-amber-500/50"
                                  }`}
                                >
                                  {agg.label}
                                </button>
                              ))}
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleInputChange("groupTotals", formData.groupTotals.filter((t: any) => t.id !== gt.id));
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
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleSortingRuleDragEnd}
                      >
                        <SortableContext
                          items={formData.sortingRules.map((r: any) => r.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="space-y-2">
                            {formData.sortingRules.map((sort: any, index: number) => (
                              <SortableSortingRuleCard
                                key={sort.id}
                                rule={sort}
                                index={index}
                                columns={formData.columns}
                                onUpdate={updateSortingRule}
                                onRemove={removeSortingRule}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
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
            )}

            {/* Signatures Section - hidden for JSON format */}
            {!isJSONOnly && (
            <AccordionItem value="signatures">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-500" />
                  Report Signatures
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.signatures.length} signatures)
                  </span>
                  {getSectionErrorCount("signatures").errors > 0 && (
                    <span className="w-2 h-2 rounded-full bg-red-500" title={`${getSectionErrorCount("signatures").errors} error(s)`} />
                  )}
                  {getSectionErrorCount("signatures").errors === 0 && getSectionErrorCount("signatures").warnings > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" title={`${getSectionErrorCount("signatures").warnings} warning(s)`} />
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-purple-500/10 dark:bg-purple-500/20 rounded-lg border border-purple-500/30">
                    <Label htmlFor="signaturesOnEachPage" className="font-medium cursor-pointer text-sm">
                      Place on each page
                    </Label>
                    <Switch
                      id="signaturesOnEachPage"
                      checked={formData.signaturesOnEachPage}
                      onCheckedChange={(checked) => handleInputChange("signaturesOnEachPage", checked)}
                    />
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
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleSignatureDragEnd}
                    >
                      <SortableContext
                        items={formData.signatures.map((sig: any) => sig.id)}
                        strategy={rectSortingStrategy}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {formData.signatures.map((sig: any, index: number) => (
                            <SortableSignatureCard
                              key={sig.id}
                              signature={sig}
                              index={index}
                              onUpdate={updateSignature}
                              onRemove={removeSignature}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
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
            )}

            {/* Report Footer Section - hidden for JSON format */}
            {!isJSONOnly && (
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
                {/* Side-by-side cards layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Page Number Card */}
                  <div className={`p-4 border rounded-xl transition-all ${formData.showPageNumber ? 'bg-gradient-to-br from-teal-500/15 to-card dark:from-teal-500/25 border-teal-500/40 shadow-md' : 'bg-muted/30 border-border'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-teal-500" />
                        <Label htmlFor="showPageNumber" className="font-semibold cursor-pointer text-sm">
                          Page Number
                        </Label>
                      </div>
                      <Switch
                        id="showPageNumber"
                        checked={formData.showPageNumber}
                        onCheckedChange={(checked) => handleInputChange("showPageNumber", checked)}
                      />
                    </div>
                    
                    {formData.showPageNumber && (
                      <div className="space-y-3 pt-2 border-t border-teal-500/20">
                        {/* Format */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">Format</label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleInputChange("pageNumberFormat", "Page N of M")}
                              className={`flex-1 px-3 py-1.5 text-xs rounded-md border transition-all ${formData.pageNumberFormat === "Page N of M" ? 'bg-teal-500 text-white border-teal-500' : 'bg-background border-border hover:border-teal-500/50'}`}
                            >
                              Page N of M
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInputChange("pageNumberFormat", "Page N")}
                              className={`flex-1 px-3 py-1.5 text-xs rounded-md border transition-all ${formData.pageNumberFormat === "Page N" ? 'bg-teal-500 text-white border-teal-500' : 'bg-background border-border hover:border-teal-500/50'}`}
                            >
                              Page N
                            </button>
                          </div>
                        </div>
                        
                        {/* Alignment */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">Alignment</label>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleInputChange("pageNumberAlignment", "left")}
                              className={`flex-1 px-3 py-1.5 rounded-md border transition-all flex items-center justify-center ${formData.pageNumberAlignment === "left" ? 'bg-teal-500 text-white border-teal-500' : 'bg-background border-border hover:border-teal-500/50'}`}
                            >
                              <AlignLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInputChange("pageNumberAlignment", "center")}
                              className={`flex-1 px-3 py-1.5 rounded-md border transition-all flex items-center justify-center ${formData.pageNumberAlignment === "center" ? 'bg-teal-500 text-white border-teal-500' : 'bg-background border-border hover:border-teal-500/50'}`}
                            >
                              <AlignCenter className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInputChange("pageNumberAlignment", "right")}
                              className={`flex-1 px-3 py-1.5 rounded-md border transition-all flex items-center justify-center ${formData.pageNumberAlignment === "right" ? 'bg-teal-500 text-white border-teal-500' : 'bg-background border-border hover:border-teal-500/50'}`}
                            >
                              <AlignRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {!formData.showPageNumber && (
                      <p className="text-xs text-muted-foreground/70 italic">
                        No page numbers in footer
                      </p>
                    )}
                  </div>
                  
                  {/* Timestamp Card */}
                  <div className={`p-4 border rounded-xl transition-all ${formData.showTimestamp ? 'bg-gradient-to-br from-teal-500/15 to-card dark:from-teal-500/25 border-teal-500/40 shadow-md' : 'bg-muted/30 border-border'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-teal-500" />
                        <Label htmlFor="showTimestamp" className="font-semibold cursor-pointer text-sm">
                          Timestamp
                        </Label>
                      </div>
                      <Switch
                        id="showTimestamp"
                        checked={formData.showTimestamp}
                        onCheckedChange={(checked) => handleInputChange("showTimestamp", checked)}
                      />
                    </div>
                    
                    {formData.showTimestamp ? (
                      <div className="pt-2 border-t border-teal-500/20">
                        <p className="text-xs text-muted-foreground">
                          Timestamp appears in the footer with the format specified in Report Misc section.
                        </p>
                        <div className="mt-2 px-3 py-1.5 bg-teal-500/10 rounded-md">
                          <span className="text-xs font-mono text-teal-700 dark:text-teal-300">
                            Generated: {new Date().toLocaleDateString('en-GB').replace(/\//g, '.')} {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground/70 italic">
                        No timestamp in footer
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            )}

            {/* Report Misc Section - hidden for JSON format */}
            {!isJSONOnly && (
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
                    <label className="text-xs font-medium text-muted-foreground block">Font Family</label>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleInputChange("fontFamily", "Arial")}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-l-lg border transition-all ${formData.fontFamily === "Arial" ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'}`}
                        style={{ fontFamily: 'Arial' }}
                      >
                        Arial
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInputChange("fontFamily", "Times New Roman")}
                        className={`flex-1 px-3 py-2 text-sm font-medium border transition-all ${formData.fontFamily === "Times New Roman" ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'}`}
                        style={{ fontFamily: 'Times New Roman' }}
                      >
                        Times New Roman
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInputChange("fontFamily", "Courier New")}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-r-lg border transition-all ${formData.fontFamily === "Courier New" ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'}`}
                        style={{ fontFamily: 'Courier New' }}
                      >
                        Courier New
                      </button>
                    </div>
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
                        <label className="text-xs font-medium text-muted-foreground block">Thousands Separator</label>
                        <div className="flex gap-0.5">
                          {[
                            { value: "none", label: "None" },
                            { value: "comma", label: "," },
                            { value: "space", label: "␣" },
                            { value: "dot", label: "." }
                          ].map((opt, idx) => {
                            const isDisabled = (opt.value === "comma" && formData.decimalSeparator === "comma") || 
                                               (opt.value === "dot" && formData.decimalSeparator === "dot");
                            const isFirst = idx === 0;
                            const isLast = idx === 3;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => !isDisabled && handleThousandsSeparatorChange(opt.value)}
                                className={`flex-1 px-2 py-1.5 text-xs font-medium border transition-all ${isFirst ? 'rounded-l-lg' : ''} ${isLast ? 'rounded-r-lg' : ''} ${formData.thousandsSeparator === opt.value ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'} ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground block">Decimal Separator</label>
                        <div className="flex gap-0.5">
                          {[
                            { value: "comma", label: "Comma (,)" },
                            { value: "dot", label: "Dot (.)" }
                          ].map((opt, idx) => {
                            const isDisabled = (opt.value === "comma" && formData.thousandsSeparator === "comma") || 
                                               (opt.value === "dot" && formData.thousandsSeparator === "dot");
                            const isFirst = idx === 0;
                            const isLast = idx === 1;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={isDisabled}
                                onClick={() => !isDisabled && handleDecimalSeparatorChange(opt.value)}
                                className={`flex-1 px-3 py-1.5 text-xs font-medium border transition-all ${isFirst ? 'rounded-l-lg' : ''} ${isLast ? 'rounded-r-lg' : ''} ${formData.decimalSeparator === opt.value ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'} ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground block">Decimal Places</label>
                        <div className="flex gap-0.5">
                          {["0", "1", "2", "3", "4"].map((n, idx) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => handleInputChange("decimalPlaces", n)}
                              className={`flex-1 px-2 py-1.5 text-xs font-medium border transition-all ${idx === 0 ? 'rounded-l-lg' : ''} ${idx === 4 ? 'rounded-r-lg' : ''} ${formData.decimalPlaces === n ? 'bg-rose-500 text-white border-rose-500' : 'bg-background border-border hover:border-rose-500/50'}`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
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
            )}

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

            {/* Divider before Analysis sections */}
            <div className="py-4">
              <div className="border-t-2 border-dashed border-muted-foreground/30" />
              <p className="text-xs text-muted-foreground/70 text-center mt-2 italic">Analysis & Requirements</p>
            </div>

            {/* Impact and NFRs Section */}
            <AccordionItem value="impact-nfrs">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-purple-500" />
                  Impact and NFRs
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.impactZones.length} zones, {formData.nfrItems.length} NFRs)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-6">
                  {/* Impact Zones */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-purple-500" />
                        <h4 className="text-sm font-semibold text-foreground">
                          Impact Zones
                          <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                            ({formData.impactZones.length} zones)
                          </span>
                        </h4>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={addImpactZone}
                        className="bg-purple-500 hover:bg-purple-600"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Zone
                      </Button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Define which modules, systems, or user groups will be affected by this report.
                    </p>

                    {formData.impactZones.length > 0 ? (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleImpactZoneDragEnd}
                      >
                        <SortableContext
                          items={formData.impactZones.map((z: any) => z.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {formData.impactZones.map((zone: any, index: number) => (
                              <SortableImpactZoneCard
                                key={zone.id}
                                zone={zone}
                                index={index}
                                onUpdate={updateImpactZone}
                                onRemove={removeImpactZone}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="p-8 border-2 border-dashed border-purple-500/30 rounded-xl text-center bg-purple-500/5">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-500/20 flex items-center justify-center">
                          <Target className="w-6 h-6 text-purple-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">No impact zones defined</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Zone" to specify affected areas</p>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border" />

                  {/* Non-Functional Requirements */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-500" />
                        <h4 className="text-sm font-semibold text-foreground">
                          Non-Functional Requirements
                          <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                            ({formData.nfrItems.length} items)
                          </span>
                        </h4>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={addNfrItem}
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add NFR
                      </Button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Specify performance, security, reliability, and usability requirements.
                    </p>

                    {formData.nfrItems.length > 0 ? (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleNfrDragEnd}
                      >
                        <SortableContext
                          items={formData.nfrItems.map((n: any) => n.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {formData.nfrItems.map((nfr: any, index: number) => (
                              <SortableNfrCard
                                key={nfr.id}
                                nfr={nfr}
                                index={index}
                                onUpdate={updateNfrItem}
                                onRemove={removeNfrItem}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="p-8 border-2 border-dashed border-blue-500/30 rounded-xl text-center bg-blue-500/5">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-500/20 flex items-center justify-center">
                          <Shield className="w-6 h-6 text-blue-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">No NFRs defined</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Click "Add NFR" to specify non-functional requirements</p>
                      </div>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Acceptance Criteria Section */}
            <AccordionItem value="acceptance">
              <AccordionTrigger className="text-sm font-semibold">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-green-500" />
                  Acceptance Criteria
                  <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                    ({formData.testScenarios.length} tests, {formData.acceptanceCriteria.length} criteria)
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-6">
                  {/* Test Scenarios */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TestTube className="w-4 h-4 text-cyan-500" />
                        <h4 className="text-sm font-semibold text-foreground">
                          Test Scenarios
                          <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                            ({formData.testScenarios.length} scenarios)
                          </span>
                        </h4>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={addTestScenario}
                        className="bg-cyan-500 hover:bg-cyan-600"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Test
                      </Button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Define positive, negative, and edge case test scenarios.
                    </p>

                    {formData.testScenarios.length > 0 ? (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleTestScenarioDragEnd}
                      >
                        <SortableContext
                          items={formData.testScenarios.map((t: any) => t.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {formData.testScenarios.map((test: any, index: number) => (
                              <SortableTestScenarioCard
                                key={test.id}
                                scenario={test}
                                index={index}
                                onUpdate={updateTestScenario}
                                onRemove={removeTestScenario}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="p-8 border-2 border-dashed border-cyan-500/30 rounded-xl text-center bg-cyan-500/5">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-cyan-500/20 flex items-center justify-center">
                          <TestTube className="w-6 h-6 text-cyan-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">No test scenarios defined</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Test" to create test cases</p>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border" />

                  {/* Acceptance Criteria */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <h4 className="text-sm font-semibold text-foreground">
                          Success Criteria
                          <span className="text-xs font-normal text-muted-foreground/70 ml-2">
                            ({formData.acceptanceCriteria.length} criteria)
                          </span>
                        </h4>
                      </div>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={addAcceptanceCriterion}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add Criterion
                      </Button>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      Define criteria and verification methods for successful implementation.
                    </p>

                    {formData.acceptanceCriteria.length > 0 ? (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleAcceptanceCriteriaDragEnd}
                      >
                        <SortableContext
                          items={formData.acceptanceCriteria.map((c: any) => c.id)}
                          strategy={rectSortingStrategy}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {formData.acceptanceCriteria.map((criterion: any, index: number) => (
                              <SortableAcceptanceCriterionCard
                                key={criterion.id}
                                criterion={criterion}
                                index={index}
                                onUpdate={updateAcceptanceCriterion}
                                onRemove={removeAcceptanceCriterion}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    ) : (
                      <div className="p-8 border-2 border-dashed border-green-500/30 rounded-xl text-center bg-green-500/5">
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 className="w-6 h-6 text-green-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">No acceptance criteria defined</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Click "Add Criterion" to define success criteria</p>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border" />

                  {/* Out of Scope and Assumptions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Out of Scope */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Ban className="w-4 h-4 text-gray-500" />
                          <h4 className="text-sm font-semibold text-foreground">Out of Scope</h4>
                          <span className="text-xs font-normal text-gray-400">({formData.outOfScopeItems.length})</span>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addOutOfScopeItem}
                          className="h-7 px-2.5 text-xs gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          Add Item
                        </Button>
                      </div>
                      
                      {formData.outOfScopeItems.length > 0 ? (
                        <DndContext
                          sensors={sensors}
                          collisionDetection={closestCenter}
                          onDragEnd={handleOutOfScopeDragEnd}
                        >
                          <SortableContext
                            items={formData.outOfScopeItems.map((i: any) => i.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-2">
                              {formData.outOfScopeItems.map((item: any, index: number) => (
                                <SortableOutOfScopeCard
                                  key={item.id}
                                  item={item}
                                  index={index}
                                  onUpdate={updateOutOfScopeItem}
                                  onRemove={removeOutOfScopeItem}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      ) : (
                        <div className="p-6 border-2 border-dashed border-gray-300/50 rounded-xl text-center bg-gray-50/30">
                          <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-500/10 flex items-center justify-center">
                            <Ban className="w-5 h-5 text-gray-400" />
                          </div>
                          <p className="text-sm font-medium text-muted-foreground">No exclusions defined</p>
                          <p className="text-xs text-muted-foreground/70 mt-0.5">Click "Add Item" to list out-of-scope items</p>
                        </div>
                      )}
                    </div>

                    {/* Assumptions */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                          <h4 className="text-sm font-semibold text-foreground">Assumptions</h4>
                          <span className="text-xs font-normal text-gray-400">({formData.assumptionItems.length})</span>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addAssumptionItem}
                          className="h-7 px-2.5 text-xs gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          Add Assumption
                        </Button>
                      </div>
                      
                      {formData.assumptionItems.length > 0 ? (
                        <DndContext
                          sensors={sensors}
                          collisionDetection={closestCenter}
                          onDragEnd={handleAssumptionsDragEnd}
                        >
                          <SortableContext
                            items={formData.assumptionItems.map((i: any) => i.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-2">
                              {formData.assumptionItems.map((item: any, index: number) => (
                                <SortableAssumptionCard
                                  key={item.id}
                                  item={item}
                                  index={index}
                                  onUpdate={updateAssumptionItem}
                                  onRemove={removeAssumptionItem}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      ) : (
                        <div className="p-6 border-2 border-dashed border-amber-300/50 rounded-xl text-center bg-amber-50/20">
                          <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-amber-500/10 flex items-center justify-center">
                            <AlertCircle className="w-5 h-5 text-amber-400" />
                          </div>
                          <p className="text-sm font-medium text-muted-foreground">No assumptions listed</p>
                          <p className="text-xs text-muted-foreground/70 mt-0.5">Click "Add Assumption" to document assumptions</p>
                        </div>
                      )}
                    </div>
                  </div>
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

  const handleExportFromWizard = async () => {
    const html = await generateTechnicalDescriptionHTML(formData);
    downloadHTML(html, `${formData.reportName || 'report'}_specification.html`);
    toast({
      title: "Specification Downloaded",
      description: "Your technical description has been generated and downloaded.",
    });
  };

  const handleBundleUploadForWizard = (data: any) => {
    // Save the bundle to context so it's available in both modes
    setBundle(data);
  };

  if (viewMode === "wizard") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800">
        {/* Header with mode toggle */}
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="w-full px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Create New Report
              </h1>
              <p className="text-sm text-muted-foreground">
                Step-by-step guided process
              </p>
            </div>
            <ViewModeToggle mode={viewMode} onModeChange={setViewMode} />
          </div>
        </div>

        {/* Wizard Content */}
        <div className="h-[calc(100vh-80px)]">
          <WizardContainer
            formData={formData}
            bundleData={bundle}
            onInputChange={handleInputChange}
            onBundleUpload={handleBundleUploadForWizard}
            onExport={handleExportFromWizard}
            onSwitchToExpertMode={() => setViewMode("expert")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 pb-24">
      <div className="w-full px-6 py-8">
        {/* Header with mode toggle */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Create New Report
            </h1>
            <p className="text-muted-foreground">
              Define your new report specifications through this guided process
            </p>
          </div>
          <ViewModeToggle mode={viewMode} onModeChange={setViewMode} />
        </div>

        {/* Main Content (Expert Mode - Accordion) */}
        <AnimatePresence mode="wait">
          <div className="mt-8">
            {renderCurrentStep()}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}
