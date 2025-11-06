import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, FileText, Edit, Download } from "lucide-react";
import { useLocation } from "wouter";
import ProgressBar from "@/components/ProgressBar";
import QuestionCard from "@/components/QuestionCard";
import ChoiceButton from "@/components/ChoiceButton";
import WorkstationSelector from "@/components/WorkstationSelector";
import StepIndicator from "@/components/StepIndicator";
import ReportMockup from "@/components/ReportMockup";
import SpecificationPanel from "@/components/SpecificationPanel";
import LayoutEditor, { type ReportElement } from "@/components/LayoutEditor";
import ElementEditor from "@/components/ElementEditor";
import AIQuestionAnswer from "@/components/AIQuestionAnswer";

const workstations = [
  { id: 'dbo', name: 'DBO', description: 'Central Bank admin interface' },
  { id: 'tmon', name: 'TMON', description: 'Transaction monitoring' },
  { id: 'pswa', name: 'PSWA', description: 'Payment system workstation' },
  { id: 'tmsx', name: 'TMSX', description: 'Treasury management' },
  { id: 'api', name: 'API', description: 'REST API access' },
  { id: 'dmon', name: 'DMON', description: 'Data monitoring' },
];

const steps = [
  { id: 1, label: 'Basic Info' },
  { id: 2, label: 'Report Details' },
  { id: 3, label: 'Data & Parameters' },
  { id: 4, label: 'Layout Design' },
  { id: 5, label: 'AI Q&A' },
  { id: 6, label: 'Review' },
];

export default function Consultation() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [reportType, setReportType] = useState<'new' | 'existing' | null>(null);
  const [selectedWorkstations, setSelectedWorkstations] = useState<string[]>([]);
  const [reportTitle, setReportTitle] = useState('');
  const [reportPurpose, setReportPurpose] = useState('');
  const [outputFormats, setOutputFormats] = useState<string[]>([]);
  const [dataSources, setDataSources] = useState('');
  const [parameters, setParameters] = useState('');
  const [layoutElements, setLayoutElements] = useState<ReportElement[]>([]);
  const [editingElement, setEditingElement] = useState<ReportElement | null>(null);
  const [elementEditorOpen, setElementEditorOpen] = useState(false);
  const [aiQuestions, setAiQuestions] = useState<Array<{question: string, answer: string}>>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const handleReportTypeSelection = (type: 'new' | 'existing') => {
    if (type === 'existing') {
      setLocation('/consultation/modify');
    } else {
      setReportType(type);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  const handleNext = async () => {
    if (currentStep < steps.length) {
      // If moving from Layout Design to AI Q&A, generate questions
      if (currentStep === 4) {
        await generateAIQuestions();
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const generateAIQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const consultationData = {
        reportType,
        workstations: selectedWorkstations,
        reportTitle,
        reportPurpose,
        outputFormats,
        dataSources,
        parameters,
        layoutElements: layoutElements.map(el => ({
          type: el.type,
          label: el.label,
          fields: el.fields,
          chartType: el.chartType
        }))
      };

      const response = await fetch('/api/ai/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consultationData)
      });

      const data = await response.json();
      if (data.questions) {
        setAiQuestions(data.questions.map((q: string) => ({ question: q, answer: '' })));
      }
    } catch (error) {
      console.error('Error generating questions:', error);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleFormat = (format: string) => {
    if (outputFormats.includes(format)) {
      setOutputFormats(outputFormats.filter(f => f !== format));
    } else {
      setOutputFormats([...outputFormats, format]);
    }
  };

  const handleEditElement = (element: ReportElement) => {
    setEditingElement(element);
    setElementEditorOpen(true);
  };

  const handleSaveElement = (updatedElement: ReportElement) => {
    setLayoutElements(layoutElements.map(el => 
      el.id === updatedElement.id ? updatedElement : el
    ));
  };

  const handleUpdateAnswer = (index: number, answer: string) => {
    const updated = [...aiQuestions];
    updated[index] = { ...updated[index], answer };
    setAiQuestions(updated);
  };

  const handleDownloadSpecification = async () => {
    try {
      const response = await fetch('/api/generate-specification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTitle,
          reportType,
          reportPurpose,
          workstations: selectedWorkstations.map(id => 
            workstations.find(w => w.id === id)?.name
          ),
          outputFormats,
          dataSources,
          parameters,
          layoutElements,
          aiQuestions
        })
      });

      if (!response.ok) throw new Error('Failed to generate document');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportTitle || 'specification'}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return reportType !== null;
      case 2:
        return selectedWorkstations.length > 0 && reportTitle.trim() !== '';
      case 3:
        return outputFormats.length > 0;
      case 4:
        return layoutElements.length > 0;
      case 5:
        // Either no questions (AI approved) or all questions answered
        return aiQuestions.length === 0 || aiQuestions.every(q => q.answer.trim() !== '');
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <ProgressBar progress={progress} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <StepIndicator steps={steps} currentStep={currentStep} />

        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <QuestionCard
              key="step1"
              question="Is this a new report request or a change to an existing one?"
              description="This helps us understand the scope of your requirements"
            >
              <ChoiceButton
                label="New Report"
                description="Create a completely new report from scratch"
                icon={<FileText className="w-5 h-5" />}
                selected={reportType === 'new'}
                onClick={() => handleReportTypeSelection('new')}
                testId="button-new-report"
              />
              <ChoiceButton
                label="Change to Existing Report"
                description="Modify an already existing report"
                icon={<Edit className="w-5 h-5" />}
                selected={reportType === 'existing'}
                onClick={() => handleReportTypeSelection('existing')}
                testId="button-existing-report"
              />
            </QuestionCard>
          )}

          {currentStep === 2 && (
            <QuestionCard
              key="step2"
              question="Tell us about your report"
              description="Provide basic information about the report you need"
            >
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Which workstation(s) should this report be available on?
                  </label>
                  <WorkstationSelector
                    options={workstations}
                    selected={selectedWorkstations}
                    onChange={setSelectedWorkstations}
                  />
                </div>
                
                <div>
                  <label htmlFor="report-title" className="text-sm font-medium text-foreground mb-2 block">
                    Report Title
                  </label>
                  <Input
                    id="report-title"
                    placeholder="e.g., Monthly Transaction Summary Report"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    data-testid="input-report-title"
                  />
                </div>

                <div>
                  <label htmlFor="report-purpose" className="text-sm font-medium text-foreground mb-2 block">
                    What is the primary purpose of this report? (Optional)
                  </label>
                  <Textarea
                    id="report-purpose"
                    placeholder="Describe what this report will be used for..."
                    value={reportPurpose}
                    onChange={(e) => setReportPurpose(e.target.value)}
                    className="min-h-24"
                    data-testid="input-report-purpose"
                  />
                </div>
              </div>
            </QuestionCard>
          )}

          {currentStep === 3 && (
            <QuestionCard
              key="step3"
              question="Data and Output Format"
              description="Specify how the report should be formatted and what data it contains"
            >
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Select output format(s) - Multiple selection allowed
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['PDF', 'XLSX', 'DOCX', 'HTML'].map((format) => (
                      <Button
                        key={format}
                        variant={outputFormats.includes(format) ? "default" : "outline"}
                        onClick={() => toggleFormat(format)}
                        data-testid={`button-format-${format.toLowerCase()}`}
                      >
                        {format}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="data-sources" className="text-sm font-medium text-foreground mb-2 block">
                    Data Sources (Optional)
                  </label>
                  <Textarea
                    id="data-sources"
                    placeholder="Describe the database tables or data sources..."
                    value={dataSources}
                    onChange={(e) => setDataSources(e.target.value)}
                    className="min-h-24"
                    data-testid="textarea-data-sources"
                  />
                </div>

                <div>
                  <label htmlFor="parameters" className="text-sm font-medium text-foreground mb-2 block">
                    Parameters (Optional)
                  </label>
                  <Textarea
                    id="parameters"
                    placeholder="List any parameters needed (e.g., date range, transaction type)..."
                    value={parameters}
                    onChange={(e) => setParameters(e.target.value)}
                    className="min-h-24"
                    data-testid="textarea-parameters"
                  />
                </div>
              </div>
            </QuestionCard>
          )}

          {currentStep === 4 && (
            <QuestionCard
              key="step4"
              question="Report Layout Design"
              description="Create the visual structure of the report, add elements and define fields"
            >
              <LayoutEditor
                elements={layoutElements}
                onChange={setLayoutElements}
                onEditElement={handleEditElement}
              />
            </QuestionCard>
          )}

          {currentStep === 5 && (
            <QuestionCard
              key="step5"
              question="Analysis and Clarification"
              description="AI has analyzed your report and prepared questions to create a complete specification"
            >
              <AIQuestionAnswer
                questions={aiQuestions}
                onUpdateAnswer={handleUpdateAnswer}
                loading={loadingQuestions}
              />
            </QuestionCard>
          )}

          {currentStep === 6 && (
            <div key="step6" className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-heading font-bold text-foreground mb-8 text-center">
                Your Report Specification
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <ReportMockup
                  title={reportTitle || 'Untitled Report'}
                  sections={layoutElements.length > 0 
                    ? layoutElements.map(el => ({ type: el.type, label: el.label }))
                    : [
                        { type: 'header', label: 'Report Header with Title and Date' },
                        { type: 'table', label: 'Main Data Table' },
                        { type: 'chart', label: 'Summary Chart' },
                        { type: 'footer', label: 'Totals and Signatures' },
                      ]
                  }
                  format={outputFormats.join(', ') || 'PDF'}
                />
                
                <SpecificationPanel
                  specifications={[
                    {
                      category: 'Workstations',
                      items: [
                        { 
                          label: 'Available on', 
                          value: selectedWorkstations.map(id => 
                            workstations.find(w => w.id === id)?.name
                          ).join(', ') || 'None selected'
                        }
                      ]
                    },
                    {
                      category: 'Report Details',
                      items: [
                        { label: 'Title', value: reportTitle || 'Not specified' },
                        { label: 'Type', value: reportType === 'new' ? 'New Report' : 'Modification' },
                        { label: 'Purpose', value: reportPurpose || 'Not specified' },
                        { label: 'Formats', value: outputFormats.join(', ') || 'Not specified' }
                      ]
                    },
                    {
                      category: 'Data & Parameters',
                      items: [
                        { label: 'Data Sources', value: dataSources || 'Not specified' },
                        { label: 'Parameters', value: parameters || 'Not specified' }
                      ]
                    },
                    ...(layoutElements.length > 0 ? 
                      layoutElements.map(el => ({
                        category: `${el.label} (${el.type})`,
                        items: [
                          ...(el.fields && el.fields.length > 0 
                            ? el.fields.map(field => ({
                                label: field.name,
                                value: `${field.dataType}${field.formula ? ' | Formula: ' + field.formula : ''}${field.source ? ' | Source: ' + field.source : ''}`
                              }))
                            : [{ label: 'Fields', value: 'No fields defined' }]
                          )
                        ]
                      }))
                    : []),
                    ...(aiQuestions.length > 0 && aiQuestions.some(q => q.answer.trim()) ? [{
                      category: 'AI Q&A - Additional Details',
                      items: aiQuestions
                        .filter(q => q.answer.trim())
                        .map(q => ({
                          label: q.question,
                          value: q.answer
                        }))
                    }] : [])
                  ]}
                />
              </div>

              <div className="mt-8 flex justify-center">
                <Button 
                  size="lg" 
                  className="gap-2" 
                  onClick={handleDownloadSpecification}
                  data-testid="button-download"
                >
                  <Download className="w-5 h-5" />
                  Download Specification
                </Button>
              </div>
            </div>
          )}
        </AnimatePresence>

        <div className="max-w-3xl mx-auto mt-8 flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          {currentStep < steps.length && (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="gap-2"
              data-testid="button-next"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <ElementEditor
        element={editingElement}
        open={elementEditorOpen}
        onClose={() => {
          setElementEditorOpen(false);
          setEditingElement(null);
        }}
        onSave={handleSaveElement}
      />
    </div>
  );
}
