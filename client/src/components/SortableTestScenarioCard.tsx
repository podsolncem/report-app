import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, GripVertical } from "lucide-react";

interface TestScenarioData {
  id: string;
  type: string;
  scenario: string;
  expectedResult: string;
}

interface SortableTestScenarioCardProps {
  scenario: TestScenarioData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableTestScenarioCard({
  scenario,
  index,
  onUpdate,
  onRemove,
}: SortableTestScenarioCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: scenario.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : ('auto' as any),
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'positive': return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'negative': return 'bg-red-500/20 text-red-600 dark:text-red-400';
      case 'edge': return 'bg-amber-500/20 text-amber-600 dark:text-amber-400';
      default: return 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-4 border rounded-xl bg-gradient-to-br from-cyan-500/5 to-card shadow-sm space-y-3"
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
          <span className={`w-7 h-7 rounded-full ${getTypeColor(scenario.type)} text-sm font-bold flex items-center justify-center`}>
            {index + 1}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(scenario.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Scenario Type</label>
        <Select value={scenario.type} onValueChange={(v) => onUpdate(scenario.id, "type", v)}>
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="positive">Positive</SelectItem>
            <SelectItem value="negative">Negative</SelectItem>
            <SelectItem value="edge">Edge Case</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Scenario</label>
        <Textarea
          placeholder="Describe the test scenario..."
          value={scenario.scenario}
          onChange={(e) => onUpdate(scenario.id, "scenario", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Expected Result</label>
        <Textarea
          placeholder="What should happen..."
          value={scenario.expectedResult}
          onChange={(e) => onUpdate(scenario.id, "expectedResult", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>
    </div>
  );
}
