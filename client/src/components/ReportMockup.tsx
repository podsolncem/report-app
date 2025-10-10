import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Table, BarChart3, FileText, Settings } from "lucide-react";
import type { ReportElement } from "./LayoutEditor";

interface ReportMockupProps {
  title: string;
  sections: ReportElement[];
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
            className="border border-border rounded-md p-4 bg-muted/30"
            data-testid={`section-${section.type}-${index}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="text-primary">
                {getIcon(section.type)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{section.label}</p>
              </div>
            </div>
            
            {section.type === 'table' && section.tableStructure && (
              <div className="mt-3 overflow-auto">
                <table className="border-collapse w-full text-xs">
                  <tbody>
                    {Array.from({ length: section.tableStructure?.rows || 0 }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: section.tableStructure?.cols || 0 }).map((_, colIndex) => {
                          const cellAtPosition = section.tableStructure!.cells.find(cell => 
                            rowIndex >= cell.row && 
                            rowIndex < cell.row + (cell.rowspan || 1) &&
                            colIndex >= cell.col && 
                            colIndex < cell.col + (cell.colspan || 1)
                          );
                          
                          if (!cellAtPosition) return null;
                          
                          if (cellAtPosition.row !== rowIndex || cellAtPosition.col !== colIndex) {
                            return null;
                          }

                          return (
                            <td
                              key={colIndex}
                              rowSpan={cellAtPosition.rowspan || 1}
                              colSpan={cellAtPosition.colspan || 1}
                              className={`border border-border p-2 ${
                                cellAtPosition.type === 'header' ? 'font-semibold' : ''
                              }`}
                              style={{ backgroundColor: cellAtPosition.bgColor }}
                            >
                              {cellAtPosition.content || `R${rowIndex}C${colIndex}`}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
