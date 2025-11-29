import { useEffect, useState } from "react";

interface Column {
  id: string;
  name: string;
  placement: string;
  alignment: string;
  width: string;
}

interface ColumnContent {
  columnId: string;
  dataSource: string;
  format: string;
  notes: string;
}

interface ReportPreviewProps {
  reportName: string;
  columns: Column[];
  columnContents: ColumnContent[];
  hasTotals: boolean;
  logoFile?: File | null;
  orientation?: string;
}

export default function ReportPreview({
  reportName,
  columns,
  columnContents,
  hasTotals,
  logoFile,
  orientation = "portrait"
}: ReportPreviewProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (logoFile) {
      const url = URL.createObjectURL(logoFile);
      setLogoUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setLogoUrl(null);
    }
  }, [logoFile]);

  const getColumnContent = (columnId: string) => {
    return columnContents.find((cc) => cc.columnId === columnId) || {
      dataSource: "",
      format: "",
      notes: ""
    };
  };

  const getWidthClass = (width: string) => {
    switch (width) {
      case "narrow": return "w-16";
      case "medium": return "w-28";
      case "wide": return "w-48";
      default: return "flex-1 min-w-20";
    }
  };

  const getAlignmentClass = (alignment: string) => {
    switch (alignment) {
      case "center": return "text-center";
      case "right": return "text-right";
      default: return "text-left";
    }
  };

  const getSampleValue = (format: string, dataSource: string) => {
    const formatLower = (format || "").toLowerCase();
    const dataLower = (dataSource || "").toLowerCase();
    
    if (formatLower.includes("date") && formatLower.includes("time")) {
      return "DD.MM.YYYY HH24:MI:SS";
    }
    if (formatLower.includes("date") || dataLower.includes("date")) {
      return "DD.MM.YYYY";
    }
    if (formatLower.includes("currency") || formatLower.includes("amount") || dataLower.includes("amount")) {
      return "123,456.99";
    }
    if (formatLower.includes("number") || formatLower.includes("numeric")) {
      return "12345";
    }
    if (dataLower.includes("code")) {
      return "CODE";
    }
    if (dataLower.includes("name")) {
      return "Name";
    }
    if (dataLower.includes("row") || dataLower.includes("number")) {
      return "Rn";
    }
    return dataSource || "Sample";
  };

  const isLandscape = orientation?.toLowerCase() === "landscape";

  return (
    <div className="bg-white border-2 border-blue-200 rounded-lg shadow-lg overflow-hidden">
      <div className="p-4 md:p-6">
        {/* Header Section */}
        <div className="flex items-start gap-4 mb-4 pb-3 border-b border-gray-200">
          {/* Logo Placeholder */}
          <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center flex-shrink-0 bg-gray-50">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="w-full h-full object-contain rounded-lg" />
            ) : (
              <span className="text-xs text-gray-400 font-medium">Logo</span>
            )}
          </div>
          
          {/* Title and Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-indigo-700 truncate">
              {reportName || "Report Title"}
            </h3>
            <div className="text-sm text-gray-500 mt-1 space-y-0.5">
              <div>Date From 27-07-2017 To 22-04-2020</div>
              <div>Participant: HABBMUMU</div>
            </div>
          </div>
          
          {/* Right side info */}
          <div className="text-right text-sm text-gray-500 flex-shrink-0">
            <div>Report generated: DD.MM.YYYY</div>
            <div>User: UserCode</div>
          </div>
        </div>
        
        {/* Table Preview */}
        <div className="overflow-x-auto">
          {columns.length === 0 ? (
            <div className="py-12 flex items-center justify-center text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded-lg">
              Add columns to see the table preview
            </div>
          ) : (
            <table className="w-full border-collapse border border-gray-300">
              {/* Header Row */}
              <thead>
                <tr className="bg-gray-100">
                  {columns.map((col) => (
                    <th 
                      key={col.id} 
                      className={`px-3 py-2 text-sm font-semibold text-gray-700 border border-gray-300 ${getAlignmentClass(col.alignment)}`}
                    >
                      {col.name || "Column"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Sample Data Row */}
                <tr className="bg-white">
                  {columns.map((col) => {
                    const content = getColumnContent(col.id);
                    return (
                      <td 
                        key={col.id} 
                        className={`px-3 py-2 text-sm text-gray-600 border border-gray-300 ${getAlignmentClass(col.alignment)}`}
                      >
                        {getSampleValue(content.format, content.dataSource)}
                      </td>
                    );
                  })}
                </tr>
                
                {/* Totals Row (if enabled) */}
                {hasTotals && (
                  <tr className="bg-gray-50 font-semibold">
                    {columns.map((col, index) => {
                      const content = getColumnContent(col.id);
                      const formatLower = (content.format || "").toLowerCase();
                      const dataLower = (content.dataSource || "").toLowerCase();
                      const isNumeric = formatLower.includes("currency") || formatLower.includes("amount") || 
                                       formatLower.includes("number") || dataLower.includes("amount");
                      
                      return (
                        <td 
                          key={col.id} 
                          className={`px-3 py-2 text-sm border border-gray-300 ${getAlignmentClass(col.alignment)}`}
                        >
                          {index === 0 ? (
                            <span className="text-gray-700">Total:</span>
                          ) : isNumeric ? (
                            <span className="text-gray-700">123,456.99</span>
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Preview Label */}
        <div className="text-center mt-4">
          <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
            Live Preview
          </span>
        </div>
      </div>
    </div>
  );
}
