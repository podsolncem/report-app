import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useBundle } from "@/contexts/BundleContext";
import type { Field, Input } from "@shared/bundleSchema";

interface FieldModificationData {
  fields: Record<string, string>;
  inputs: Record<string, string>;
}

interface FieldModificationSelectorProps {
  value?: FieldModificationData;
  onChange: (value: FieldModificationData) => void;
  selectedReportId: string;
}

export default function FieldModificationSelector({
  value = { fields: {}, inputs: {} },
  onChange,
  selectedReportId,
}: FieldModificationSelectorProps) {
  const { bundle } = useBundle();
  const [selectedFields, setSelectedFields] = useState<Set<string>>(
    new Set(Object.keys(value.fields || {}))
  );
  const [selectedInputs, setSelectedInputs] = useState<Set<string>>(
    new Set(Object.keys(value.inputs || {}))
  );

  const selectedReport = bundle?.reports.find(
    (r) => r.report_id === selectedReportId
  );

  useEffect(() => {
    setSelectedFields(new Set(Object.keys(value.fields || {})));
    setSelectedInputs(new Set(Object.keys(value.inputs || {})));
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
    const newFieldData = { ...value.fields };

    if (newSelected.has(fieldId)) {
      newSelected.delete(fieldId);
      delete newFieldData[fieldId];
    } else {
      newSelected.add(fieldId);
      newFieldData[fieldId] = "";
    }

    setSelectedFields(newSelected);
    onChange({ ...value, fields: newFieldData });
  };

  const handleInputToggle = (inputParam: string) => {
    const newSelected = new Set(selectedInputs);
    const newInputData = { ...value.inputs };

    if (newSelected.has(inputParam)) {
      newSelected.delete(inputParam);
      delete newInputData[inputParam];
    } else {
      newSelected.add(inputParam);
      newInputData[inputParam] = "";
    }

    setSelectedInputs(newSelected);
    onChange({ ...value, inputs: newInputData });
  };

  const handleFieldDescriptionChange = (fieldId: string, description: string) => {
    onChange({
      ...value,
      fields: { ...value.fields, [fieldId]: description },
    });
  };

  const handleInputDescriptionChange = (inputParam: string, description: string) => {
    onChange({
      ...value,
      inputs: { ...value.inputs, [inputParam]: description },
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

  return (
    <div className="space-y-6">
      {selectedReport.fields && selectedReport.fields.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Fields</h3>
          <div className="space-y-2">
            {selectedReport.fields.map((field) => (
              <div
                key={field.id}
                className="border rounded-lg p-4 bg-card hover:bg-accent/5 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`field-${field.id}`}
                    checked={selectedFields.has(field.id)}
                    onCheckedChange={() => handleFieldToggle(field.id)}
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-2">
                    <Label
                      htmlFor={`field-${field.id}`}
                      className="text-base font-medium cursor-pointer"
                    >
                      {field.label}
                      <span className="ml-2 text-sm text-muted-foreground font-normal">
                        ({formatFieldType(field)})
                      </span>
                    </Label>

                    {selectedFields.has(field.id) && (
                      <div className="pt-2 pl-1 space-y-1.5">
                        <Label
                          htmlFor={`desc-${field.id}`}
                          className="text-sm text-muted-foreground"
                        >
                          📝 Modification description
                        </Label>
                        <Textarea
                          id={`desc-${field.id}`}
                          value={value.fields[field.id] || ""}
                          onChange={(e) =>
                            handleFieldDescriptionChange(field.id, e.target.value)
                          }
                          placeholder="Describe what this field should contain instead..."
                          className="min-h-[80px]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedReport.inputs && selectedReport.inputs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Input Parameters / Filters</h3>
          <div className="space-y-2">
            {selectedReport.inputs.map((input) => (
              <div
                key={input.param}
                className="border rounded-lg p-4 bg-card hover:bg-accent/5 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id={`input-${input.param}`}
                    checked={selectedInputs.has(input.param)}
                    onCheckedChange={() => handleInputToggle(input.param)}
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-2">
                    <Label
                      htmlFor={`input-${input.param}`}
                      className="text-base font-medium cursor-pointer"
                    >
                      {input.label}
                      <span className="ml-2 text-sm text-muted-foreground font-normal">
                        ({formatInputType(input)})
                      </span>
                    </Label>

                    {selectedInputs.has(input.param) && (
                      <div className="pt-2 pl-1 space-y-1.5">
                        <Label
                          htmlFor={`desc-${input.param}`}
                          className="text-sm text-muted-foreground"
                        >
                          📝 Modification description
                        </Label>
                        <Textarea
                          id={`desc-${input.param}`}
                          value={value.inputs[input.param] || ""}
                          onChange={(e) =>
                            handleInputDescriptionChange(input.param, e.target.value)
                          }
                          placeholder="Describe how this parameter should be modified..."
                          className="min-h-[80px]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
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
