import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronRight, 
  Type, 
  Hash, 
  ToggleLeft, 
  Calendar, 
  Braces, 
  List,
  GripVertical,
  Code2,
  Asterisk
} from "lucide-react";

interface JsonField {
  id: string;
  name: string;
  type: "string" | "number" | "boolean" | "date" | "object" | "array";
  description?: string;
  sample?: string;
  sourceColumn?: string;
  children?: JsonField[];
}

interface JsonSchemaBuilderProps {
  schema: JsonField[];
  onChange: (schema: JsonField[]) => void;
  columns?: Array<{ id: string; header: string }>;
}

const TYPE_ICONS = {
  string: <Type className="w-3.5 h-3.5" />,
  number: <Hash className="w-3.5 h-3.5" />,
  boolean: <ToggleLeft className="w-3.5 h-3.5" />,
  date: <Calendar className="w-3.5 h-3.5" />,
  object: <Braces className="w-3.5 h-3.5" />,
  array: <List className="w-3.5 h-3.5" />,
};

const TYPE_COLORS = {
  string: "text-green-600 bg-green-500/10",
  number: "text-blue-600 bg-blue-500/10",
  boolean: "text-purple-600 bg-purple-500/10",
  date: "text-amber-600 bg-amber-500/10",
  object: "text-orange-600 bg-orange-500/10",
  array: "text-cyan-600 bg-cyan-500/10",
};

const generateId = () => `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

function FieldRow({ 
  field, 
  depth = 0, 
  onUpdate, 
  onDelete, 
  onAddChild,
  columns 
}: { 
  field: JsonField; 
  depth?: number; 
  onUpdate: (field: JsonField) => void;
  onDelete: () => void;
  onAddChild?: () => void;
  columns?: Array<{ id: string; header: string }>;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = field.type === "object" || field.type === "array";
  const canHaveChildren = hasChildren;

  return (
    <div className={`${depth > 0 ? 'ml-6 border-l-2 border-dashed border-muted-foreground/20 pl-4' : ''}`}>
      <div className="flex items-center gap-2 py-1.5 group">
        <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 cursor-grab" />
        
        {canHaveChildren ? (
          <button 
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-0.5 hover:bg-muted rounded"
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}

        <span className={`p-1 rounded ${TYPE_COLORS[field.type]}`}>
          {TYPE_ICONS[field.type]}
        </span>

        <Input
          value={field.name}
          onChange={(e) => onUpdate({ ...field, name: e.target.value })}
          placeholder="Field name"
          className="h-7 text-xs w-32 font-mono"
        />

        <Select
          value={field.type}
          onValueChange={(value: JsonField["type"]) => {
            const newField = { ...field, type: value };
            if (value === "object" || value === "array") {
              newField.children = field.children || [];
            } else {
              delete newField.children;
            }
            onUpdate(newField);
          }}
        >
          <SelectTrigger className="h-7 w-24 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="string">String</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="boolean">Boolean</SelectItem>
            <SelectItem value="date">Date</SelectItem>
            <SelectItem value="object">Object</SelectItem>
            <SelectItem value="array">Array</SelectItem>
          </SelectContent>
        </Select>

        {columns && columns.length > 0 && field.type !== "object" && field.type !== "array" && (
          <Select
            value={field.sourceColumn || ""}
            onValueChange={(value) => onUpdate({ ...field, sourceColumn: value || undefined })}
          >
            <SelectTrigger className="h-7 w-36 text-xs">
              <SelectValue placeholder="Map to column..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">No mapping</SelectItem>
              {columns.map((col) => (
                <SelectItem key={col.id} value={col.id}>
                  {col.header}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Sample value - only for primitive types */}
        {field.type !== "object" && field.type !== "array" && (
          <Input
            value={field.sample || ""}
            onChange={(e) => onUpdate({ ...field, sample: e.target.value })}
            placeholder="Sample value"
            className="h-7 text-xs w-28 font-mono bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800"
          />
        )}

        <Input
          value={field.description || ""}
          onChange={(e) => onUpdate({ ...field, description: e.target.value })}
          placeholder="Description (optional)"
          className="h-7 text-xs flex-1"
        />

        {canHaveChildren && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onAddChild}
            className="h-7 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      {canHaveChildren && isExpanded && field.children && (
        <div className="mt-1">
          {field.children.map((child, idx) => (
            <FieldRow
              key={child.id}
              field={child}
              depth={depth + 1}
              columns={columns}
              onUpdate={(updated) => {
                const newChildren = [...field.children!];
                newChildren[idx] = updated;
                onUpdate({ ...field, children: newChildren });
              }}
              onDelete={() => {
                const newChildren = field.children!.filter((_, i) => i !== idx);
                onUpdate({ ...field, children: newChildren });
              }}
              onAddChild={() => {
                const newChild: JsonField = {
                  id: generateId(),
                  name: "",
                  type: "string",
                };
                onUpdate({ ...field, children: [...(field.children || []), newChild] });
              }}
            />
          ))}
          {field.children.length === 0 && (
            <div className="ml-6 py-2 text-xs text-muted-foreground italic border-l-2 border-dashed border-muted-foreground/20 pl-4">
              No child fields. Click "Add" to add fields to this {field.type}.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function JsonPreview({ schema }: { schema: JsonField[] }) {
  const generateSampleValue = (field: JsonField): any => {
    // Use sample value if provided
    if (field.sample && field.sample.trim()) {
      const sample = field.sample.trim();
      switch (field.type) {
        case "number":
          const num = parseFloat(sample);
          return isNaN(num) ? 0 : num;
        case "boolean":
          return sample.toLowerCase() === "true";
        default:
          return sample;
      }
    }
    
    // Default sample values
    switch (field.type) {
      case "string":
        return field.name ? `sample_${field.name}` : "sample";
      case "number":
        return 123;
      case "boolean":
        return true;
      case "date":
        return "2025-01-15";
      case "object":
        if (!field.children || field.children.length === 0) return {};
        const obj: Record<string, any> = {};
        field.children.forEach((child) => {
          if (child.name) {
            obj[child.name] = generateSampleValue(child);
          }
        });
        return obj;
      case "array":
        if (!field.children || field.children.length === 0) return [];
        const arrItem: Record<string, any> = {};
        field.children.forEach((child) => {
          if (child.name) {
            arrItem[child.name] = generateSampleValue(child);
          }
        });
        return Object.keys(arrItem).length > 0 ? [arrItem] : [];
      default:
        return null;
    }
  };

  const generatePreviewWithComments = (fields: JsonField[], indent: number = 0): string => {
    const spaces = "  ".repeat(indent);
    const lines: string[] = [];
    
    fields.forEach((field, idx) => {
      if (!field.name) return;
      
      const isLast = idx === fields.length - 1;
      const comma = isLast ? "" : ",";
      
      // Add description as comment if exists
      if (field.description && field.description.trim()) {
        lines.push(`${spaces}  // ${field.description}`);
      }
      
      if (field.type === "object") {
        if (!field.children || field.children.length === 0) {
          lines.push(`${spaces}  "${field.name}": {}${comma}`);
        } else {
          lines.push(`${spaces}  "${field.name}": {`);
          lines.push(generatePreviewWithComments(field.children, indent + 2));
          lines.push(`${spaces}  }${comma}`);
        }
      } else if (field.type === "array") {
        if (!field.children || field.children.length === 0) {
          lines.push(`${spaces}  "${field.name}": []${comma}`);
        } else {
          lines.push(`${spaces}  "${field.name}": [`);
          lines.push(`${spaces}    {`);
          lines.push(generatePreviewWithComments(field.children, indent + 3));
          lines.push(`${spaces}    }`);
          lines.push(`${spaces}  ]${comma}`);
        }
      } else {
        const value = generateSampleValue(field);
        const formattedValue = typeof value === "string" ? `"${value}"` : value;
        lines.push(`${spaces}  "${field.name}": ${formattedValue}${comma}`);
      }
    });
    
    return lines.join("\n");
  };

  const generateFullPreview = () => {
    if (schema.length === 0) return "{}";
    const content = generatePreviewWithComments(schema);
    return `{\n${content}\n}`;
  };

  const previewString = generateFullPreview();

  return (
    <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs overflow-auto max-h-80">
      <pre className="text-slate-100">
        <code dangerouslySetInnerHTML={{ 
          __html: previewString
            .replace(/\/\/ .+/g, (match) => `<span class="text-slate-500 italic">${match}</span>`)
            .replace(/"([^"]+)":/g, '<span class="text-cyan-400">"$1"</span>:')
            .replace(/: "([^"]+)"/g, ': <span class="text-green-400">"$1"</span>')
            .replace(/: (\d+)/g, ': <span class="text-amber-400">$1</span>')
            .replace(/: (true|false)/g, ': <span class="text-purple-400">$1</span>')
        }} />
      </pre>
    </div>
  );
}

interface JsonRequestParam {
  id: string;
  name: string;
  type: "string" | "number" | "boolean" | "date";
  sample?: string;
  description?: string;
  required?: boolean;
}

interface JsonRequestBuilderProps {
  reportType: string;
  params: JsonRequestParam[];
  onReportTypeChange: (value: string) => void;
  onParamsChange: (params: JsonRequestParam[]) => void;
}

export function JsonRequestBuilder({ reportType, params, onReportTypeChange, onParamsChange }: JsonRequestBuilderProps) {
  const addParam = () => {
    const newParam: JsonRequestParam = {
      id: generateId(),
      name: "",
      type: "string",
    };
    onParamsChange([...params, newParam]);
  };

  const updateParam = (index: number, param: JsonRequestParam) => {
    const newParams = [...params];
    newParams[index] = param;
    onParamsChange(newParams);
  };

  const deleteParam = (index: number) => {
    onParamsChange(params.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Code2 className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-medium">JSON Request Structure</span>
      </div>
      
      {/* Report Type */}
      <div className="p-3 border rounded-lg bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <label className="text-xs font-medium text-blue-700 dark:text-blue-300 block mb-1.5">
          Report Type <span className="text-red-500">*</span>
        </label>
        <Input
          value={reportType}
          onChange={(e) => onReportTypeChange(e.target.value)}
          placeholder="F_RP_YOUR_REPORT_NAME_JSON"
          className="h-8 text-xs font-mono bg-white dark:bg-slate-900"
        />
        <p className="text-xs text-blue-600/70 dark:text-blue-400/70 mt-1">
          Example: F_RP_EXCHANGE_RATES_JSON
        </p>
      </div>

      {/* Report Params */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">
            Report Parameters ({params.length})
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addParam}
            className="h-7 text-xs gap-1"
          >
            <Plus className="w-3 h-3" />
            Add Param
          </Button>
        </div>
        
        <div className="border rounded-lg p-3 bg-muted/30 min-h-[80px]">
          {params.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-4 text-muted-foreground">
              <p className="text-xs">No parameters defined yet</p>
              <p className="text-xs opacity-70">Click "Add Param" to add request parameters</p>
            </div>
          ) : (
            <div className="space-y-2">
              {params.map((param, index) => {
                const paramType = param.type || "string";
                const isRequired = param.required || false;
                return (
                <div key={param.id} className="flex items-center gap-2 group">
                  <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 cursor-grab" />
                  
                  <span className={`p-1 rounded ${TYPE_COLORS[paramType] || TYPE_COLORS.string}`}>
                    {TYPE_ICONS[paramType] || TYPE_ICONS.string}
                  </span>
                  
                  <Input
                    value={param.name}
                    onChange={(e) => updateParam(index, { ...param, name: e.target.value })}
                    placeholder="p_param_name"
                    className="h-7 text-xs w-32 font-mono"
                  />
                  
                  <Select
                    value={paramType}
                    onValueChange={(value: JsonRequestParam["type"]) => updateParam(index, { ...param, type: value })}
                  >
                    <SelectTrigger className="h-7 w-24 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="string">String</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="boolean">Boolean</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {/* Required Toggle */}
                  <button
                    type="button"
                    onClick={() => updateParam(index, { ...param, required: !isRequired })}
                    className={`h-7 px-2 text-xs font-medium rounded-md border transition-all flex items-center gap-1 ${
                      isRequired 
                        ? 'bg-red-500 text-white border-red-500' 
                        : 'bg-background border-border hover:border-red-500/50 text-muted-foreground'
                    }`}
                    title={isRequired ? "Required parameter" : "Optional parameter"}
                  >
                    <Asterisk className="w-3 h-3" />
                    <span>{isRequired ? "Req" : "Opt"}</span>
                  </button>
                  
                  <Input
                    value={param.sample || ""}
                    onChange={(e) => updateParam(index, { ...param, sample: e.target.value })}
                    placeholder="Sample value"
                    className="h-7 text-xs w-28 font-mono bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800"
                  />
                  
                  <Input
                    value={param.description || ""}
                    onChange={(e) => updateParam(index, { ...param, description: e.target.value })}
                    placeholder="Description"
                    className="h-7 text-xs flex-1"
                  />
                  
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteParam(index)}
                    className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function JsonRequestPreview({ reportType, params }: { reportType: string; params: JsonRequestParam[] }) {
  const generateParamValue = (param: JsonRequestParam): any => {
    if (param.sample && param.sample.trim()) {
      const sample = param.sample.trim();
      switch (param.type) {
        case "number":
          const num = parseFloat(sample);
          return isNaN(num) ? 0 : num;
        case "boolean":
          return sample.toLowerCase() === "true";
        default:
          return sample;
      }
    }
    
    switch (param.type) {
      case "string":
        return param.name ? `sample_${param.name}` : "sample";
      case "number":
        return 123;
      case "boolean":
        return true;
      case "date":
        return "2025-01-15";
      default:
        return null;
    }
  };

  const generatePreview = () => {
    const lines: string[] = ["{"];
    
    // reportType
    lines.push(`  "reportType": "${reportType}",`);
    
    // reportParams
    lines.push(`  "reportParams": {`);
    
    const namedParams = params.filter(p => p.name);
    namedParams.forEach((param, idx) => {
      const isLast = idx === namedParams.length - 1;
      const comma = isLast ? "" : ",";
      
      // Comment with description and required status
      const requiredMarker = param.required ? " [REQUIRED]" : "";
      if (param.description && param.description.trim()) {
        lines.push(`    // ${param.description}${requiredMarker}`);
      } else if (param.required) {
        lines.push(`    // [REQUIRED]`);
      }
      
      const value = generateParamValue(param);
      const formattedValue = typeof value === "string" ? `"${value}"` : value;
      lines.push(`    "${param.name}": ${formattedValue}${comma}`);
    });
    
    lines.push(`  }`);
    lines.push("}");
    
    return lines.join("\n");
  };

  const previewString = generatePreview();
  const requiredCount = params.filter(p => p.required).length;

  return (
    <div className="space-y-2">
      {requiredCount > 0 && (
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 bg-red-500/20 text-red-600 dark:text-red-400 rounded-full font-medium">
            {requiredCount} required
          </span>
          <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded-full">
            {params.length - requiredCount} optional
          </span>
        </div>
      )}
      <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs overflow-auto max-h-64">
        <pre className="text-slate-100">
          <code dangerouslySetInnerHTML={{ 
            __html: previewString
              .replace(/\/\/ \[REQUIRED\]/g, '<span class="text-red-400 font-semibold">// [REQUIRED]</span>')
              .replace(/\/\/ (.+) \[REQUIRED\]/g, '<span class="text-slate-500 italic">// $1</span> <span class="text-red-400 font-semibold">[REQUIRED]</span>')
              .replace(/\/\/ (?!\[REQUIRED\])(.+)/g, '<span class="text-slate-500 italic">// $1</span>')
              .replace(/"([^"]+)":/g, '<span class="text-cyan-400">"$1"</span>:')
              .replace(/: "([^"]+)"/g, ': <span class="text-green-400">"$1"</span>')
              .replace(/: (\d+)/g, ': <span class="text-amber-400">$1</span>')
              .replace(/: (true|false)/g, ': <span class="text-purple-400">$1</span>')
          }} />
        </pre>
      </div>
    </div>
  );
}

export default function JsonSchemaBuilder({ schema, onChange, columns }: JsonSchemaBuilderProps) {
  const addField = (type: JsonField["type"] = "string") => {
    const newField: JsonField = {
      id: generateId(),
      name: "",
      type,
      children: type === "object" || type === "array" ? [] : undefined,
    };
    onChange([...schema, newField]);
  };

  const updateField = (index: number, field: JsonField) => {
    const newSchema = [...schema];
    newSchema[index] = field;
    onChange(newSchema);
  };

  const deleteField = (index: number) => {
    onChange(schema.filter((_, i) => i !== index));
  };

  const addChildToField = (index: number) => {
    const field = schema[index];
    const newChild: JsonField = {
      id: generateId(),
      name: "",
      type: "string",
    };
    updateField(index, { ...field, children: [...(field.children || []), newChild] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-medium">JSON Response Structure</span>
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addField("string")}
            className="h-7 text-xs gap-1"
          >
            <Type className="w-3 h-3" />
            String
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addField("number")}
            className="h-7 text-xs gap-1"
          >
            <Hash className="w-3 h-3" />
            Number
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addField("object")}
            className="h-7 text-xs gap-1"
          >
            <Braces className="w-3 h-3" />
            Object
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addField("array")}
            className="h-7 text-xs gap-1"
          >
            <List className="w-3 h-3" />
            Array
          </Button>
        </div>
      </div>

      <div className="border rounded-lg p-3 bg-muted/30 min-h-[120px]">
        {schema.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Braces className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm">No fields defined yet</p>
            <p className="text-xs">Add fields using the buttons above to define your JSON structure</p>
          </div>
        ) : (
          <div className="space-y-1">
            {schema.map((field, index) => (
              <FieldRow
                key={field.id}
                field={field}
                columns={columns}
                onUpdate={(updated) => updateField(index, updated)}
                onDelete={() => deleteField(index)}
                onAddChild={() => addChildToField(index)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
