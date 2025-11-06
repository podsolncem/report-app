import { Card } from "@/components/ui/card";
import { FileText, User, Settings, Edit3, Plus, Trash2 } from "lucide-react";
import { useBundle } from "@/contexts/BundleContext";

interface ChangeRequestSummaryProps {
  formData: Record<string, any>;
}

export default function ChangeRequestSummary({ formData }: ChangeRequestSummaryProps) {
  const { bundle } = useBundle();
  
  const selectedReport = bundle?.reports.find(r => r.report_id === formData.reportName);
  const fieldChanges = formData.fieldChanges || {};
  
  const hasModifiedFields = fieldChanges.modified && 
    ((fieldChanges.modified.fields && Object.keys(fieldChanges.modified.fields).length > 0) ||
     (fieldChanges.modified.inputs && Object.keys(fieldChanges.modified.inputs).length > 0));
  
  const hasRemovedFields = fieldChanges.removed && 
    ((fieldChanges.removed.fields && fieldChanges.removed.fields.length > 0) ||
     (fieldChanges.removed.inputs && fieldChanges.removed.inputs.length > 0));
  
  const hasAddedFields = fieldChanges.added && 
    ((fieldChanges.added.fields && fieldChanges.added.fields.length > 0) ||
     (fieldChanges.added.filters && fieldChanges.added.filters.length > 0));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Review Your Change Request</h3>
        <p className="text-sm text-muted-foreground">
          Please review the information below before generating your change request bundle.
        </p>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div className="flex-1 space-y-3">
            <h4 className="font-semibold text-sm">Report Information</h4>
            
            {selectedReport && (
              <div className="space-y-1">
                <div className="text-sm">
                  <span className="text-muted-foreground">Report:</span>{" "}
                  <span className="font-medium">{selectedReport.report_name}</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Category:</span>{" "}
                  <span>{formData.reportCategory || selectedReport.category}</span>
                </div>
                {formData.reportPurpose && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Purpose:</span>{" "}
                    <span>{formData.reportPurpose}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {formData.changeDescription && (
        <Card className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Edit3 className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div className="flex-1 space-y-2">
              <h4 className="font-semibold text-sm">Change Description</h4>
              <p className="text-sm whitespace-pre-wrap">{formData.changeDescription}</p>
            </div>
          </div>
        </Card>
      )}

      {(hasModifiedFields || hasRemovedFields || hasAddedFields) && (
        <Card className="p-5 space-y-4">
          <h4 className="font-semibold text-sm">Field Changes</h4>
          
          {hasModifiedFields && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium">Modified Fields</span>
              </div>
              <div className="ml-6 space-y-1">
                {fieldChanges.modified.fields && Object.entries(fieldChanges.modified.fields).map(([fieldId, newValue]: [string, any]) => (
                  <div key={fieldId} className="text-sm">
                    <span className="text-muted-foreground">{fieldId}:</span>{" "}
                    <span>{newValue}</span>
                  </div>
                ))}
                {fieldChanges.modified.inputs && Object.entries(fieldChanges.modified.inputs).map(([inputId, newValue]: [string, any]) => (
                  <div key={inputId} className="text-sm">
                    <span className="text-muted-foreground">{inputId}:</span>{" "}
                    <span>{newValue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasRemovedFields && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium">Removed Fields</span>
              </div>
              <div className="ml-6 space-y-1">
                {fieldChanges.removed.fields && fieldChanges.removed.fields.map((fieldId: string) => (
                  <div key={fieldId} className="text-sm text-muted-foreground">
                    {fieldId}
                  </div>
                ))}
                {fieldChanges.removed.inputs && fieldChanges.removed.inputs.map((inputId: string) => (
                  <div key={inputId} className="text-sm text-muted-foreground">
                    {inputId}
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasAddedFields && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">Added Fields</span>
              </div>
              <div className="ml-6 space-y-2">
                {fieldChanges.added.fields && fieldChanges.added.fields.map((field: any, idx: number) => (
                  <div key={idx} className="text-sm">
                    <div className="font-medium">{field.name}</div>
                    {field.description && (
                      <div className="text-muted-foreground text-xs">{field.description}</div>
                    )}
                  </div>
                ))}
                {fieldChanges.added.filters && fieldChanges.added.filters.map((filter: any, idx: number) => (
                  <div key={idx} className="text-sm">
                    <div className="font-medium">{filter.name} (Filter)</div>
                    {filter.description && (
                      <div className="text-muted-foreground text-xs">{filter.description}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {(formData.outputFormat || formData.deliveryChannel || formData.dataDepth || formData.generationTime) && (
        <Card className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Settings className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="flex-1 space-y-2">
              <h4 className="font-semibold text-sm">Report Parameters</h4>
              
              <div className="grid gap-2">
                {formData.outputFormat && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Output Format:</span>{" "}
                    <span>{Array.isArray(formData.outputFormat) ? formData.outputFormat.join(', ') : formData.outputFormat}</span>
                  </div>
                )}
                {formData.deliveryChannel && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Delivery Channel:</span>{" "}
                    <span>{Array.isArray(formData.deliveryChannel) ? formData.deliveryChannel.join(', ') : formData.deliveryChannel}</span>
                  </div>
                )}
                {formData.dataDepth && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Data Depth:</span>{" "}
                    <span>{formData.dataDepth}</span>
                  </div>
                )}
                {formData.generationTime && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Generation Time:</span>{" "}
                    <span>{formData.generationTime}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {formData.newLayoutNeeded && (
        <Card className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-purple-600 mt-0.5" />
            <div className="flex-1 space-y-2">
              <h4 className="font-semibold text-sm">Layout Changes</h4>
              <p className="text-sm">New layout design needed</p>
              {formData.desiredOutputFile?.originalName && (
                <p className="text-sm text-muted-foreground">
                  Desired output example: {formData.desiredOutputFile.originalName}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {(formData.responsibleName || formData.responsibleEmail) && (
        <Card className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-indigo-600 mt-0.5" />
            <div className="flex-1 space-y-2">
              <h4 className="font-semibold text-sm">Responsible Person</h4>
              
              <div className="space-y-1">
                {formData.responsibleName && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Name:</span>{" "}
                    <span>{formData.responsibleName}</span>
                  </div>
                )}
                {formData.responsibleEmail && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span>{formData.responsibleEmail}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
