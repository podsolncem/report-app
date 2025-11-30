import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, GripVertical } from "lucide-react";

interface SortingRuleData {
  id: string;
  field: string;
  direction: string;
}

interface ColumnData {
  id: string;
  header: string;
}

interface SortableSortingRuleCardProps {
  rule: SortingRuleData;
  index: number;
  columns: ColumnData[];
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableSortingRuleCard({
  rule,
  index,
  columns,
  onUpdate,
  onRemove,
}: SortableSortingRuleCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rule.id });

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
      className="flex items-center gap-3 p-3 border rounded-lg bg-gradient-to-br from-violet-500/10 to-card dark:from-violet-500/20"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted/50 text-muted-foreground/50 hover:text-muted-foreground transition-colors flex-shrink-0"
        title="Drag to reorder"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
        {index + 1}
      </span>
      <Select
        value={rule.field}
        onValueChange={(value) => onUpdate(rule.id, "field", value)}
      >
        <SelectTrigger className="flex-1 h-9">
          <SelectValue placeholder="Select column" />
        </SelectTrigger>
        <SelectContent>
          {columns.map((col) => (
            <SelectItem key={col.id} value={col.header || col.id}>
              {col.header || "Untitled Column"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex gap-0.5">
        <button
          type="button"
          onClick={() => onUpdate(rule.id, "direction", "asc")}
          className={`px-3 py-1.5 text-xs font-medium rounded-l-lg border transition-all ${rule.direction === "asc" ? 'bg-violet-500 text-white border-violet-500' : 'bg-background border-border hover:border-violet-500/50'}`}
        >
          ASC ↑
        </button>
        <button
          type="button"
          onClick={() => onUpdate(rule.id, "direction", "desc")}
          className={`px-3 py-1.5 text-xs font-medium rounded-r-lg border transition-all ${rule.direction === "desc" ? 'bg-violet-500 text-white border-violet-500' : 'bg-background border-border hover:border-violet-500/50'}`}
        >
          DESC ↓
        </button>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onRemove(rule.id)}
        className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-8 w-8 p-0 flex-shrink-0"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
