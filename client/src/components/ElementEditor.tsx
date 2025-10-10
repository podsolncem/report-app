import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import AdvancedTableBuilder from "./AdvancedTableBuilder";
import type { ReportElement } from "./LayoutEditor";
import type { TableStructure } from "@shared/schema";

interface ElementEditorProps {
  element: ReportElement | null;
  open: boolean;
  onClose: () => void;
  onSave: (element: ReportElement) => void;
}

const dataTypes = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'datetime', label: 'Date & Time' },
  { value: 'currency', label: 'Currency' },
  { value: 'percentage', label: 'Percentage' },
];

const chartTypes = [
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'pie', label: 'Pie Chart' },
  { value: 'area', label: 'Area Chart' },
];

export default function ElementEditor({ element, open, onClose, onSave }: ElementEditorProps) {
  const [editedElement, setEditedElement] = useState<ReportElement | null>(element);

  useEffect(() => {
    setEditedElement(element);
  }, [element]);

  const handleSave = () => {
    if (editedElement) {
      onSave(editedElement);
      onClose();
    }
  };

  const addField = () => {
    if (!editedElement) return;
    const newField = {
      name: '',
      dataType: 'text',
      formula: '',
      source: '',
      description: '',
    };
    setEditedElement({
      ...editedElement,
      fields: [...(editedElement.fields || []), newField],
    });
  };

  const updateField = (index: number, key: string, value: string) => {
    if (!editedElement || !editedElement.fields) return;
    const updatedFields = [...editedElement.fields];
    updatedFields[index] = { ...updatedFields[index], [key]: value };
    setEditedElement({ ...editedElement, fields: updatedFields });
  };

  const removeField = (index: number) => {
    if (!editedElement || !editedElement.fields) return;
    setEditedElement({
      ...editedElement,
      fields: editedElement.fields.filter((_, i) => i !== index),
    });
  };

  if (!editedElement) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure Element: {editedElement.type}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div>
            <Label htmlFor="element-label">Element Label</Label>
            <Input
              id="element-label"
              value={editedElement.label}
              onChange={(e) => setEditedElement({ ...editedElement, label: e.target.value })}
              placeholder="e.g., Transaction Table"
              data-testid="input-element-label"
            />
          </div>

          {editedElement.type === 'chart' && (
            <div>
              <Label htmlFor="chart-type">Chart Type</Label>
              <Select
                value={editedElement.chartType || 'bar'}
                onValueChange={(value) => setEditedElement({ ...editedElement, chartType: value })}
              >
                <SelectTrigger data-testid="select-chart-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chartTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {editedElement.type === 'table' && (
            <div>
              <Tabs defaultValue="visual" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="visual" data-testid="tab-visual-table">Visual Table Builder</TabsTrigger>
                  <TabsTrigger value="fields" data-testid="tab-table-fields">Fields & Data</TabsTrigger>
                </TabsList>
                
                <TabsContent value="visual" className="mt-4">
                  <AdvancedTableBuilder
                    tableStructure={editedElement.tableStructure || null}
                    onChange={(structure: TableStructure) => 
                      setEditedElement({ ...editedElement, tableStructure: structure })
                    }
                  />
                </TabsContent>
                
                <TabsContent value="fields" className="mt-4">
                  <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Fields and Formulas</Label>
              <Button
                size="sm"
                variant="outline"
                onClick={addField}
                className="gap-2"
                data-testid="button-add-field"
              >
                <Plus className="w-4 h-4" />
                Add Field
              </Button>
            </div>

            <div className="space-y-4">
              {editedElement.fields?.map((field, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Field {index + 1}</h4>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeField(index)}
                        data-testid={`button-remove-field-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Field Name</Label>
                        <Input
                          value={field.name}
                          onChange={(e) => updateField(index, 'name', e.target.value)}
                          placeholder="e.g., Amount"
                          data-testid={`input-field-name-${index}`}
                        />
                      </div>
                      <div>
                        <Label>Data Type</Label>
                        <Select
                          value={field.dataType}
                          onValueChange={(value) => updateField(index, 'dataType', value)}
                        >
                          <SelectTrigger data-testid={`select-data-type-${index}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {dataTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label>Data Source</Label>
                      <Input
                        value={field.source || ''}
                        onChange={(e) => updateField(index, 'source', e.target.value)}
                        placeholder="e.g., transactions.amount"
                        data-testid={`input-field-source-${index}`}
                      />
                    </div>

                    <div>
                      <Label>Formula (optional)</Label>
                      <Textarea
                        value={field.formula || ''}
                        onChange={(e) => updateField(index, 'formula', e.target.value)}
                        placeholder="e.g., SUM(amount) WHERE status='completed'"
                        className="font-mono text-sm"
                        data-testid={`input-field-formula-${index}`}
                      />
                    </div>

                    <div>
                      <Label>Description</Label>
                      <Input
                        value={field.description || ''}
                        onChange={(e) => updateField(index, 'description', e.target.value)}
                        placeholder="Brief field description"
                        data-testid={`input-field-description-${index}`}
                      />
                    </div>
                  </div>
                </Card>
              ))}

              {(!editedElement.fields || editedElement.fields.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Click "Add Field" to define the data structure
                </p>
              )}
            </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}

          {editedElement.type !== 'table' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label>Fields and Formulas</Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addField}
                  className="gap-2"
                  data-testid="button-add-field"
                >
                  <Plus className="w-4 h-4" />
                  Add Field
                </Button>
              </div>

              <div className="space-y-4">
                {editedElement.fields?.map((field, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">Field {index + 1}</h4>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeField(index)}
                          data-testid={`button-remove-field-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label>Field Name</Label>
                          <Input
                            value={field.name}
                            onChange={(e) => updateField(index, 'name', e.target.value)}
                            placeholder="e.g., Amount"
                            data-testid={`input-field-name-${index}`}
                          />
                        </div>
                        <div>
                          <Label>Data Type</Label>
                          <Select
                            value={field.dataType}
                            onValueChange={(value) => updateField(index, 'dataType', value)}
                          >
                            <SelectTrigger data-testid={`select-data-type-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {dataTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label>Data Source</Label>
                        <Input
                          value={field.source || ''}
                          onChange={(e) => updateField(index, 'source', e.target.value)}
                          placeholder="e.g., transactions.amount"
                          data-testid={`input-field-source-${index}`}
                        />
                      </div>

                      <div>
                        <Label>Formula (optional)</Label>
                        <Textarea
                          value={field.formula || ''}
                          onChange={(e) => updateField(index, 'formula', e.target.value)}
                          placeholder="e.g., SUM(amount) WHERE status='completed'"
                          className="font-mono text-sm"
                          data-testid={`input-field-formula-${index}`}
                        />
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Input
                          value={field.description || ''}
                          onChange={(e) => updateField(index, 'description', e.target.value)}
                          placeholder="Brief field description"
                          data-testid={`input-field-description-${index}`}
                        />
                      </div>
                    </div>
                  </Card>
                ))}

                {(!editedElement.fields || editedElement.fields.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Click "Add Field" to define the data structure
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} data-testid="button-save-element">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
