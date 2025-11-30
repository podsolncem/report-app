import { useEffect, useState } from "react";
import { Calendar, ChevronDown, Filter as FilterIcon, Info, Layers, ArrowUpDown, Database, ShieldAlert, Target, Shield, TestTube, ClipboardCheck, Ban, AlertTriangle } from "lucide-react";

interface Column {
  id: string;
  header: string;
  sample: string;
  description: string;
  alignment: string;
  isMergeColumn?: boolean;
  childColumns?: string[];
}

interface Filter {
  id: string;
  name: string;
  sample: string;
  required?: boolean;
  defaultValue?: string;
}

interface HeaderInfo {
  id: string;
  label: string;
  value: string;
}

interface Signature {
  id: string;
  label: string;
}

interface Grouping {
  id: string;
  field: string;
  showHeader: boolean;
}

interface GroupTotal {
  id: string;
  columnId: string;
  aggregationType: string;
}

interface SortingRule {
  id: string;
  field: string;
  direction: string;
}

interface EdgeCaseScenario {
  id: string;
  title: string;
  impact: string;
  mitigation: string;
}

interface ImpactZone {
  id: string;
  zone: string;
  name: string;
  description: string;
}

interface NfrItem {
  id: string;
  category: string;
  requirement: string;
  metric: string;
}

interface TestScenario {
  id: string;
  type: string;
  scenario: string;
  expectedResult: string;
}

interface AcceptanceCriterion {
  id: string;
  criterion: string;
  verificationMethod: string;
}

interface ReportPreviewProps {
  reportName: string;
  columns: Column[];
  filters?: Filter[];
  hasTotals: boolean;
  logoFile?: File | null;
  orientation?: string;
  headerInfo?: HeaderInfo[];
  signatures?: Signature[];
  isCSVOnly?: boolean;
  showPageNumber?: boolean;
  pageNumberFormat?: string;
  pageNumberAlignment?: string;
  showTimestamp?: boolean;
  csvDelimiter?: string;
  thousandsSeparator?: string;
  decimalSeparator?: string;
  timestampFormat?: string;
  fontFamily?: string;
  fontSizeTitle?: string;
  fontSizeColumns?: string;
  fontSizeDetails?: string;
  deliveryChannels?: string[];
  marginTop?: string;
  marginLeft?: string;
  marginRight?: string;
  marginBottom?: string;
  groupings?: Grouping[];
  groupTotals?: GroupTotal[];
  sortingRules?: SortingRule[];
  dataSearchDepth?: string;
  edgeCaseScenarios?: EdgeCaseScenario[];
  impactZones?: ImpactZone[];
  nfrItems?: NfrItem[];
  testScenarios?: TestScenario[];
  acceptanceCriteria?: AcceptanceCriterion[];
  outOfScopeItems?: { id: string; item: string }[];
  assumptionItems?: { id: string; assumption: string }[];
}

export default function ReportPreview({
  reportName,
  columns,
  filters = [],
  hasTotals,
  logoFile,
  orientation = "portrait",
  headerInfo = [
    { id: "1", label: "Report generated:", value: "DD.MM.YYYY" },
    { id: "2", label: "User:", value: "UserCode" }
  ],
  signatures = [],
  isCSVOnly = false,
  showPageNumber = false,
  pageNumberFormat = "Page N of M",
  pageNumberAlignment = "center",
  showTimestamp = false,
  csvDelimiter = "comma",
  thousandsSeparator = "none",
  decimalSeparator = "comma",
  timestampFormat = "DD.MM.YYYY HH24:MI",
  fontFamily = "Arial",
  fontSizeTitle = "14",
  fontSizeColumns = "10",
  fontSizeDetails = "8",
  deliveryChannels = [],
  marginTop = "10",
  marginLeft = "20",
  marginRight = "10",
  marginBottom = "10",
  groupings = [],
  groupTotals = [],
  sortingRules = [],
  dataSearchDepth = "activeSchema",
  edgeCaseScenarios = [],
  impactZones = [],
  nfrItems = [],
  testScenarios = [],
  acceptanceCriteria = [],
  outOfScopeItems = [],
  assumptionItems = []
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

  const getAlignmentClass = (alignment: string) => {
    switch (alignment) {
      case "center": return "text-center";
      case "right": return "text-right";
      default: return "text-left";
    }
  };

  const isLandscape = orientation?.toLowerCase() === "landscape";

  // Format timestamp based on selected format
  const formatTimestamp = (date: Date, format: string) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    switch (format) {
      case "DD.MM.YYYY HH24:MI":
        return `${day}.${month}.${year} ${hours}:${minutes}`;
      case "DD-MM-YYYY HH24:MI":
        return `${day}-${month}-${year} ${hours}:${minutes}`;
      case "YYYY-MM-DD HH24:MI":
        return `${year}-${month}-${day} ${hours}:${minutes}`;
      case "DD.MM.YYYY HH24:MI:SS":
        return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
      default:
        return `${day}.${month}.${year} ${hours}:${minutes}`;
    }
  };

  // Check for CSV delimiter conflicts
  const getDelimiterChar = (delimiter: string) => {
    switch (delimiter) {
      case "comma": return ",";
      case "semicolon": return ";";
      case "tab": return "Tab";
      default: return delimiter;
    }
  };

  const getSeparatorChar = (separator: string) => {
    switch (separator) {
      case "comma": return ",";
      case "dot": return ".";
      case "space": return " ";
      case "none": return null;
      default: return separator;
    }
  };

  const csvDelimiterChar = getDelimiterChar(csvDelimiter);
  const thousandsChar = getSeparatorChar(thousandsSeparator);
  const decimalChar = getSeparatorChar(decimalSeparator);

  const hasThousandsConflict = isCSVOnly && thousandsChar && csvDelimiterChar === thousandsChar;
  const hasDecimalConflict = isCSVOnly && decimalChar && csvDelimiterChar === decimalChar;
  const hasConflict = hasThousandsConflict || hasDecimalConflict;

  // Check if API is selected in delivery channels
  const isAPIOnly = deliveryChannels.some(ch => ch.toLowerCase() === 'api');

  return (
    <div className="space-y-4">
      {/* Report Request Form Mockup */}
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Report request form (mockup)</h4>
        {isAPIOnly ? (
          <div className="bg-secondary/20 border border-secondary/40 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">API Delivery Selected</p>
                <p className="text-xs text-muted-foreground mt-1">
                  When using API delivery, the report invocation form is not generated. 
                  Reports will be requested programmatically via API calls.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-2 border-primary/30 rounded-lg bg-white dark:bg-zinc-900 shadow-lg overflow-hidden">
          {/* Form Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-muted border-b border-border">
            <span className="text-sm font-medium text-foreground">Query central report</span>
            <button className="text-muted-foreground hover:text-foreground text-lg leading-none">&times;</button>
          </div>
          
          {/* Form Body */}
          <div className="p-4 space-y-3 bg-white dark:bg-zinc-900">
            {/* Report Name Row */}
            <div className="grid grid-cols-[120px_1fr] gap-3 items-center">
              <label className="text-xs text-muted-foreground text-right">Report name</label>
              <div className="h-8 px-3 py-1.5 border border-border rounded bg-muted text-xs text-foreground flex items-center justify-between">
                <span className="truncate">{reportName || "Report Name"}</span>
                <ChevronDown className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              </div>
            </div>
            
            {/* Dynamic Filter Rows */}
            {filters.length > 0 ? (
              filters.map((filter) => (
                <div key={filter.id} className="grid grid-cols-[120px_1fr] gap-3 items-center">
                  <label className="text-xs text-muted-foreground text-right truncate">
                    {filter.name || "Parameter"}
                    {filter.required && <span className="text-red-500 ml-0.5">*</span>}
                  </label>
                  <div className="relative">
                    {/* Determine input type based on sample value */}
                    {filter.sample?.toLowerCase().includes("date") || 
                     filter.sample?.match(/\d{2}[.\-\/]\d{2}[.\-\/]\d{4}/) ? (
                      <div className="h-8 px-3 py-1.5 border border-border rounded bg-white dark:bg-zinc-800 text-xs text-muted-foreground flex items-center justify-between">
                        <span>{filter.defaultValue || filter.sample || "DD.MM.YYYY"}</span>
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                      </div>
                    ) : filter.sample?.toLowerCase().includes("select") ||
                       filter.sample?.toLowerCase().includes("all") ||
                       filter.sample?.toLowerCase().includes("dropdown") ? (
                      <div className="h-8 px-3 py-1.5 border border-border rounded bg-white dark:bg-zinc-800 text-xs text-muted-foreground flex items-center justify-between">
                        <span>{filter.defaultValue || filter.sample || "Select..."}</span>
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </div>
                    ) : (
                      <div className="h-8 px-3 py-1.5 border border-border rounded bg-white dark:bg-zinc-800 text-xs text-muted-foreground flex items-center justify-between">
                        <span>{filter.defaultValue || filter.sample || "Enter value..."}</span>
                        {!filter.sample && <ChevronDown className="w-3 h-3 text-muted-foreground" />}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-4 text-center text-muted-foreground text-xs border border-dashed border-border rounded">
                <FilterIcon className="w-4 h-4 mx-auto mb-1 opacity-50" />
                Add filters in "Report Filters" section
              </div>
            )}
          </div>
          
          {/* Form Footer */}
          <div className="flex items-center justify-end px-4 py-2.5 bg-muted border-t border-border">
            <button 
              disabled
              className="px-3 py-1.5 bg-primary/60 text-primary-foreground text-xs font-medium rounded cursor-not-allowed opacity-60"
            >
              Send report request
            </button>
          </div>
        </div>
        )}
      </div>

      {/* Report Template Form Mockup */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Report template form (mockup)</h4>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {orientation?.toLowerCase() === 'landscape' ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="2" width="14" height="20" rx="2" />
              </svg>
            )}
            <span>{orientation || 'Portrait'}</span>
          </div>
        </div>
        <div className={`bg-white dark:bg-zinc-900 border-2 border-primary/30 rounded-lg shadow-lg ${orientation?.toLowerCase() === 'landscape' ? 'aspect-[1.414/1]' : ''}`} style={{ fontFamily }}>
      <div style={{ 
        paddingTop: `${parseInt(marginTop) * 1.5}px`,
        paddingLeft: `${parseInt(marginLeft) * 1.5}px`,
        paddingRight: `${parseInt(marginRight) * 1.5}px`,
        paddingBottom: `${parseInt(marginBottom) * 1.5}px`
      }}>
        {/* Header Section - replaced with CSV banner when CSV only */}
        {isCSVOnly ? (
          <div className="mb-4 space-y-2">
            <div className="p-4 bg-amber-500/20 border border-amber-500/40 rounded-lg text-center">
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                CSV Mode - Only columns are exported
              </span>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-1">
                No header, logo, filters, or formatting will be included
              </p>
            </div>
            
            {/* Conflict Warning */}
            {hasConflict && (
              <div className="p-3 bg-red-500/20 border border-red-500/40 rounded-lg">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">Delimiter Conflict!</span>
                </div>
                <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-1 ml-6">
                  {hasThousandsConflict && hasDecimalConflict ? (
                    <>CSV delimiter ({csvDelimiterChar}) conflicts with thousands separator and decimal separator</>
                  ) : hasThousandsConflict ? (
                    <>CSV delimiter ({csvDelimiterChar}) conflicts with thousands separator ({thousandsChar})</>
                  ) : (
                    <>CSV delimiter ({csvDelimiterChar}) conflicts with decimal separator ({decimalChar})</>
                  )}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-4 mb-4 pb-3 border-b border-border">
            {/* Logo Placeholder */}
            <div className="w-16 h-16 border-2 border-dashed border-border rounded-lg flex items-center justify-center flex-shrink-0 bg-muted">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain rounded-lg" />
              ) : (
                <span className="text-xs text-muted-foreground font-medium">Logo</span>
              )}
            </div>
            
            {/* Title and Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground truncate" style={{ fontSize: `${fontSizeTitle}pt` }}>
                {reportName || "Report Title"}
              </h3>
              <div className="text-muted-foreground mt-1 space-y-0.5" style={{ fontSize: `${fontSizeDetails}pt` }}>
                {filters.length > 0 ? (
                  filters.map((filter) => (
                    <div key={filter.id}>
                      {filter.name ? `${filter.name}: ` : ""}{filter.sample || "Sample value"}
                    </div>
                  ))
                ) : (
                  <>
                    <div className="text-muted-foreground/70 italic">No filters defined</div>
                  </>
                )}
              </div>
            </div>
            
            {/* Right side info */}
            <div className="text-right text-muted-foreground flex-shrink-0" style={{ fontSize: `${fontSizeDetails}pt` }}>
              {headerInfo.map((info) => (
                <div key={info.id}>{info.label} {info.value}</div>
              ))}
            </div>
          </div>
        )}
        
        {/* Data Processing Indicators (Grouping, Group Totals, Merged Columns, Sorting, Data Coverage) */}
        {(() => {
          const mergeColumns = columns.filter(col => col.isMergeColumn && col.childColumns && col.childColumns.length > 0);
          const hasIndicators = groupings.length > 0 || groupTotals.length > 0 || sortingRules.length > 0 || mergeColumns.length > 0 || dataSearchDepth !== "activeSchema" || edgeCaseScenarios.length > 0;
          
          if (!hasIndicators || isCSVOnly) return null;
          
          const depthLabel = dataSearchDepth === 'oneDay' ? 'One Day' : 
                            dataSearchDepth === 'allAvailable' ? 'All Data' : 'Active Schema';
          
          return (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {mergeColumns.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-indigo-500/10 border border-indigo-500/30 rounded text-xs">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">⊕</span>
                <span className="text-indigo-700 dark:text-indigo-300 font-medium">Merged:</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {mergeColumns.map(col => {
                    const childNames = col.childColumns?.map(childId => {
                      const child = columns.find(c => c.id === childId);
                      return child?.header || childId;
                    }).join(', ');
                    return `${col.header} → [${childNames}]`;
                  }).join('; ')}
                </span>
              </div>
            )}
            {groupings.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded text-xs">
                <Layers className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                <span className="text-cyan-700 dark:text-cyan-300 font-medium">Grouped by:</span>
                <span className="text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                  {groupings.filter(g => g.field).map((g, i, arr) => (
                    <span key={g.id} className="flex items-center">
                      <span className={g.showHeader ? '' : 'opacity-50'}>{g.field}</span>
                      {g.showHeader && <span className="ml-0.5 text-[9px] text-cyan-500" title="Group header visible">▶</span>}
                      {i < arr.length - 1 && <span className="mx-1">→</span>}
                    </span>
                  )) || 'not set'}
                </span>
              </div>
            )}
            {groupTotals.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-500/10 border border-orange-500/30 rounded text-xs">
                <Info className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                <span className="text-orange-700 dark:text-orange-300 font-medium">Group Totals:</span>
                <span className="text-orange-600 dark:text-orange-400">
                  {groupTotals.filter(gt => gt.columnId).map(gt => {
                    const col = columns.find(c => c.id === gt.columnId);
                    return `${col?.header || gt.columnId} (${gt.aggregationType})`;
                  }).join(', ') || 'not set'}
                </span>
              </div>
            )}
            {sortingRules.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-violet-500/10 border border-violet-500/30 rounded text-xs">
                <ArrowUpDown className="w-3 h-3 text-violet-600 dark:text-violet-400" />
                <span className="text-violet-700 dark:text-violet-300 font-medium">Sorted by:</span>
                <span className="text-violet-600 dark:text-violet-400">
                  {sortingRules.filter(s => s.field).map(s => `${s.field} ${s.direction.toUpperCase()}`).join(', ') || 'not set'}
                </span>
              </div>
            )}
            {dataSearchDepth !== "activeSchema" && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-teal-500/10 border border-teal-500/30 rounded text-xs">
                <Database className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                <span className="text-teal-700 dark:text-teal-300 font-medium">Data Depth:</span>
                <span className="text-teal-600 dark:text-teal-400">{depthLabel}</span>
              </div>
            )}
            {edgeCaseScenarios.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-500/10 border border-amber-500/30 rounded text-xs">
                <ShieldAlert className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span className="text-amber-700 dark:text-amber-300 font-medium">Edge Cases:</span>
                <span className="text-amber-600 dark:text-amber-400">{edgeCaseScenarios.length} defined</span>
              </div>
            )}
            {impactZones.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-xs">
                <Target className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span className="text-purple-700 dark:text-purple-300 font-medium">Impact Zones:</span>
                <span className="text-purple-600 dark:text-purple-400">{impactZones.length} defined</span>
              </div>
            )}
            {nfrItems.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/10 border border-blue-500/30 rounded text-xs">
                <Shield className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                <span className="text-blue-700 dark:text-blue-300 font-medium">NFRs:</span>
                <span className="text-blue-600 dark:text-blue-400">{nfrItems.length} defined</span>
              </div>
            )}
            {testScenarios.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded text-xs">
                <TestTube className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                <span className="text-cyan-700 dark:text-cyan-300 font-medium">Test Scenarios:</span>
                <span className="text-cyan-600 dark:text-cyan-400">{testScenarios.length} defined</span>
              </div>
            )}
            {acceptanceCriteria.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs">
                <ClipboardCheck className="w-3 h-3 text-green-600 dark:text-green-400" />
                <span className="text-green-700 dark:text-green-300 font-medium">Acceptance:</span>
                <span className="text-green-600 dark:text-green-400">{acceptanceCriteria.length} criteria</span>
              </div>
            )}
            {outOfScopeItems.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-500/10 border border-gray-500/30 rounded text-xs">
                <Ban className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                <span className="text-gray-700 dark:text-gray-300 font-medium">Out of Scope:</span>
                <span className="text-gray-600 dark:text-gray-400">{outOfScopeItems.length} items</span>
              </div>
            )}
            {assumptionItems.length > 0 && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-500/10 border border-orange-500/30 rounded text-xs">
                <AlertTriangle className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                <span className="text-orange-700 dark:text-orange-300 font-medium">Assumptions:</span>
                <span className="text-orange-600 dark:text-orange-400">{assumptionItems.length} items</span>
              </div>
            )}
          </div>
          )
        })()}
        
        {/* Table Preview */}
        <div className="overflow-x-auto">
          {columns.length === 0 ? (
            <div className="py-12 flex items-center justify-center text-muted-foreground text-sm italic border-2 border-dashed border-border rounded-lg">
              Add columns to see the table preview
            </div>
          ) : (
            <table className="w-full border-collapse border border-border">
              {/* Header Row */}
              <thead>
                <tr className="bg-muted">
                  {columns.map((col) => (
                    <th 
                      key={col.id} 
                      className={`px-3 py-2 font-semibold text-foreground border border-border ${getAlignmentClass(col.alignment)}`}
                      style={{ fontSize: `${fontSizeColumns}pt` }}
                    >
                      {col.header || "Column"}
                      {col.isMergeColumn && col.childColumns && col.childColumns.length > 0 && (
                        <span className="ml-1 text-[9px] text-indigo-500 font-normal" title="Groups child columns">⊕</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Group Header Row (if groupings with showHeader) */}
                {groupings.length > 0 && groupings.some(g => g.showHeader && g.field) && (
                  <tr className="bg-cyan-50 dark:bg-cyan-900/20">
                    <td 
                      colSpan={columns.length} 
                      className="px-3 py-1.5 border border-border text-left"
                      style={{ fontSize: `${fontSizeDetails}pt` }}
                    >
                      <span className="text-cyan-700 dark:text-cyan-300 font-medium flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        {groupings.filter(g => g.showHeader && g.field).map(g => `${g.field}: Sample Value`).join(' / ')}
                      </span>
                    </td>
                  </tr>
                )}
                {/* Sample Data Rows - show merged cells if any column has isMergeColumn */}
                {(() => {
                  const hasMergeColumns = columns.some(col => col.isMergeColumn && col.childColumns && col.childColumns.length > 0);
                  const rowCount = hasMergeColumns ? 3 : 1;
                  
                  return Array.from({ length: rowCount }, (_, rowIndex) => (
                    <tr key={rowIndex} className="bg-white dark:bg-zinc-900">
                      {columns.map((col) => {
                        const isChildOfMerge = columns.some(
                          parentCol => parentCol.isMergeColumn && 
                          parentCol.childColumns?.includes(col.id)
                        );
                        
                        if (col.isMergeColumn && col.childColumns && col.childColumns.length > 0) {
                          if (rowIndex === 0) {
                            return (
                              <td 
                                key={col.id} 
                                rowSpan={rowCount}
                                className={`px-3 py-2 text-muted-foreground border border-border bg-indigo-50/50 dark:bg-indigo-900/20 ${getAlignmentClass(col.alignment)}`}
                                style={{ fontSize: `${fontSizeDetails}pt`, verticalAlign: 'middle' }}
                              >
                                <span className="font-medium text-indigo-700 dark:text-indigo-300">
                                  {col.sample || "Group Value"}
                                </span>
                              </td>
                            );
                          }
                          return null;
                        }
                        
                        return (
                          <td 
                            key={col.id} 
                            className={`px-3 py-2 text-muted-foreground border border-border ${isChildOfMerge ? 'bg-indigo-50/30 dark:bg-indigo-900/10' : ''} ${getAlignmentClass(col.alignment)}`}
                            style={{ fontSize: `${fontSizeDetails}pt` }}
                          >
                            {col.sample || "Sample"}{hasMergeColumns && rowIndex > 0 ? ` ${rowIndex + 1}` : ''}
                          </td>
                        );
                      })}
                    </tr>
                  ));
                })()}
                
                {/* Totals Row (if enabled) */}
                {hasTotals && (
                  <tr className={`bg-muted font-semibold ${isCSVOnly ? 'opacity-30' : ''}`}>
                    {columns.map((col, index) => {
                      const sampleLower = (col.sample || "").toLowerCase();
                      const isNumeric = /[\d,.]/.test(col.sample) || 
                                       sampleLower.includes("amount") || 
                                       sampleLower.includes("total");
                      
                      return (
                        <td 
                          key={col.id} 
                          className={`px-3 py-2 border border-border ${getAlignmentClass(col.alignment)}`}
                          style={{ fontSize: `${fontSizeColumns}pt` }}
                        >
                          {index === 0 ? (
                            <span className="text-foreground">Total:</span>
                          ) : isNumeric ? (
                            <span className="text-foreground">123,456.99</span>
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
        
        {/* Signatures Section */}
        {signatures.length > 0 && (
          <div className={`mt-6 pt-4 border-t border-border ${isCSVOnly ? 'opacity-30 pointer-events-none' : ''}`}>
            <div className="grid grid-cols-4 gap-4">
              {[...signatures].reverse().map((sig) => (
                <div key={sig.id} className="text-center">
                  <div className="border-b border-muted-foreground mb-1 h-8"></div>
                  <div className="text-xs text-muted-foreground font-medium">
                    {sig.label || "Signature"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Footer Section */}
        {(showPageNumber || showTimestamp) && !isCSVOnly && (
          <div className="mt-6 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
            {/* Left side - timestamp if left aligned or page number left */}
            <div className={pageNumberAlignment === "left" && showPageNumber ? "" : "flex-1"}>
              {showPageNumber && pageNumberAlignment === "left" && (
                <span className="font-medium">
                  {pageNumberFormat === "Page N of M" ? "Page 1 of 5" : "Page 1"}
                </span>
              )}
            </div>
            
            {/* Center - page number if center aligned */}
            <div className="flex-1 text-center">
              {showPageNumber && pageNumberAlignment === "center" && (
                <span className="font-medium">
                  {pageNumberFormat === "Page N of M" ? "Page 1 of 5" : "Page 1"}
                </span>
              )}
            </div>
            
            {/* Right side - timestamp and/or page number */}
            <div className="flex-1 text-right space-x-3">
              {showPageNumber && pageNumberAlignment === "right" && (
                <span className="font-medium">
                  {pageNumberFormat === "Page N of M" ? "Page 1 of 5" : "Page 1"}
                </span>
              )}
              {showTimestamp && (
                <span className="text-muted-foreground/70 italic">
                  Generated: {formatTimestamp(new Date(), timestampFormat)}
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* Preview Label */}
        <div className="text-center mt-4">
          <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
            Live Preview
          </span>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
