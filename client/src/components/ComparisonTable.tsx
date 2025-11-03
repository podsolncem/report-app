import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";

export interface ComparisonRow {
  id: string;
  section: string;
  currentState: string;
  change: string;
  newState: string;
}

interface ComparisonTableProps {
  value: ComparisonRow[];
  onChange: (rows: ComparisonRow[]) => void;
  sections: Array<{ id: string; label: string }>;
}

export default function ComparisonTable({ value, onChange, sections }: ComparisonTableProps) {
  const addRow = (sectionId: string) => {
    const newRow: ComparisonRow = {
      id: `row-${Date.now()}-${Math.random()}`,
      section: sectionId,
      currentState: '',
      change: '',
      newState: ''
    };
    onChange([...value, newRow]);
  };

  const updateRow = (rowId: string, field: keyof ComparisonRow, newValue: string) => {
    onChange(
      value.map(row =>
        row.id === rowId ? { ...row, [field]: newValue } : row
      )
    );
  };

  const removeRow = (rowId: string) => {
    onChange(value.filter(row => row.id !== rowId));
  };

  return (
    <div className="space-y-6">
      {sections.map(section => {
        const sectionRows = value.filter(row => row.section === section.id);
        
        return (
          <div key={section.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-primary">{section.label}</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addRow(section.id)}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Row
              </Button>
            </div>

            {sectionRows.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                No rows added yet. Click "Add Row" to start.
              </p>
            ) : (
              <div className="space-y-4">
                {sectionRows.map(row => (
                  <div key={row.id} className="p-4 border rounded-lg bg-card">
                    <div className="flex flex-col md:flex-row gap-4 items-stretch">
                      <div className="flex-1 flex flex-col space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">
                          Current State
                        </label>
                        <Textarea
                          value={row.currentState}
                          onChange={(e) => updateRow(row.id, 'currentState', e.target.value)}
                          placeholder="Describe current state"
                          className="min-h-[100px] flex-1 resize-none"
                        />
                      </div>

                      <div className="flex-1 flex flex-col space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">
                          Change
                        </label>
                        <Textarea
                          value={row.change}
                          onChange={(e) => updateRow(row.id, 'change', e.target.value)}
                          placeholder="What's changing?"
                          className="min-h-[100px] flex-1 resize-none"
                        />
                      </div>

                      <div className="flex-1 flex flex-col space-y-1">
                        <label className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                          New State
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRow(row.id)}
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </label>
                        <Textarea
                          value={row.newState}
                          onChange={(e) => updateRow(row.id, 'newState', e.target.value)}
                          placeholder="Describe new state"
                          className="min-h-[100px] flex-1 resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {value.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <p className="text-sm text-muted-foreground mb-3">
            No comparison rows added yet
          </p>
          <p className="text-xs text-muted-foreground">
            Add rows to describe what's changing in your report
          </p>
        </div>
      )}
    </div>
  );
}
