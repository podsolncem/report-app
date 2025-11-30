import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, GripVertical } from "lucide-react";

interface AssumptionData {
  id: string;
  assumption: string;
}

interface SortableAssumptionCardProps {
  item: AssumptionData;
  index: number;
  onUpdate: (id: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableAssumptionCard({
  item,
  index,
  onUpdate,
  onRemove,
}: SortableAssumptionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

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
      className="group relative flex items-start gap-2 p-3 border rounded-lg bg-gradient-to-br from-amber-500/5 to-card hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-0.5 rounded hover:bg-muted/50 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <span className="text-xs font-medium text-muted-foreground/70 min-w-[20px]">{index + 1}.</span>
      </div>
      <div className="flex-1">
        <Input
          placeholder="Assumption made during specification..."
          value={item.assumption}
          onChange={(e) => onUpdate(item.id, e.target.value)}
          className="h-8 text-sm"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onRemove(item.id)}
        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600 hover:bg-red-500/10"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}
