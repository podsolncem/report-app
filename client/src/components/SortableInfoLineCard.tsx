import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, GripVertical } from "lucide-react";

interface InfoLineData {
  id: string;
  label: string;
  value: string;
}

interface SortableInfoLineCardProps {
  info: InfoLineData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableInfoLineCard({
  info,
  index,
  onUpdate,
  onRemove,
}: SortableInfoLineCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: info.id });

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
      className="p-4 border rounded-xl bg-gradient-to-br from-emerald-500/10 to-card dark:from-emerald-500/20 shadow-sm space-y-3"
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
          <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
            {info.label || "Untitled"}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(info.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Label */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Label</label>
        <Input
          placeholder="e.g., Report Date, Prepared By"
          value={info.label}
          onChange={(e) => onUpdate(info.id, "label", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Value */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Value</label>
        <Input
          placeholder="e.g., [Dynamic], John Smith"
          value={info.value}
          onChange={(e) => onUpdate(info.id, "value", e.target.value)}
          className="h-9"
        />
      </div>
    </div>
  );
}
