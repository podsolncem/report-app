import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "./ui/card";
import type { ReportElement } from "./LayoutEditor";

interface ElementEditorProps {
  element: ReportElement | null;
  open: boolean;
  onClose: () => void;
  onSave: (element: ReportElement) => void;
}

const dataTypes = [
  { value: 'text', label: 'Текст' },
  { value: 'number', label: 'Число' },
  { value: 'date', label: 'Дата' },
  { value: 'datetime', label: 'Дата и время' },
  { value: 'currency', label: 'Валюта' },
  { value: 'percentage', label: 'Процент' },
];

const chartTypes = [
  { value: 'bar', label: 'Столбчатая диаграмма' },
  { value: 'line', label: 'Линейный график' },
  { value: 'pie', label: 'Круговая диаграмма' },
  { value: 'area', label: 'Диаграмма с областями' },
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
          <DialogTitle>Настройка элемента: {editedElement.type}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div>
            <Label htmlFor="element-label">Название элемента</Label>
            <Input
              id="element-label"
              value={editedElement.label}
              onChange={(e) => setEditedElement({ ...editedElement, label: e.target.value })}
              placeholder="Например: Таблица транзакций"
              data-testid="input-element-label"
            />
          </div>

          {editedElement.type === 'chart' && (
            <div>
              <Label htmlFor="chart-type">Тип графика</Label>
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

          <div>
            <div className="flex items-center justify-between mb-3">
              <Label>Поля и формулы</Label>
              <Button
                size="sm"
                variant="outline"
                onClick={addField}
                className="gap-2"
                data-testid="button-add-field"
              >
                <Plus className="w-4 h-4" />
                Добавить поле
              </Button>
            </div>

            <div className="space-y-4">
              {editedElement.fields?.map((field, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Поле {index + 1}</h4>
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
                        <Label>Название поля</Label>
                        <Input
                          value={field.name}
                          onChange={(e) => updateField(index, 'name', e.target.value)}
                          placeholder="Например: Сумма"
                          data-testid={`input-field-name-${index}`}
                        />
                      </div>
                      <div>
                        <Label>Тип данных</Label>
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
                      <Label>Источник данных</Label>
                      <Input
                        value={field.source || ''}
                        onChange={(e) => updateField(index, 'source', e.target.value)}
                        placeholder="Например: transactions.amount"
                        data-testid={`input-field-source-${index}`}
                      />
                    </div>

                    <div>
                      <Label>Формула (опционально)</Label>
                      <Textarea
                        value={field.formula || ''}
                        onChange={(e) => updateField(index, 'formula', e.target.value)}
                        placeholder="Например: SUM(amount) WHERE status='completed'"
                        className="font-mono text-sm"
                        data-testid={`input-field-formula-${index}`}
                      />
                    </div>

                    <div>
                      <Label>Описание</Label>
                      <Input
                        value={field.description || ''}
                        onChange={(e) => updateField(index, 'description', e.target.value)}
                        placeholder="Краткое описание поля"
                        data-testid={`input-field-description-${index}`}
                      />
                    </div>
                  </div>
                </Card>
              ))}

              {(!editedElement.fields || editedElement.fields.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Нажмите "Добавить поле" чтобы определить структуру данных
                </p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={handleSave} data-testid="button-save-element">
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
