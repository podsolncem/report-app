import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, BarChart3, FileText, Settings } from "lucide-react";

interface ReportSection {
  type: 'header' | 'table' | 'chart' | 'footer' | 'text';
  label: string;
}

interface ReportMockupProps {
  title: string;
  sections: ReportSection[];
  format: string;
}

export default function ReportMockup({ title, sections, format }: ReportMockupProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'table': return <Table className="w-4 h-4" />;
      case 'chart': return <BarChart3 className="w-4 h-4" />;
      case 'header': return <FileText className="w-4 h-4" />;
      case 'footer': return <Settings className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-heading font-semibold text-foreground" data-testid="text-mockup-title">
            {title}
          </h3>
          <Badge variant="secondary" className="mt-2">
            {format}
          </Badge>
        </div>
      </div>
      
      <div className="space-y-3">
        {sections.map((section, index) => (
          <div 
            key={index}
            className="border border-border rounded-md p-4 flex items-center gap-3 bg-muted/30"
            data-testid={`section-${section.type}-${index}`}
          >
            <div className="text-primary">
              {getIcon(section.type)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{section.label}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
