export interface ValidationError {
  section: string;
  field: string;
  message: string;
  severity: "error" | "warning";
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export function validateConsultation(formData: Record<string, any>): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Report Definition Validation
  validateReportDefinition(formData, errors, warnings);
  
  // Columns Validation
  validateColumns(formData, errors, warnings);
  
  // Filters Validation
  validateFilters(formData, errors, warnings);
  
  // Groupings Validation
  validateGroupings(formData, errors, warnings);
  
  // Sorting Rules Validation
  validateSortingRules(formData, errors, warnings);
  
  // Group Totals Validation
  validateGroupTotals(formData, errors, warnings);
  
  // Number Formatting Validation
  validateNumberFormatting(formData, errors, warnings);
  
  // Header Info Validation
  validateHeaderInfo(formData, errors, warnings);
  
  // Signatures Validation
  validateSignatures(formData, errors, warnings);
  
  // Edge Case Scenarios Validation
  validateEdgeCaseScenarios(formData, errors, warnings);
  
  // Impact Zones Validation
  validateImpactZones(formData, errors, warnings);
  
  // NFR Items Validation
  validateNfrItems(formData, errors, warnings);
  
  // Test Scenarios Validation
  validateTestScenarios(formData, errors, warnings);
  
  // Acceptance Criteria Validation
  validateAcceptanceCriteria(formData, errors, warnings);

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

function validateReportDefinition(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const title = formData.reportName?.trim() || "";
  
  if (!title) {
    errors.push({
      section: "report-definition",
      field: "reportName",
      message: "Report title is required",
      severity: "error"
    });
  } else if (title.length < 3) {
    errors.push({
      section: "report-definition",
      field: "reportName",
      message: "Report title must be at least 3 characters",
      severity: "error"
    });
  } else if (title.length > 100) {
    errors.push({
      section: "report-definition",
      field: "reportName",
      message: "Report title must not exceed 100 characters",
      severity: "error"
    });
  }
  
  const description = formData.reportDescription?.trim() || "";
  if (description.length > 450 && description.length <= 500) {
    warnings.push({
      section: "report-definition",
      field: "reportDescription",
      message: "Description is approaching the 500 character limit",
      severity: "warning"
    });
  }
  
  if (!formData.reportCategory || formData.reportCategory === "") {
    warnings.push({
      section: "report-definition",
      field: "reportCategory",
      message: "Report category is not selected",
      severity: "warning"
    });
  }
  
  if (formData.language === "Other" && !formData.specifyLanguage?.trim()) {
    errors.push({
      section: "report-definition",
      field: "specifyLanguage",
      message: "Please specify the language when 'Other' is selected",
      severity: "error"
    });
  }
}

function validateColumns(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const columns = formData.columns || [];
  
  if (columns.length === 0) {
    warnings.push({
      section: "columns",
      field: "columns",
      message: "No columns defined. Add at least one column to describe report structure.",
      severity: "warning"
    });
    return;
  }
  
  const headers = new Map<string, number>();
  
  columns.forEach((col: any, index: number) => {
    const header = col.header?.trim() || "";
    
    if (!header) {
      errors.push({
        section: "columns",
        field: `column-${col.id}`,
        message: `Column ${index + 1}: Header is required`,
        severity: "error"
      });
    } else {
      const lowerHeader = header.toLowerCase();
      if (headers.has(lowerHeader)) {
        errors.push({
          section: "columns",
          field: `column-${col.id}`,
          message: `Column "${header}": Duplicate header name (same as column ${headers.get(lowerHeader)! + 1})`,
          severity: "error"
        });
      } else {
        headers.set(lowerHeader, index);
      }
    }
    
    if (!col.description?.trim()) {
      warnings.push({
        section: "columns",
        field: `column-${col.id}`,
        message: `Column "${header || index + 1}": No description provided`,
        severity: "warning"
      });
    }
    
    if (col.isMergeColumn && col.childColumns?.length > 0) {
      col.childColumns.forEach((childId: string) => {
        const childExists = columns.some((c: any) => c.id === childId);
        if (!childExists) {
          errors.push({
            section: "columns",
            field: `column-${col.id}`,
            message: `Column "${header}": References non-existent child column`,
            severity: "error"
          });
        }
      });
    }
  });
}

function validateFilters(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const filters = formData.filters || [];
  
  const names = new Map<string, number>();
  
  filters.forEach((filter: any, index: number) => {
    const name = filter.name?.trim() || "";
    
    if (!name) {
      errors.push({
        section: "filters",
        field: `filter-${filter.id}`,
        message: `Filter ${index + 1}: Name is required`,
        severity: "error"
      });
    } else {
      const lowerName = name.toLowerCase();
      if (names.has(lowerName)) {
        errors.push({
          section: "filters",
          field: `filter-${filter.id}`,
          message: `Filter "${name}": Duplicate name (same as filter ${names.get(lowerName)! + 1})`,
          severity: "error"
        });
      } else {
        names.set(lowerName, index);
      }
    }
    
    if (filter.required && !filter.defaultValue?.trim() && !filter.sample?.trim()) {
      warnings.push({
        section: "filters",
        field: `filter-${filter.id}`,
        message: `Filter "${name}": Required filter should have a sample or default value`,
        severity: "warning"
      });
    }
  });
}

function validateGroupings(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const groupings = formData.groupings || [];
  const columns = formData.columns || [];
  
  if (groupings.length === 0) {
    return;
  }
  
  const columnHeaders = columns.map((c: any) => c.header?.trim().toLowerCase() || "");
  const usedFields = new Map<string, number>();
  
  groupings.forEach((grouping: any, index: number) => {
    const field = grouping.field?.trim() || "";
    
    if (!field) {
      errors.push({
        section: "data-processing",
        field: `grouping-${grouping.id}`,
        message: `Grouping ${index + 1}: Field name is required`,
        severity: "error"
      });
      return;
    }
    
    const lowerField = field.toLowerCase();
    
    if (usedFields.has(lowerField)) {
      errors.push({
        section: "data-processing",
        field: `grouping-${grouping.id}`,
        message: `Grouping "${field}": Duplicate grouping (same as grouping ${usedFields.get(lowerField)! + 1})`,
        severity: "error"
      });
    } else {
      usedFields.set(lowerField, index);
    }
    
    if (columns.length > 0 && !columnHeaders.includes(lowerField)) {
      warnings.push({
        section: "data-processing",
        field: `grouping-${grouping.id}`,
        message: `Grouping "${field}": Field not found in defined columns. Verify the field name matches a column header.`,
        severity: "warning"
      });
    }
  });
}

function validateSortingRules(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const sortingRules = formData.sortingRules || [];
  const columns = formData.columns || [];
  
  if (sortingRules.length === 0) {
    return;
  }
  
  const columnHeaders = columns.map((c: any) => c.header?.trim().toLowerCase() || "");
  const usedFields = new Map<string, number>();
  
  sortingRules.forEach((rule: any, index: number) => {
    const field = rule.field?.trim() || "";
    
    if (!field) {
      errors.push({
        section: "data-processing",
        field: `sorting-${rule.id}`,
        message: `Sorting rule ${index + 1}: Field name is required`,
        severity: "error"
      });
      return;
    }
    
    const lowerField = field.toLowerCase();
    
    if (usedFields.has(lowerField)) {
      errors.push({
        section: "data-processing",
        field: `sorting-${rule.id}`,
        message: `Sorting "${field}": Duplicate sorting rule (same as rule ${usedFields.get(lowerField)! + 1})`,
        severity: "error"
      });
    } else {
      usedFields.set(lowerField, index);
    }
    
    if (columns.length > 0 && !columnHeaders.includes(lowerField)) {
      warnings.push({
        section: "data-processing",
        field: `sorting-${rule.id}`,
        message: `Sorting "${field}": Field not found in defined columns. Verify the field name matches a column header.`,
        severity: "warning"
      });
    }
    
    if (!rule.direction || !["asc", "desc"].includes(rule.direction.toLowerCase())) {
      errors.push({
        section: "data-processing",
        field: `sorting-${rule.id}`,
        message: `Sorting "${field}": Invalid direction. Must be ASC or DESC.`,
        severity: "error"
      });
    }
  });
}

function validateGroupTotals(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const groupTotals = formData.groupTotals || [];
  const columns = formData.columns || [];
  const groupings = formData.groupings || [];
  
  if (groupTotals.length === 0) {
    return;
  }
  
  if (groupings.length === 0) {
    warnings.push({
      section: "data-processing",
      field: "groupTotals",
      message: "Group totals are defined but no groupings exist. Group totals require at least one grouping.",
      severity: "warning"
    });
  }
  
  const columnIds = columns.map((c: any) => c.id);
  const usedColumns = new Map<string, number>();
  
  groupTotals.forEach((gt: any, index: number) => {
    if (!gt.columnId) {
      errors.push({
        section: "data-processing",
        field: `groupTotal-${gt.id}`,
        message: `Group total ${index + 1}: Column must be selected`,
        severity: "error"
      });
      return;
    }
    
    if (!columnIds.includes(gt.columnId)) {
      errors.push({
        section: "data-processing",
        field: `groupTotal-${gt.id}`,
        message: `Group total ${index + 1}: References a deleted column`,
        severity: "error"
      });
    }
    
    if (usedColumns.has(gt.columnId)) {
      const col = columns.find((c: any) => c.id === gt.columnId);
      const colName = col?.header || gt.columnId;
      errors.push({
        section: "data-processing",
        field: `groupTotal-${gt.id}`,
        message: `Group total for "${colName}": Duplicate (already defined at position ${usedColumns.get(gt.columnId)! + 1})`,
        severity: "error"
      });
    } else {
      usedColumns.set(gt.columnId, index);
    }
    
    const validAggregations = ["sum", "avg", "min", "max", "count"];
    if (!gt.aggregationType || !validAggregations.includes(gt.aggregationType.toLowerCase())) {
      errors.push({
        section: "data-processing",
        field: `groupTotal-${gt.id}`,
        message: `Group total ${index + 1}: Invalid aggregation type`,
        severity: "error"
      });
    }
  });
}

function validateNumberFormatting(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const thousandsSep = formData.thousandsSeparator || "none";
  const decimalSep = formData.decimalSeparator || "comma";
  
  if (thousandsSep !== "none" && thousandsSep === decimalSep) {
    errors.push({
      section: "report-format",
      field: "numberFormatting",
      message: "Thousands separator and decimal separator cannot be the same",
      severity: "error"
    });
  }
  
  const decimalPlaces = formData.decimalPlaces;
  if (decimalPlaces !== undefined) {
    const num = parseInt(decimalPlaces);
    if (isNaN(num) || num < 0 || num > 10) {
      errors.push({
        section: "report-format",
        field: "decimalPlaces",
        message: "Decimal places must be between 0 and 10",
        severity: "error"
      });
    }
  }
}

function validateHeaderInfo(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const headerInfo = formData.headerInfo || [];
  
  headerInfo.forEach((info: any, index: number) => {
    if (!info.label?.trim() && !info.value?.trim()) {
      warnings.push({
        section: "page-template",
        field: `headerInfo-${info.id}`,
        message: `Header info line ${index + 1}: Both label and value are empty`,
        severity: "warning"
      });
    }
  });
}

function validateSignatures(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const signatures = formData.signatures || [];
  
  const labels = new Map<string, number>();
  
  signatures.forEach((sig: any, index: number) => {
    const label = sig.label?.trim() || "";
    
    if (!label) {
      errors.push({
        section: "signatures",
        field: `signature-${sig.id}`,
        message: `Signature ${index + 1}: Label is required`,
        severity: "error"
      });
      return;
    }
    
    const lowerLabel = label.toLowerCase();
    if (labels.has(lowerLabel)) {
      errors.push({
        section: "signatures",
        field: `signature-${sig.id}`,
        message: `Signature "${label}": Duplicate label (same as signature ${labels.get(lowerLabel)! + 1})`,
        severity: "error"
      });
    } else {
      labels.set(lowerLabel, index);
    }
  });
}

function validateEdgeCaseScenarios(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const scenarios = formData.edgeCaseScenarios || [];
  
  scenarios.forEach((scenario: any, index: number) => {
    const title = scenario.title?.trim() || "";
    const impact = scenario.impact?.trim() || "";
    const mitigation = scenario.mitigation?.trim() || "";
    
    if (!title) {
      errors.push({
        section: "dataCoverage",
        field: `scenario-${scenario.id}`,
        message: `Edge Case ${index + 1}: Title is required`,
        severity: "error"
      });
    }
    
    if (title && !impact) {
      warnings.push({
        section: "dataCoverage",
        field: `scenario-${scenario.id}`,
        message: `Edge Case "${title}": Impact description is recommended`,
        severity: "warning"
      });
    }
    
    if (title && !mitigation) {
      warnings.push({
        section: "dataCoverage",
        field: `scenario-${scenario.id}`,
        message: `Edge Case "${title}": Mitigation strategy is recommended`,
        severity: "warning"
      });
    }
  });
}

function validateImpactZones(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const zones = formData.impactZones || [];
  
  zones.forEach((zone: any, index: number) => {
    const name = zone.name?.trim() || "";
    const description = zone.description?.trim() || "";
    
    if (!name) {
      errors.push({
        section: "impact-nfrs",
        field: `impact-zone-${zone.id}`,
        message: `Impact Zone ${index + 1}: Name is required`,
        severity: "error"
      });
    }
    
    if (name && !description) {
      warnings.push({
        section: "impact-nfrs",
        field: `impact-zone-${zone.id}`,
        message: `Impact Zone "${name}": Description is recommended`,
        severity: "warning"
      });
    }
  });
}

function validateNfrItems(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const nfrs = formData.nfrItems || [];
  
  nfrs.forEach((nfr: any, index: number) => {
    const requirement = nfr.requirement?.trim() || "";
    const metric = nfr.metric?.trim() || "";
    const category = nfr.category || "";
    
    if (!requirement) {
      errors.push({
        section: "impact-nfrs",
        field: `nfr-${nfr.id}`,
        message: `NFR ${index + 1} (${category}): Requirement description is required`,
        severity: "error"
      });
    }
    
    if (requirement && !metric) {
      warnings.push({
        section: "impact-nfrs",
        field: `nfr-${nfr.id}`,
        message: `NFR "${category}": Metric/target is recommended for measurability`,
        severity: "warning"
      });
    }
  });
}

function validateTestScenarios(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const tests = formData.testScenarios || [];
  
  tests.forEach((test: any, index: number) => {
    const scenario = test.scenario?.trim() || "";
    const expectedResult = test.expectedResult?.trim() || "";
    const type = test.type || "positive";
    
    if (!scenario) {
      errors.push({
        section: "acceptance",
        field: `test-${test.id}`,
        message: `Test Scenario ${index + 1} (${type}): Scenario description is required`,
        severity: "error"
      });
    }
    
    if (scenario && !expectedResult) {
      warnings.push({
        section: "acceptance",
        field: `test-${test.id}`,
        message: `Test Scenario "${type}": Expected result is recommended`,
        severity: "warning"
      });
    }
  });
}

function validateAcceptanceCriteria(
  formData: Record<string, any>,
  errors: ValidationError[],
  warnings: ValidationError[]
) {
  const criteria = formData.acceptanceCriteria || [];
  
  criteria.forEach((criterion: any, index: number) => {
    const criterionText = criterion.criterion?.trim() || "";
    const verificationMethod = criterion.verificationMethod?.trim() || "";
    
    if (!criterionText) {
      errors.push({
        section: "acceptance",
        field: `criterion-${criterion.id}`,
        message: `Acceptance Criterion ${index + 1}: Criterion text is required`,
        severity: "error"
      });
    }
    
    if (criterionText && !verificationMethod) {
      warnings.push({
        section: "acceptance",
        field: `criterion-${criterion.id}`,
        message: `Criterion "${criterionText.substring(0, 20)}...": Verification method is recommended`,
        severity: "warning"
      });
    }
  });
}

export function getSectionDisplayName(section: string): string {
  const names: Record<string, string> = {
    "report-definition": "Report Definition",
    "columns": "Columns",
    "filters": "Filters",
    "dataCoverage": "Data Coverage & Edge Cases",
    "data-processing": "Data Processing",
    "page-template": "Page Template",
    "report-format": "Report Format",
    "signatures": "Signatures",
    "impact-nfrs": "Impact and NFRs",
    "acceptance": "Acceptance Criteria"
  };
  return names[section] || section;
}

export function groupErrorsBySection(errors: ValidationError[]): Map<string, ValidationError[]> {
  const grouped = new Map<string, ValidationError[]>();
  
  errors.forEach(error => {
    const existing = grouped.get(error.section) || [];
    existing.push(error);
    grouped.set(error.section, existing);
  });
  
  return grouped;
}
