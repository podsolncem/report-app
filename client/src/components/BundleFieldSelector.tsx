import { useBundle } from "@/contexts/BundleContext";
import ChoiceButton from "@/components/ChoiceButton";

interface BundleFieldSelectorProps {
  selectedReportId: string;
  fieldPath: string;
  label: string;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  required?: boolean;
  multiSelect?: boolean;
}

export default function BundleFieldSelector({
  selectedReportId,
  fieldPath,
  label,
  value,
  onChange,
  required = false,
  multiSelect = false,
}: BundleFieldSelectorProps) {
  const { bundle } = useBundle();

  if (!bundle || !selectedReportId) {
    return (
      <div className="p-4 border rounded-lg bg-muted/30 text-center">
        <p className="text-sm text-muted-foreground">
          No bundle loaded or report selected
        </p>
      </div>
    );
  }

  const selectedReport = bundle.reports.find(r => r.report_id === selectedReportId);
  
  if (!selectedReport) {
    return (
      <div className="p-4 border rounded-lg bg-muted/30 text-center">
        <p className="text-sm text-muted-foreground">
          Selected report not found in bundle
        </p>
      </div>
    );
  }

  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const fieldData = getNestedValue(selectedReport, fieldPath);

  if (!fieldData) {
    return (
      <div className="p-4 border rounded-lg bg-muted/30 text-center">
        <p className="text-sm text-muted-foreground">
          Field "{fieldPath}" not available in this report
        </p>
      </div>
    );
  }

  const currentValue = fieldData.value;
  const options = fieldData.options || [];
  const fieldName = fieldData.name || label;
  
  const isMultiSelect = Array.isArray(currentValue) || multiSelect;

  if (options.length === 0) {
    return (
      <div className="p-4 border rounded-lg bg-muted/30 text-center">
        <p className="text-sm text-muted-foreground">
          No options available for this field
        </p>
      </div>
    );
  }

  const handleSelect = (selectedValue: string) => {
    if (isMultiSelect) {
      const currentValues = Array.isArray(value) ? value : [];
      if (currentValues.includes(selectedValue)) {
        onChange(currentValues.filter(v => v !== selectedValue));
      } else {
        onChange([...currentValues, selectedValue]);
      }
    } else {
      onChange(selectedValue);
    }
  };

  const isSelected = (optionValue: string) => {
    if (isMultiSelect) {
      return Array.isArray(value) ? value.includes(optionValue) : false;
    }
    return value === optionValue;
  };

  const formatLabel = (optionValue: string | undefined | null): string => {
    if (!optionValue) return 'None';
    return optionValue
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getCurrentValueDisplay = () => {
    if (!currentValue || (Array.isArray(currentValue) && currentValue.length === 0)) {
      return 'None';
    }
    if (Array.isArray(currentValue)) {
      return currentValue.map(v => formatLabel(v)).join(', ');
    }
    return formatLabel(currentValue);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium flex items-center gap-1">
          {fieldName}
          {required && <span className="text-red-500">*</span>}
        </label>
        <span className="text-xs text-muted-foreground bg-indigo-100 dark:bg-indigo-950 px-2 py-0.5 rounded">
          Current: {getCurrentValueDisplay()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option: string) => (
          <ChoiceButton
            key={option}
            label={formatLabel(option)}
            description=""
            selected={isSelected(option)}
            onClick={() => handleSelect(option)}
          />
        ))}
      </div>
    </div>
  );
}
