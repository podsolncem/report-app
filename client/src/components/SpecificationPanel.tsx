import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";

interface Specification {
  category: string;
  items: { label: string; value: string }[];
}

interface SpecificationPanelProps {
  specifications: Specification[];
}

export default function SpecificationPanel({ specifications }: SpecificationPanelProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-heading font-semibold text-foreground mb-6" data-testid="text-spec-title">
        Report Specifications
      </h3>
      
      <div className="space-y-6">
        {specifications.map((spec, index) => (
          <div key={index}>
            {index > 0 && <Separator className="mb-6" />}
            <div>
              <Badge variant="outline" className="mb-4">
                {spec.category}
              </Badge>
              <div className="space-y-3">
                {spec.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground">
                      {item.label}
                    </span>
                    <span className="text-sm text-foreground font-mono bg-muted px-3 py-2 rounded-md">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
