import { createContext, useContext, useState, ReactNode, useCallback } from "react";

export type ViewMode = "wizard" | "expert";

export interface ConsultationFormData {
  reportType: string;
  reportName: string;
  reportDescription: string;
  reportCategory: string;
  languageOption: string;
  specifiedLanguage: string;
  deliveryChannels: string[];
  logoFile: File | null;
  logoPreview: string | null;
  appearanceNotes: string;
  pageOrientation: string;
  repeatHeaderRow: boolean;
  showPageNumber: boolean;
  pageNumberFormat: string;
  pageNumberAlignment: string;
  showFooterTimestamp: boolean;
  footerText: string;
  layoutDescription: string;
  excelTemplateFile: File | null;
  columns: any[];
  filters: any[];
  dataSearchDepth: string;
  edgeCaseScenarios: any[];
  enableTotals: boolean;
  totalsPlacement: string;
  groupings: any[];
  groupTotals: any[];
  sortingRules: any[];
  numberFormatting: any;
  infoLines: any[];
  signatures: any[];
  impactZones: any[];
  nfrItems: any[];
  testScenarios: any[];
  acceptanceCriteria: any[];
  outOfScopeItems: any[];
  assumptionItems: any[];
  [key: string]: any;
}

interface ConsultationFormContextType {
  formData: ConsultationFormData;
  setFormData: React.Dispatch<React.SetStateAction<ConsultationFormData>>;
  handleInputChange: (field: string, value: any) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  highestCompletedStep: number;
  setHighestCompletedStep: (step: number) => void;
  bundleData: any;
  setBundleData: (data: any) => void;
  validationErrors: Record<string, string[]>;
  setValidationErrors: (errors: Record<string, string[]>) => void;
}

const defaultFormData: ConsultationFormData = {
  reportType: "new",
  reportName: "",
  reportDescription: "",
  reportCategory: "",
  languageOption: "english",
  specifiedLanguage: "",
  deliveryChannels: [],
  logoFile: null,
  logoPreview: null,
  appearanceNotes: "",
  pageOrientation: "portrait",
  repeatHeaderRow: true,
  showPageNumber: true,
  pageNumberFormat: "pageNofM",
  pageNumberAlignment: "center",
  showFooterTimestamp: true,
  footerText: "",
  layoutDescription: "",
  excelTemplateFile: null,
  columns: [],
  filters: [],
  dataSearchDepth: "activeSchema",
  edgeCaseScenarios: [],
  enableTotals: false,
  totalsPlacement: "bottom",
  groupings: [],
  groupTotals: [],
  sortingRules: [],
  numberFormatting: {
    thousandsSeparator: "comma",
    decimalSeparator: "dot",
    decimalPlaces: 2,
    negativeFormat: "minus",
    currencySymbol: "",
    currencyPosition: "before"
  },
  infoLines: [],
  signatures: [],
  impactZones: [],
  nfrItems: [],
  testScenarios: [],
  acceptanceCriteria: [],
  outOfScopeItems: [],
  assumptionItems: [],
};

const ConsultationFormContext = createContext<ConsultationFormContextType | undefined>(undefined);

export function ConsultationFormProvider({ children }: { children: ReactNode }) {
  const [formData, setFormData] = useState<ConsultationFormData>(defaultFormData);
  const [viewMode, setViewMode] = useState<ViewMode>("wizard");
  const [currentStep, setCurrentStep] = useState(0);
  const [highestCompletedStep, setHighestCompletedStep] = useState(-1);
  const [bundleData, setBundleData] = useState<any>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  return (
    <ConsultationFormContext.Provider
      value={{
        formData,
        setFormData,
        handleInputChange,
        viewMode,
        setViewMode,
        currentStep,
        setCurrentStep,
        highestCompletedStep,
        setHighestCompletedStep,
        bundleData,
        setBundleData,
        validationErrors,
        setValidationErrors,
      }}
    >
      {children}
    </ConsultationFormContext.Provider>
  );
}

export function useConsultationForm() {
  const context = useContext(ConsultationFormContext);
  if (context === undefined) {
    throw new Error("useConsultationForm must be used within a ConsultationFormProvider");
  }
  return context;
}

export { defaultFormData };
