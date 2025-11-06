import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useBundle } from "@/contexts/BundleContext";
import type { Field, Input } from "@shared/bundleSchema";

interface FieldRemovalData {
  fields: string[];
  inputs: string[];
}

interface FieldRemovalSelectorProps {
  value?: FieldRemovalData;
  onChange: (value: FieldRemovalData) => void;
  selectedReportId: string;
  excludedFields?: { fields: string[]; inputs: string[] };
}

export default function FieldRemovalSelector({
  value = { fields: [], inputs: [] },
  onChange,
  selectedReportId,
  excludedFields = { fields: [], inputs: [] },
}: FieldRemovalSelectorProps) {
  const { bundle } = useBundle();
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(value.fields || [])
  );
  const [selectedInputs, setSelectedInputs] = useState<Set<string>>(
    new Set(value.inputs || [])
  );

  const selectedReport = bundle?.reports.find(
    (r) => r.report_id === selectedReportId
  );

  useEffect(() => {
    setSelectedFields(new Set(value.fields || []));
    setSelectedInputs(new Set(value.inputs || []));
  }, [value]);

  if (!selectedReport) {
    return (
      <div className="p-4 border rounded-lg bg-muted/30 text-center">
        <p className="text-sm text-muted-foreground">
          Please select a report first to view its fields and parameters.
        </p>
      </div>
    );
  }

  const handleFieldToggle = (fieldId: string) => {
    const newSelected = new Set(selectedFields);

    if (newSelected.has(fieldId)) {
      newSelected.delete(fieldId);
    } else {
      newSelected.add(fieldId);
    }

    setSelectedFields(newSelected);
    onChange({
      fields: Array.from(newSelected),
      inputs: Array.from(selectedInputs),
    });
  };

  const handleInputToggle = (inputParam: string) => {
    const newSelected = new Set(selectedInputs);

    if (newSelected.has(inputParam)) {
      newSelected.delete(inputParam);
    } else {
      newSelected.add(inputParam);
    }

    setSelectedInputs(newSelected);
    onChange({
      fields: Array.from(selectedFields),
      inputs: Array.from(newSelected),
    });
  };

  const formatFieldType = (field: Field) => {
    let typeStr = field.type;
    if (field.format) {
      typeStr += ` (${field.format})`;
    }
    if (field.nullable) {
      typeStr += ", nullable";
    }
    return typeStr;
  };

  const formatInputType = (input: Input) => {
    let typeStr = input.type;
    if (input.required) {
      typeStr += ", required";
    }
    return typeStr;
  };

  const totalSelected = selectedFields.size + selectedInputs.size;

  const isFieldExcluded = (fieldId: string) => excludedFields.fields.includes(fieldId);
  const isInputExcluded = (inputParam: string) => excludedFields.inputs.includes(inputParam);

  return (
    <div className="space-y-6">
      {totalSelected > 0 && (
        <div className="p-3 border rounded-lg bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
          <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
            {totalSelected} item{totalSelected !== 1 ? 's' : ''} selected for removal
          </p>
        </div>
      )}

      {selectedReport.fields && selectedReport.fields.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Fields</h3>
          <div className="space-y-2">
            {selectedReport.fields.map((field) => {
              const isExcluded = isFieldExcluded(field.id);
              return (
                <div
                  key={field.id}
                  className={`border rounded-lg p-4 transition-colors ${
                    isExcluded
                      ? 'bg-muted/30 opacity-60 cursor-not-allowed'
                      : selectedFields.has(field.id)
                      ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                      : 'bg-card hover:bg-accent/5'
                  }`}
                >
                <div className="flex items-center gap-3">
                  <Checkbox
                    id={`field-${field.id}`}
                    checked={selectedFields.has(field.id)}
                    onCheckedChange={() => !isExcluded && handleFieldToggle(field.id)}
                    disabled={isExcluded}
                  />
                  <div className="flex-1 space-y-1">
                    <Label
                      htmlFor={`field-${field.id}`}
                      className={`text-base font-medium ${
                        isExcluded ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      {field.label}
                      <span className="ml-2 text-sm text-muted-foreground font-normal">
                        ({formatFieldType(field)})
                      </span>
                    </Label>
                    {isExcluded && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        ⚠️ This field is marked for modification
                      </p>
                    )}
                  </div>
                </div>
              </div>
              )
            })}
          </div>
        </div>
      )}

      {selectedReport.inputs && selectedReport.inputs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Input Parameters / Filters</h3>
          <div className="space-y-2">
            {selectedReport.inputs.map((input) => {
              const isExcluded = isInputExcluded(input.param);
              return (
                <div
                  key={input.param}
                  className={`border rounded-lg p-4 transition-colors ${
                    isExcluded
                      ? 'bg-muted/30 opacity-60 cursor-not-allowed'
                      : selectedInputs.has(input.param)
                      ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                      : 'bg-card hover:bg-accent/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id={`input-${input.param}`}
                      checked={selectedInputs.has(input.param)}
                      onCheckedChange={() => !isExcluded && handleInputToggle(input.param)}
                      disabled={isExcluded}
                    />
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor={`input-${input.param}`}
                        className={`text-base font-medium ${
                          isExcluded ? 'cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        {input.label}
                        <span className="ml-2 text-sm text-muted-foreground font-normal">
                          ({formatInputType(input)})
                        </span>
                      </Label>
                      {isExcluded && (
                        <p className="text-xs text-amber-600 dark:text-amber-400">
                          ⚠️ This parameter is marked for modification
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {(!selectedReport.fields || selectedReport.fields.length === 0) &&
        (!selectedReport.inputs || selectedReport.inputs.length === 0) && (
          <div className="p-4 border rounded-lg bg-muted/30 text-center">
            <p className="text-sm text-muted-foreground">
              This report has no fields or input parameters defined.
            </p>
          </div>
        )}
    </div>
  );
}
