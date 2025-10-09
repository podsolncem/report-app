import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Card } from "./ui/card";

interface WorkstationOption {
  id: string;
  name: string;
  description: string;
}

interface WorkstationSelectorProps {
  options: WorkstationOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function WorkstationSelector({ options, selected, onChange }: WorkstationSelectorProps) {
  const toggleWorkstation = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {options.map((option) => (
        <Card
          key={option.id}
          className={`p-4 cursor-pointer transition-colors hover-elevate active-elevate-2 ${
            selected.includes(option.id) ? 'border-primary bg-primary/5' : ''
          }`}
          onClick={() => toggleWorkstation(option.id)}
          data-testid={`checkbox-workstation-${option.id}`}
        >
          <div className="flex items-start gap-3">
            <Checkbox
              checked={selected.includes(option.id)}
              onCheckedChange={() => toggleWorkstation(option.id)}
              className="mt-1"
            />
            <div className="flex-1">
              <Label className="font-medium text-foreground cursor-pointer">
                {option.name}
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                {option.description}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
