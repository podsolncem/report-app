import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Target, Shield, TestTube, CheckCircle2, Ban, Lightbulb, GripVertical, Trash2 } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint } from "../WizardStepContent";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable";
import SortableImpactZoneCard from "@/components/SortableImpactZoneCard";
import SortableNfrCard from "@/components/SortableNfrCard";
import SortableTestScenarioCard from "@/components/SortableTestScenarioCard";
import SortableAcceptanceCriterionCard from "@/components/SortableAcceptanceCriterionCard";
import SortableOutOfScopeCard from "@/components/SortableOutOfScopeCard";
import SortableAssumptionCard from "@/components/SortableAssumptionCard";

interface RequirementsStepProps {
  formData: {
    impactZones: any[];
    nfrItems: any[];
    testScenarios: any[];
    acceptanceCriteria: any[];
    outOfScopeItems: any[];
    assumptionItems: any[];
  };
  onInputChange: (field: string, value: any) => void;
}

export default function RequirementsStep({ formData, onInputChange }: RequirementsStepProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Impact Zones
  const addImpactZone = () => {
    const newZone = { id: `iz-${Date.now()}`, type: "module", name: "", description: "" };
    onInputChange("impactZones", [...formData.impactZones, newZone]);
  };
  const updateImpactZone = (id: string, field: string, value: any) => {
    const updated = formData.impactZones.map((z: any) => z.id === id ? { ...z, [field]: value } : z);
    onInputChange("impactZones", updated);
  };
  const removeImpactZone = (id: string) => {
    onInputChange("impactZones", formData.impactZones.filter((z: any) => z.id !== id));
  };
  const handleImpactDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.impactZones.findIndex((z: any) => z.id === active.id);
    const newIndex = formData.impactZones.findIndex((z: any) => z.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("impactZones", arrayMove(formData.impactZones, oldIndex, newIndex));
    }
  };

  // NFRs
  const addNfrItem = () => {
    const newNfr = { id: `nfr-${Date.now()}`, category: "performance", requirement: "", metric: "" };
    onInputChange("nfrItems", [...formData.nfrItems, newNfr]);
  };
  const updateNfrItem = (id: string, field: string, value: any) => {
    const updated = formData.nfrItems.map((n: any) => n.id === id ? { ...n, [field]: value } : n);
    onInputChange("nfrItems", updated);
  };
  const removeNfrItem = (id: string) => {
    onInputChange("nfrItems", formData.nfrItems.filter((n: any) => n.id !== id));
  };
  const handleNfrDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.nfrItems.findIndex((n: any) => n.id === active.id);
    const newIndex = formData.nfrItems.findIndex((n: any) => n.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("nfrItems", arrayMove(formData.nfrItems, oldIndex, newIndex));
    }
  };

  // Test Scenarios
  const addTestScenario = () => {
    const newTest = { id: `test-${Date.now()}`, type: "positive", scenario: "", expectedResult: "" };
    onInputChange("testScenarios", [...formData.testScenarios, newTest]);
  };
  const updateTestScenario = (id: string, field: string, value: any) => {
    const updated = formData.testScenarios.map((t: any) => t.id === id ? { ...t, [field]: value } : t);
    onInputChange("testScenarios", updated);
  };
  const removeTestScenario = (id: string) => {
    onInputChange("testScenarios", formData.testScenarios.filter((t: any) => t.id !== id));
  };
  const handleTestDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.testScenarios.findIndex((t: any) => t.id === active.id);
    const newIndex = formData.testScenarios.findIndex((t: any) => t.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("testScenarios", arrayMove(formData.testScenarios, oldIndex, newIndex));
    }
  };

  // Acceptance Criteria
  const addAcceptanceCriterion = () => {
    const newCrit = { id: `ac-${Date.now()}`, criterion: "", verificationMethod: "" };
    onInputChange("acceptanceCriteria", [...formData.acceptanceCriteria, newCrit]);
  };
  const updateAcceptanceCriterion = (id: string, field: string, value: any) => {
    const updated = formData.acceptanceCriteria.map((c: any) => c.id === id ? { ...c, [field]: value } : c);
    onInputChange("acceptanceCriteria", updated);
  };
  const removeAcceptanceCriterion = (id: string) => {
    onInputChange("acceptanceCriteria", formData.acceptanceCriteria.filter((c: any) => c.id !== id));
  };
  const handleAcceptanceDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.acceptanceCriteria.findIndex((c: any) => c.id === active.id);
    const newIndex = formData.acceptanceCriteria.findIndex((c: any) => c.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("acceptanceCriteria", arrayMove(formData.acceptanceCriteria, oldIndex, newIndex));
    }
  };

  // Out of Scope
  const addOutOfScope = () => {
    const newItem = { id: `oos-${Date.now()}`, item: "" };
    onInputChange("outOfScopeItems", [...formData.outOfScopeItems, newItem]);
  };
  const updateOutOfScope = (id: string, value: string) => {
    const updated = formData.outOfScopeItems.map((i: any) => i.id === id ? { ...i, item: value } : i);
    onInputChange("outOfScopeItems", updated);
  };
  const removeOutOfScope = (id: string) => {
    onInputChange("outOfScopeItems", formData.outOfScopeItems.filter((i: any) => i.id !== id));
  };
  const handleOutOfScopeDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.outOfScopeItems.findIndex((i: any) => i.id === active.id);
    const newIndex = formData.outOfScopeItems.findIndex((i: any) => i.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("outOfScopeItems", arrayMove(formData.outOfScopeItems, oldIndex, newIndex));
    }
  };

  // Assumptions
  const addAssumption = () => {
    const newItem = { id: `asm-${Date.now()}`, assumption: "" };
    onInputChange("assumptionItems", [...formData.assumptionItems, newItem]);
  };
  const updateAssumption = (id: string, value: string) => {
    const updated = formData.assumptionItems.map((i: any) => i.id === id ? { ...i, assumption: value } : i);
    onInputChange("assumptionItems", updated);
  };
  const removeAssumption = (id: string) => {
    onInputChange("assumptionItems", formData.assumptionItems.filter((i: any) => i.id !== id));
  };
  const handleAssumptionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = formData.assumptionItems.findIndex((i: any) => i.id === active.id);
    const newIndex = formData.assumptionItems.findIndex((i: any) => i.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onInputChange("assumptionItems", arrayMove(formData.assumptionItems, oldIndex, newIndex));
    }
  };

  return (
    <WizardStepContent>
      <WizardHint>
        Document impact analysis, non-functional requirements, and acceptance criteria
        for your report specification.
      </WizardHint>

      {/* Impact Zones */}
      <WizardSection
        title="Impact Zones"
        description="Areas affected by this report"
        icon={<Target className="w-4 h-4 text-purple-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addImpactZone} variant="outline" size="sm" className="gap-1 bg-purple-500 hover:bg-purple-600 text-white border-none">
            <Plus className="w-4 h-4" />
            Add Zone
          </Button>
        </div>
        {formData.impactZones.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleImpactDragEnd}>
            <SortableContext items={formData.impactZones.map((z: any) => z.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.impactZones.map((zone: any, idx: number) => (
                  <SortableImpactZoneCard key={zone.id} zone={zone} index={idx} onUpdate={updateImpactZone} onRemove={removeImpactZone} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-6 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No impact zones defined
          </div>
        )}
      </WizardSection>

      {/* NFRs */}
      <WizardSection
        title="Non-Functional Requirements"
        description="Performance, security, and other quality requirements"
        icon={<Shield className="w-4 h-4 text-blue-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addNfrItem} variant="outline" size="sm" className="gap-1 bg-blue-500 hover:bg-blue-600 text-white border-none">
            <Plus className="w-4 h-4" />
            Add NFR
          </Button>
        </div>
        {formData.nfrItems.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleNfrDragEnd}>
            <SortableContext items={formData.nfrItems.map((n: any) => n.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.nfrItems.map((nfr: any, idx: number) => (
                  <SortableNfrCard key={nfr.id} nfr={nfr} index={idx} onUpdate={updateNfrItem} onRemove={removeNfrItem} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-6 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No NFRs defined
          </div>
        )}
      </WizardSection>

      {/* Test Scenarios */}
      <WizardSection
        title="Test Scenarios"
        description="Test cases for validation"
        icon={<TestTube className="w-4 h-4 text-cyan-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addTestScenario} variant="outline" size="sm" className="gap-1 bg-cyan-500 hover:bg-cyan-600 text-white border-none">
            <Plus className="w-4 h-4" />
            Add Test
          </Button>
        </div>
        {formData.testScenarios.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleTestDragEnd}>
            <SortableContext items={formData.testScenarios.map((t: any) => t.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.testScenarios.map((test: any, idx: number) => (
                  <SortableTestScenarioCard key={test.id} scenario={test} index={idx} onUpdate={updateTestScenario} onRemove={removeTestScenario} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-6 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            <TestTube className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No test scenarios
          </div>
        )}
      </WizardSection>

      {/* Acceptance Criteria */}
      <WizardSection
        title="Success Criteria"
        description="Conditions for acceptance"
        icon={<CheckCircle2 className="w-4 h-4 text-green-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-3">
          <Button type="button" onClick={addAcceptanceCriterion} variant="outline" size="sm" className="gap-1 bg-green-500 hover:bg-green-600 text-white border-none">
            <Plus className="w-4 h-4" />
            Add Criterion
          </Button>
        </div>
        {formData.acceptanceCriteria.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleAcceptanceDragEnd}>
            <SortableContext items={formData.acceptanceCriteria.map((c: any) => c.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.acceptanceCriteria.map((crit: any, idx: number) => (
                  <SortableAcceptanceCriterionCard key={crit.id} criterion={crit} index={idx} onUpdate={updateAcceptanceCriterion} onRemove={removeAcceptanceCriterion} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-6 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No acceptance criteria
          </div>
        )}
      </WizardSection>

      {/* Out of Scope & Assumptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WizardSection
          title="Out of Scope"
          description="What's NOT included"
          icon={<Ban className="w-4 h-4 text-gray-500" />}
          variant="card"
        >
          <div className="flex justify-end mb-3">
            <Button type="button" onClick={addOutOfScope} variant="outline" size="sm" className="gap-1">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
          {formData.outOfScopeItems.length > 0 ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleOutOfScopeDragEnd}>
              <SortableContext items={formData.outOfScopeItems.map((i: any) => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {formData.outOfScopeItems.map((item: any, idx: number) => (
                    <SortableOutOfScopeCard key={item.id} item={item} index={idx} onUpdate={updateOutOfScope} onRemove={removeOutOfScope} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="p-4 border-2 border-dashed rounded-lg text-center text-xs text-muted-foreground">
              No exclusions
            </div>
          )}
        </WizardSection>

        <WizardSection
          title="Assumptions"
          description="What we assume to be true"
          icon={<Lightbulb className="w-4 h-4 text-amber-500" />}
          variant="card"
        >
          <div className="flex justify-end mb-3">
            <Button type="button" onClick={addAssumption} variant="outline" size="sm" className="gap-1">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
          {formData.assumptionItems.length > 0 ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleAssumptionDragEnd}>
              <SortableContext items={formData.assumptionItems.map((i: any) => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {formData.assumptionItems.map((item: any, idx: number) => (
                    <SortableAssumptionCard key={item.id} item={item} index={idx} onUpdate={updateAssumption} onRemove={removeAssumption} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="p-4 border-2 border-dashed rounded-lg text-center text-xs text-muted-foreground">
              No assumptions
            </div>
          )}
        </WizardSection>
      </div>
    </WizardStepContent>
  );
}
