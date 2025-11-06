import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";

export interface FieldItem {
  id: string;
  section: "fields" | "filters";
  name: string;
  description: string;
}

interface FieldAdditionBuilderProps {
  value: FieldItem[];
  onChange: (items: FieldItem[]) => void;
}

export default function FieldAdditionBuilder({ value, onChange }: FieldAdditionBuilderProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const sections = [
    { id: "fields" as const, label: "Fields", emptyMessage: "No fields added yet" },
    { id: "filters" as const, label: "Filters", emptyMessage: "No filters added yet" }
  ];

  const addItem = (section: "fields" | "filters") => {
    const newItem: FieldItem = {
      id: `item-${Date.now()}-${Math.random()}`,
      section,
      name: "",
      description: ""
    };
    onChange([...value, newItem]);
    setEditingId(newItem.id);
    setEditName("");
    setEditDescription("");
  };

  const startEdit = (item: FieldItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditDescription(item.description);
  };

  const saveEdit = () => {
    if (!editingId) return;
    
    onChange(
      value.map(item =>
        item.id === editingId
          ? { ...item, name: editName, description: editDescription }
          : item
      )
    );
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  };

  const cancelEdit = () => {
    if (editingId) {
      const item = value.find(i => i.id === editingId);
      if (item && !item.name && !item.description) {
        onChange(value.filter(i => i.id !== editingId));
      }
    }
    setEditingId(null);
    setEditName("");
    setEditDescription("");
  };

  const removeItem = (itemId: string) => {
    onChange(value.filter(item => item.id !== itemId));
  };

  return (
    <div className="space-y-8">
      {sections.map(section => {
        const sectionItems = value.filter(item => item.section === section.id);
        
        return (
          <div key={section.id} className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-primary">{section.label}</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addItem(section.id)}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add {section.id === "fields" ? "Field" : "Filter"}
              </Button>
            </div>

            {sectionItems.length === 0 ? (
              <p className="text-sm text-muted-foreground italic py-4">
                {section.emptyMessage}
              </p>
            ) : (
              <div className="space-y-3">
                {sectionItems.map(item => (
                  <Card key={item.id} className="p-4">
                    {editingId === item.id ? (
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-muted-foreground">
                            Name
                          </label>
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder={`Enter ${section.id === "fields" ? "field" : "filter"} name`}
                            autoFocus
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-muted-foreground">
                            Description
                          </label>
                          <Textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Describe this item"
                            className="min-h-[80px]"
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={cancelEdit}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="default"
                            size="sm"
                            onClick={saveEdit}
                            disabled={!editName.trim()}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm mb-1 truncate">
                            {item.name || <span className="text-muted-foreground italic">Untitled</span>}
                          </div>
                          {item.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(item)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {value.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg bg-muted/20">
          <p className="text-sm text-muted-foreground mb-2">
            No fields or filters added yet
          </p>
          <p className="text-xs text-muted-foreground">
            Click "Add Field" or "Add Filter" to get started
          </p>
        </div>
      )}
    </div>
  );
}
