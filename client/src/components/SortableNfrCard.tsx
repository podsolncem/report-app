import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, GripVertical } from "lucide-react";

interface NfrData {
  id: string;
  category: string;
  requirement: string;
  metric: string;
}

interface SortableNfrCardProps {
  nfr: NfrData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableNfrCard({
  nfr,
  index,
  onUpdate,
  onRemove,
}: SortableNfrCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: nfr.id });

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
      className="p-4 border rounded-xl bg-gradient-to-br from-blue-500/5 to-card shadow-sm space-y-3"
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
          <span className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(nfr.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Category</label>
        <Select value={nfr.category} onValueChange={(v) => onUpdate(nfr.id, "category", v)}>
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="performance">Performance</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="reliability">Reliability</SelectItem>
            <SelectItem value="usability">Usability</SelectItem>
            <SelectItem value="scalability">Scalability</SelectItem>
            <SelectItem value="maintainability">Maintainability</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Requirement</label>
        <Textarea
          placeholder="Describe the non-functional requirement..."
          value={nfr.requirement}
          onChange={(e) => onUpdate(nfr.id, "requirement", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Metric / Target</label>
        <Input
          placeholder="e.g., Response time < 2 seconds"
          value={nfr.metric}
          onChange={(e) => onUpdate(nfr.id, "metric", e.target.value)}
          className="h-9"
        />
      </div>
    </div>
  );
}
