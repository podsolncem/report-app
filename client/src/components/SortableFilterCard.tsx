import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Trash2, GripVertical } from "lucide-react";

interface FilterData {
  id: string;
  name: string;
  sample: string;
  required: boolean;
  defaultValue: string;
}

interface SortableFilterCardProps {
  filter: FilterData;
  index: number;
  onUpdate: (id: string, field: string, value: string | boolean) => void;
  onRemove: (id: string) => void;
}

export default function SortableFilterCard({
  filter,
  index,
  onUpdate,
  onRemove,
}: SortableFilterCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: filter.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : ('auto' as any),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-4 border rounded-xl bg-gradient-to-br from-amber-500/10 to-card dark:from-amber-500/20 shadow-sm space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 -ml-1 rounded hover:bg-muted/50 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <span className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-500 dark:text-amber-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
            {filter.name || "Untitled"}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(filter.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Filter Name */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Filter Name</label>
        <Input
          placeholder="e.g., Date From, Participant"
          value={filter.name}
          onChange={(e) => onUpdate(filter.id, "name", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Sample Value */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Sample Value / Format</label>
        <Input
          placeholder="e.g., 27-07-2017 To 22-04-2020"
          value={filter.sample}
          onChange={(e) => onUpdate(filter.id, "sample", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Default Value */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Default Value</label>
        <Input
          placeholder="e.g., Today, All, Empty..."
          value={filter.defaultValue || ""}
          onChange={(e) => onUpdate(filter.id, "defaultValue", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Required Checkbox */}
      <div className="flex items-center space-x-2 pt-1">
        <Checkbox
          id={`required-${filter.id}`}
          checked={filter.required || false}
          onCheckedChange={(checked) => onUpdate(filter.id, "required", checked as boolean)}
        />
        <Label htmlFor={`required-${filter.id}`} className="font-normal cursor-pointer text-sm">
          Required
        </Label>
      </div>
    </div>
  );
}
