import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Plus, GripVertical, Settings, Trash2, Table, BarChart3, FileText, Calculator } from "lucide-react";
import { motion, Reorder } from "framer-motion";
import type { TableStructure } from "@shared/schema";

export interface ReportElement {
  id: string;
  type: 'header' | 'table' | 'chart' | 'footer' | 'text';
  label: string;
  fields?: Array<{
    name: string;
    dataType: string;
    formula?: string;
    source?: string;
    description?: string;
  }>;
  chartType?: string;
  tableStructure?: TableStructure;
  position: number;
}

interface LayoutEditorProps {
  elements: ReportElement[];
  onChange: (elements: ReportElement[]) => void;
  onEditElement: (element: ReportElement) => void;
}

const elementTypes = [
  { type: 'header' as const, label: 'Header', icon: FileText, description: 'Report title, date, filters' },
  { type: 'table' as const, label: 'Table', icon: Table, description: 'Data table with columns' },
  { type: 'chart' as const, label: 'Chart', icon: BarChart3, description: 'Visual data representation' },
  { type: 'footer' as const, label: 'Footer', icon: Calculator, description: 'Totals, signatures, notes' },
];

export default function LayoutEditor({ elements, onChange, onEditElement }: LayoutEditorProps) {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const addElement = (type: ReportElement['type']) => {
    const newElement: ReportElement = {
      id: `element-${Date.now()}`,
      type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      position: elements.length,
      fields: [],
    };
    const updatedElements = [...elements, newElement].map((el, idx) => ({
      ...el,
      position: idx
    }));
    onChange(updatedElements);
  };

  const removeElement = (id: string) => {
    const updatedElements = elements
      .filter(el => el.id !== id)
      .map((el, idx) => ({ ...el, position: idx }));
    onChange(updatedElements);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'table': return Table;
      case 'chart': return BarChart3;
      case 'header': return FileText;
      case 'footer': return Calculator;
      default: return FileText;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-heading font-semibold text-foreground mb-3">
          Add Element
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {elementTypes.map((elementType) => {
            const Icon = elementType.icon;
            return (
              <Button
                key={elementType.type}
                variant="outline"
                className="h-auto py-4 flex-col gap-2"
                onClick={() => addElement(elementType.type)}
                data-testid={`button-add-${elementType.type}`}
              >
                <Icon className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">{elementType.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-heading font-semibold text-foreground mb-3">
          Report Layout
        </h3>
        
        {elements.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">
              Add elements to create the report layout
            </p>
          </Card>
        ) : (
          <Reorder.Group
            axis="y"
            values={elements}
            onReorder={(reordered) => {
              const updatedElements = reordered.map((el, idx) => ({
                ...el,
                position: idx
              }));
              onChange(updatedElements);
            }}
            className="space-y-3"
          >
            {elements.map((element) => {
              const Icon = getIcon(element.type);
              return (
                <Reorder.Item
                  key={element.id}
                  value={element}
                  className="bg-card"
                  data-testid={`element-${element.id}`}
                >
                  <Card className="p-4 cursor-move hover-elevate">
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                      <div className="text-primary flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-foreground">{element.label}</div>
                        {element.fields && element.fields.length > 0 && (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {element.fields.map((field, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {field.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onEditElement(element)}
                          data-testid={`button-edit-${element.id}`}
                        >
                          <Settings className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeElement(element.id)}
                          data-testid={`button-delete-${element.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        )}
      </div>
    </div>
  );
}
