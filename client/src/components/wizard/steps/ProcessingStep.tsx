import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Layers, ArrowUpDown, Calculator, GripVertical } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint, WizardFieldGroup } from "../WizardStepContent";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface ProcessingStepProps {
  formData: {
    enableTotals: boolean;
    totalsPlacement: string;
    groupings: any[];
    groupTotals: any[];
    sortingRules: any[];
    columns: any[];
  };
  onInputChange: (field: string, value: any) => void;
}

function SortableGroupingItem({ item, index, onUpdate, onRemove }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border">
      <button type="button" {...attributes} {...listeners} className="cursor-grab p-1 text-muted-foreground/50 hover:text-muted-foreground">
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-600 text-xs font-semibold flex items-center justify-center">
        {index + 1}
      </span>
      <Input
        placeholder="Field name or formula"
        value={item.field}
        onChange={(e) => onUpdate(item.id, "field", e.target.value)}
        className="flex-1 h-8"
      />
      <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(item.id)} className="text-red-500 h-8 w-8 p-0">
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

function SortableSortingItem({ item, index, onUpdate, onRemove }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border">
      <button type="button" {...attributes} {...listeners} className="cursor-grab p-1 text-muted-foreground/50 hover:text-muted-foreground">
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-600 text-xs font-semibold flex items-center justify-center">
        {index + 1}
      </span>
      <Input
        placeholder="Field name"
        value={item.field}
        onChange={(e) => onUpdate(item.id, "field", e.target.value)}
        className="flex-1 h-8"
      />
      <Select value={item.direction} onValueChange={(v) => onUpdate(item.id, "direction", v)}>
        <SelectTrigger className="w-24 h-8">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ASC">ASC</SelectItem>
          <SelectItem value="DESC">DESC</SelectItem>
        </SelectContent>
      </Select>
      <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(item.id)} className="text-red-500 h-8 w-8 p-0">
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function ProcessingStep({ formData, onInputChange }: ProcessingStepProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const addGrouping = () => {
    const newGrouping = { id: `grp-${Date.now()}`, field: "", showHeader: true };
    onInputChange("groupings", [...formData.groupings, newGrouping]);
  };

  const updateGrouping = (id: string, field: string, value: any) => {
    const updated = formData.groupings.map((g: any) => g.id === id ? { ...g, [field]: value } : g);
    onInputChange("groupings", updated);
  };

  const removeGrouping = (id: string) => {
    onInputChange("groupings", formData.groupings.filter((g: any) => g.id !== id));
  };

  const handleGroupingDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.groupings.findIndex((g: any) => g.id === active.id);
    const newIndex = formData.groupings.findIndex((g: any) => g.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("groupings", arrayMove(formData.groupings, oldIndex, newIndex));
    }
  };

  const addSortingRule = () => {
    const newRule = { id: `sort-${Date.now()}`, field: "", direction: "ASC" };
    onInputChange("sortingRules", [...formData.sortingRules, newRule]);
  };

  const updateSortingRule = (id: string, field: string, value: any) => {
    const updated = formData.sortingRules.map((r: any) => r.id === id ? { ...r, [field]: value } : r);
    onInputChange("sortingRules", updated);
  };

  const removeSortingRule = (id: string) => {
    onInputChange("sortingRules", formData.sortingRules.filter((r: any) => r.id !== id));
  };

  const handleSortingDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.sortingRules.findIndex((r: any) => r.id === active.id);
    const newIndex = formData.sortingRules.findIndex((r: any) => r.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("sortingRules", arrayMove(formData.sortingRules, oldIndex, newIndex));
    }
  };

  const addGroupTotal = () => {
    const newTotal = { id: `gtot-${Date.now()}`, column: "", aggregation: "sum" };
    onInputChange("groupTotals", [...formData.groupTotals, newTotal]);
  };

  const updateGroupTotal = (id: string, field: string, value: any) => {
    const updated = formData.groupTotals.map((t: any) => t.id === id ? { ...t, [field]: value } : t);
    onInputChange("groupTotals", updated);
  };

  const removeGroupTotal = (id: string) => {
    onInputChange("groupTotals", formData.groupTotals.filter((t: any) => t.id !== id));
  };

  return (
    <WizardStepContent>
      <WizardHint>
        Configure how data is processed: grouping, sorting, and aggregation rules.
      </WizardHint>

      {/* Report Totals */}
      <WizardSection
        title="Report Totals"
        description="Add a totals row to the report"
        icon={<Calculator className="w-4 h-4 text-emerald-500" />}
        variant="card"
      >
        <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/20">
          <div className="flex items-center gap-3">
            <Switch
              checked={formData.enableTotals}
              onCheckedChange={(checked) => onInputChange("enableTotals", checked)}
            />
            <div>
              <Label className="font-medium">Enable Report Totals</Label>
              <p className="text-xs text-muted-foreground">Show sum/count totals for numeric columns</p>
            </div>
          </div>

          {formData.enableTotals && (
            <Select value={formData.totalsPlacement} onValueChange={(v) => onInputChange("totalsPlacement", v)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bottom">Bottom</SelectItem>
                <SelectItem value="perPage">Per Page</SelectItem>
                <SelectItem value="both">Both</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </WizardSection>

      {/* Groupings */}
      <WizardSection
        title="Data Groupings"
        description="Group data by fields (in order of priority)"
        icon={<Layers className="w-4 h-4 text-purple-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addGrouping} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Group
          </Button>
        </div>

        {formData.groupings.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleGroupingDragEnd}>
            <SortableContext items={formData.groupings.map((g: any) => g.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {formData.groupings.map((g: any, idx: number) => (
                  <SortableGroupingItem key={g.id} item={g} index={idx} onUpdate={updateGrouping} onRemove={removeGrouping} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-4 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            No groupings defined. Data will display in flat list format.
          </div>
        )}
      </WizardSection>

      {/* Group Totals */}
      {formData.groupings.length > 0 && (
        <WizardSection
          title="Group Totals"
          description="Aggregate values per group"
          variant="card"
        >
          <div className="flex justify-end mb-3">
            <Button type="button" onClick={addGroupTotal} variant="outline" size="sm" className="gap-1">
              <Plus className="w-4 h-4" />
              Add Total
            </Button>
          </div>

          {formData.groupTotals.length > 0 ? (
            <div className="space-y-2">
              {formData.groupTotals.map((t: any, idx: number) => (
                <div key={t.id} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-600 text-xs font-semibold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <Select value={t.column} onValueChange={(v) => updateGroupTotal(t.id, "column", v)}>
                    <SelectTrigger className="flex-1 h-8">
                      <SelectValue placeholder="Select column" />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.columns.map((col: any) => (
                        <SelectItem key={col.id} value={col.header || col.id}>
                          {col.header || "Untitled"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={t.aggregation} onValueChange={(v) => updateGroupTotal(t.id, "aggregation", v)}>
                    <SelectTrigger className="w-28 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sum">Sum</SelectItem>
                      <SelectItem value="avg">Average</SelectItem>
                      <SelectItem value="min">Min</SelectItem>
                      <SelectItem value="max">Max</SelectItem>
                      <SelectItem value="count">Count</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeGroupTotal(t.id)} className="text-red-500 h-8 w-8 p-0">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
              No group totals. Add aggregations for grouped data.
            </div>
          )}
        </WizardSection>
      )}

      {/* Sorting */}
      <WizardSection
        title="Sorting Rules"
        description="Define how data is ordered (in priority)"
        icon={<ArrowUpDown className="w-4 h-4 text-blue-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addSortingRule} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Sort
          </Button>
        </div>

        {formData.sortingRules.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSortingDragEnd}>
            <SortableContext items={formData.sortingRules.map((r: any) => r.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {formData.sortingRules.map((r: any, idx: number) => (
                  <SortableSortingItem key={r.id} item={r} index={idx} onUpdate={updateSortingRule} onRemove={removeSortingRule} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-4 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            No sorting rules. Data will appear in source order.
          </div>
        )}
      </WizardSection>
    </WizardStepContent>
  );
}
