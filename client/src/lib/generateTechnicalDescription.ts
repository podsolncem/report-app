interface ReportFormData {
  reportName?: string;
  reportDescription?: string;
  language?: string;
  specifyLanguage?: string;
  layout?: string;
  orientation?: string;
  pageFormat?: string;
  reportFormats?: string[];
  deliveryChannels?: string[];
  columns?: Array<{ id: string; header: string; sample: string; description?: string; alignment: string }>;
  filters?: Array<{ id: string; name: string; sample: string; required: boolean; defaultValue: string }>;
  hasTotals?: boolean;
  totalsPlacement?: string;
  headerInfo?: Array<{ id: string; label: string; value: string }>;
  signatures?: Array<{ id: string; label: string }>;
  signaturesOnEachPage?: boolean;
  repeatHeaderRow?: boolean;
  showPageNumber?: boolean;
  pageNumberFormat?: string;
  pageNumberAlignment?: string;
  showTimestamp?: boolean;
  timestampFormat?: string;
  groupings?: Array<{ id: string; field: string; showHeader: boolean }>;
  groupTotals?: Array<{ id: string; columnId: string; aggregationType: string }>;
  sortingRules?: Array<{ id: string; field: string; direction: string }>;
  dataSearchDepth?: string;
  edgeCaseScenarios?: Array<{ id: string; title: string; impact: string; mitigation: string }>;
  csvDelimiter?: string;
  thousandsSeparator?: string;
  decimalSeparator?: string;
  decimalPlaces?: string;
  dateFormat?: string;
  timeFormat?: string;
  fontFamily?: string;
  fontSizeTitle?: string;
  fontSizeColumns?: string;
  fontSizeDetails?: string;
  marginTop?: string;
  marginLeft?: string;
  marginRight?: string;
  marginBottom?: string;
  logoFile?: File | null;
  supportiveDocuments?: File[];
  firstPageNotes?: string;
  lastPageNotes?: string;
  layoutDescription?: string;
  layoutFile?: File | null;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  jsonReportType?: string;
  jsonRequestParams?: Array<{ id: string; name: string; type: string; sample?: string; description?: string; required?: boolean }>;
  jsonSchema?: Array<{ id: string; name: string; type: string; sample?: string; description?: string; children?: any[] }>;
  [key: string]: any;
}

function escapeHtml(text: string | undefined | null): string {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatSeparator(value: string | undefined): string {
  if (!value) return 'Not set';
  const map: Record<string, string> = {
    'space': 'Space',
    'comma': 'Comma (,)',
    'period': 'Period (.)',
    'none': 'None',
    'tab': 'Tab',
    'semicolon': 'Semicolon (;)'
  };
  return map[value] || value;
}

function serializeFormData(formData: ReportFormData): Record<string, any> {
  const serialized: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(formData)) {
    // Skip File objects - they can't be serialized to JSON
    if (value instanceof File || value instanceof Blob) {
      // Store file metadata instead
      serialized[`${key}Metadata`] = {
        name: (value as File).name,
        size: value.size,
        type: value.type
      };
      continue;
    }
    
    // Handle arrays that might contain Files
    if (Array.isArray(value)) {
      const hasFiles = value.some(item => item instanceof File || item instanceof Blob);
      if (hasFiles) {
        serialized[`${key}Metadata`] = value.map(item => {
          if (item instanceof File || item instanceof Blob) {
            return {
              name: (item as File).name,
              size: item.size,
              type: item.type
            };
          }
          return item;
        });
        continue;
      }
    }
    
    // Copy regular values
    serialized[key] = value;
  }
  
  // Add export metadata
  serialized._exportMetadata = {
    exportedAt: new Date().toISOString(),
    version: '1.0'
  };
  
  return serialized;
}

export async function generateTechnicalDescriptionHTML(
  formData: ReportFormData,
  bundleName?: string
): Promise<string> {
  const now = new Date();
  const generatedDate = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  let logoDataUrl = '';
  let logoFileName = '';
  let logoFileSize = 0;
  if (formData.logoFile && formData.logoFile instanceof Blob) {
    try {
      logoDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => resolve('');
        reader.readAsDataURL(formData.logoFile!);
      });
      logoFileName = (formData.logoFile as File).name || 'logo';
      logoFileSize = formData.logoFile.size || 0;
    } catch (e) {
      console.error('Error reading logo file:', e);
    }
  }

  const reportFormats = formData.reportFormats || [];
  const columns = formData.columns || [];
  const filters = formData.filters || [];
  const headerInfo = formData.headerInfo || [];
  const signatures = formData.signatures || [];
  const deliveryChannels = formData.deliveryChannels || [];
  const supportiveDocuments = formData.supportiveDocuments || [];

  // Convert supportive documents to base64 for embedding
  const embeddedDocuments: Array<{ name: string; size: number; dataUrl: string; type: string }> = [];
  const docsArray = Array.isArray(supportiveDocuments) ? supportiveDocuments : Array.from(supportiveDocuments || []);
  for (const doc of docsArray) {
    if (doc && doc instanceof Blob) {
      try {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => resolve('');
          reader.readAsDataURL(doc);
        });
        if (dataUrl) {
          embeddedDocuments.push({
            name: (doc as File).name || 'document',
            size: doc.size || 0,
            dataUrl,
            type: doc.type || 'application/octet-stream'
          });
        }
      } catch (e) {
        console.error('Error reading document:', e);
      }
    }
  }
  
  const isCSVOnly = reportFormats.length === 1 && reportFormats[0] === 'CSV';
  const isJSONOnly = reportFormats.length === 1 && reportFormats[0] === 'JSON';
  const jsonRequestParams = formData.jsonRequestParams || [];
  const jsonSchema = formData.jsonSchema || [];
  const jsonReportType = formData.jsonReportType || 'F_RP_YOUR_REPORT_NAME_JSON';
  const language = formData.language === 'Other' ? (formData.specifyLanguage || 'Other') : 'English';
  
  // Helper functions for JSON preview generation
  const generateJsonRequestPreview = () => {
    const lines: string[] = ['{'];
    lines.push(`  "reportType": "${jsonReportType}",`);
    lines.push(`  "reportParams": {`);
    
    const namedParams = jsonRequestParams.filter(p => p.name);
    namedParams.forEach((param, idx) => {
      const isLast = idx === namedParams.length - 1;
      const comma = isLast ? '' : ',';
      
      if (param.description || param.required) {
        const reqMarker = param.required ? ' [REQUIRED]' : '';
        lines.push(`    // ${param.description || ''}${reqMarker}`);
      }
      
      let value: any;
      if (param.sample) {
        if (param.type === 'number') value = parseFloat(param.sample) || 0;
        else if (param.type === 'boolean') value = param.sample.toLowerCase() === 'true';
        else value = `"${param.sample}"`;
      } else {
        if (param.type === 'number') value = 123;
        else if (param.type === 'boolean') value = true;
        else if (param.type === 'date') value = '"2025-01-15"';
        else value = `"sample_${param.name}"`;
      }
      
      lines.push(`    "${param.name}": ${value}${comma}`);
    });
    
    lines.push(`  }`);
    lines.push('}');
    return lines.join('\n');
  };
  
  const generateJsonResponsePreview = () => {
    const generateSampleValue = (field: any): any => {
      if (field.sample && field.sample.trim()) {
        const sample = field.sample.trim();
        switch (field.type) {
          case "number":
            const num = parseFloat(sample);
            return isNaN(num) ? 0 : num;
          case "boolean":
            return sample.toLowerCase() === "true";
          default:
            return sample;
        }
      }
      switch (field.type) {
        case "string": return field.name ? `sample_${field.name}` : "sample";
        case "number": return 123;
        case "boolean": return true;
        case "date": return "2025-01-15";
        case "object":
          if (!field.children || field.children.length === 0) return {};
          const obj: Record<string, any> = {};
          field.children.forEach((child: any) => {
            if (child.name) obj[child.name] = generateSampleValue(child);
          });
          return obj;
        case "array":
          if (!field.children || field.children.length === 0) return [];
          const arrItem: Record<string, any> = {};
          field.children.forEach((child: any) => {
            if (child.name) arrItem[child.name] = generateSampleValue(child);
          });
          return Object.keys(arrItem).length > 0 ? [arrItem] : [];
        default: return null;
      }
    };

    const generatePreviewWithComments = (fields: any[], indent: number = 0): string => {
      const spaces = "  ".repeat(indent);
      const lines: string[] = [];
      
      fields.forEach((field, idx) => {
        if (!field.name) return;
        const isLast = idx === fields.length - 1;
        const comma = isLast ? "" : ",";
        
        if (field.description && field.description.trim()) {
          lines.push(`${spaces}  // ${field.description}`);
        }
        
        if (field.type === "object") {
          if (!field.children || field.children.length === 0) {
            lines.push(`${spaces}  "${field.name}": {}${comma}`);
          } else {
            lines.push(`${spaces}  "${field.name}": {`);
            lines.push(generatePreviewWithComments(field.children, indent + 2));
            lines.push(`${spaces}  }${comma}`);
          }
        } else if (field.type === "array") {
          if (!field.children || field.children.length === 0) {
            lines.push(`${spaces}  "${field.name}": []${comma}`);
          } else {
            lines.push(`${spaces}  "${field.name}": [`);
            lines.push(`${spaces}    {`);
            lines.push(generatePreviewWithComments(field.children, indent + 3));
            lines.push(`${spaces}    }`);
            lines.push(`${spaces}  ]${comma}`);
          }
        } else {
          const value = generateSampleValue(field);
          const formattedValue = typeof value === "string" ? `"${value}"` : value;
          lines.push(`${spaces}  "${field.name}": ${formattedValue}${comma}`);
        }
      });
      
      return lines.join("\n");
    };

    if (jsonSchema.length === 0) return "{}";
    const content = generatePreviewWithComments(jsonSchema);
    return `{\n${content}\n}`;
  };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Technical Description - ${escapeHtml(formData.reportName || 'New Report')}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #fff;
    }
    h1 {
      color: #1a1a2e;
      border-bottom: 3px solid #5CD892;
      padding-bottom: 12px;
      margin-bottom: 8px;
    }
    h2 {
      color: #456DFB;
      margin-top: 32px;
      margin-bottom: 16px;
      font-size: 1.3em;
      border-left: 4px solid #5CD892;
      padding-left: 12px;
    }
    h3 {
      color: #333;
      margin-top: 20px;
      margin-bottom: 12px;
      font-size: 1.1em;
    }
    .meta {
      color: #666;
      font-size: 0.9em;
      margin-bottom: 24px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 0.95em;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 10px 12px;
      text-align: left;
    }
    th {
      background: #f5f7fa;
      font-weight: 600;
      color: #333;
    }
    tr:nth-child(even) {
      background: #fafbfc;
    }
    .badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 0.85em;
      font-weight: 500;
      margin-right: 6px;
      margin-bottom: 4px;
    }
    .badge-primary {
      background: #e8f4fd;
      color: #456DFB;
    }
    .badge-success {
      background: #e6f9f0;
      color: #0d7a4d;
    }
    .badge-warning {
      background: #fff8e6;
      color: #b86e00;
    }
    .badge-danger {
      background: #fee2e2;
      color: #dc2626;
    }
    .badge-purple {
      background: #f3e8ff;
      color: #7c3aed;
    }
    .badge-info {
      background: #e0f2fe;
      color: #0284c7;
    }
    .preview-box {
      border: 2px solid #5CD892;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      background: #fafffe;
    }
    .preview-header {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid #eee;
    }
    .preview-logo {
      width: 60px;
      height: 60px;
      border: 2px dashed #ccc;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75em;
      color: #999;
      flex-shrink: 0;
      overflow: hidden;
    }
    .preview-logo img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
    .preview-title {
      font-size: 1.2em;
      font-weight: bold;
      color: #333;
    }
    .preview-info {
      font-size: 0.85em;
      color: #666;
    }
    .preview-table {
      width: 100%;
      border: 1px solid #ddd;
      margin-top: 16px;
    }
    .preview-table th {
      background: #f0f0f0;
    }
    .empty-state {
      text-align: center;
      padding: 24px;
      color: #999;
      font-style: italic;
      border: 2px dashed #ddd;
      border-radius: 8px;
    }
    .section-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .info-item {
      padding: 8px 12px;
      background: #f9fafb;
      border-radius: 6px;
    }
    .info-label {
      font-size: 0.85em;
      color: #666;
      margin-bottom: 2px;
    }
    .info-value {
      font-weight: 500;
      color: #333;
    }
    .required {
      color: #dc2626;
    }
    .csv-note {
      background: #fff8e6;
      border: 1px solid #fbbf24;
      padding: 12px;
      border-radius: 6px;
      margin: 12px 0;
      color: #92400e;
    }
    .json-note {
      background: #fff7ed;
      border: 1px solid #fb923c;
      padding: 12px;
      border-radius: 6px;
      margin: 12px 0;
      color: #9a3412;
    }
    .json-preview-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin: 16px 0;
    }
    .json-preview-box {
      border-radius: 8px;
      overflow: hidden;
    }
    .json-preview-header {
      padding: 10px 16px;
      font-weight: 600;
      font-size: 0.9em;
    }
    .json-preview-header.request {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }
    .json-preview-header.response {
      background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
      color: white;
    }
    .json-code {
      background: #1e293b;
      color: #e2e8f0;
      padding: 16px;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 0.8em;
      line-height: 1.5;
      overflow-x: auto;
      white-space: pre;
      max-height: 400px;
    }
    .json-code .comment { color: #64748b; font-style: italic; }
    .json-code .required { color: #f87171; font-weight: 600; }
    .json-code .key { color: #38bdf8; }
    .json-code .string { color: #4ade80; }
    .json-code .number { color: #fbbf24; }
    .json-code .boolean { color: #c084fc; }
    ul {
      margin: 8px 0;
      padding-left: 24px;
    }
    li {
      margin: 4px 0;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      font-size: 0.85em;
      color: #888;
      text-align: center;
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(formData.reportName || 'New Report')}</h1>
  <div class="meta">
    ${bundleName ? `<strong>Bundle:</strong> ${escapeHtml(bundleName)} | ` : ''}
    <strong>Generated:</strong> ${generatedDate}
  </div>

  ${formData.reportDescription ? `
  <p><strong>Description:</strong> ${escapeHtml(formData.reportDescription)}</p>
  ` : ''}

  <h2>1. Report Configuration</h2>
  
  <div class="section-grid">
    ${!isJSONOnly ? `
    <div class="info-item">
      <div class="info-label">Language</div>
      <div class="info-value">${escapeHtml(language)}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Orientation</div>
      <div class="info-value">${escapeHtml(formData.orientation || formData.layout)}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Page Format</div>
      <div class="info-value">${escapeHtml(formData.pageFormat)}</div>
    </div>
    ` : ''}
    <div class="info-item">
      <div class="info-label">Output Formats</div>
      <div class="info-value">
        ${reportFormats.map(f => `<span class="badge badge-primary">${escapeHtml(f)}</span>`).join(' ') || '<em>None selected</em>'}
      </div>
    </div>
  </div>

  ${isCSVOnly ? `
  <div class="csv-note">
    <strong>CSV Mode:</strong> Only columns will be exported. Delimiter: ${formatSeparator(formData.csvDelimiter)}
  </div>
  ` : ''}

  ${isJSONOnly ? `
  <div class="json-note">
    <strong>JSON API Mode:</strong> Report delivered via API only. Visual formatting options are not applicable.
  </div>
  ` : ''}

  ${!isJSONOnly ? `
  <h3>Typography</h3>
  <table>
    <tr>
      <th>Font Family</th>
      <th>Title Size</th>
      <th>Columns Size</th>
      <th>Details Size</th>
    </tr>
    <tr>
      <td>${escapeHtml(formData.fontFamily)}</td>
      <td>${formData.fontSizeTitle} pt</td>
      <td>${formData.fontSizeColumns} pt</td>
      <td>${formData.fontSizeDetails} pt</td>
    </tr>
  </table>

  <h3>Page Margins</h3>
  <table>
    <tr>
      <th>Top</th><th>Left</th><th>Right</th><th>Bottom</th>
    </tr>
    <tr>
      <td>${formData.marginTop} mm</td>
      <td>${formData.marginLeft} mm</td>
      <td>${formData.marginRight} mm</td>
      <td>${formData.marginBottom} mm</td>
    </tr>
  </table>

  <h3>Number & Date Formatting</h3>
  <table>
    <tr>
      <th>Thousands Separator</th>
      <th>Decimal Separator</th>
      <th>Decimal Places</th>
      <th>Date Format</th>
      <th>Time Format</th>
    </tr>
    <tr>
      <td>${formatSeparator(formData.thousandsSeparator)}</td>
      <td>${formatSeparator(formData.decimalSeparator)}</td>
      <td>${formData.decimalPlaces || '2'}</td>
      <td>${escapeHtml(formData.dateFormat || 'DD.MM.YYYY')}</td>
      <td>${escapeHtml(formData.timeFormat || 'HH24:MI:SS')}</td>
    </tr>
  </table>
  
  <h3>Page Options</h3>
  <div class="section-grid">
    <div class="info-item">
      <div class="info-label">Repeat Header Row</div>
      <div class="info-value">${formData.repeatHeaderRow ? 'Yes' : 'No'}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Signatures on Each Page</div>
      <div class="info-value">${formData.signaturesOnEachPage ? 'Yes' : 'No'}</div>
    </div>
  </div>
  ` : ''}

  <h2>2. Delivery Channels</h2>
  ${deliveryChannels.length > 0 ? `
  <div>
    ${deliveryChannels.map(ch => `<span class="badge badge-success">${escapeHtml(ch)}</span>`).join(' ')}
  </div>
  ` : `
  <p class="empty-state">No delivery channels selected</p>
  `}

  ${isJSONOnly ? `
  <h2>3. JSON API Structure</h2>
  <p style="color: #666; margin-bottom: 16px;">This report is delivered as a JSON API response. Below are the request and response structures:</p>
  
  <h3>Request Parameters (${jsonRequestParams.filter(p => p.required).length} required, ${jsonRequestParams.filter(p => !p.required).length} optional)</h3>
  ${jsonRequestParams.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Parameter</th>
      <th>Type</th>
      <th>Required</th>
      <th>Sample</th>
      <th>Description</th>
    </tr>
    ${jsonRequestParams.map((param, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${escapeHtml(param.name || '-')}</code></td>
      <td><span class="badge badge-info">${escapeHtml(param.type || 'string')}</span></td>
      <td>${param.required ? '<span class="required">Yes</span>' : 'No'}</td>
      <td>${escapeHtml(param.sample || '-')}</td>
      <td>${escapeHtml(param.description || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No request parameters defined</p>
  `}
  
  <h3>Response Fields (${jsonSchema.length} fields)</h3>
  ${jsonSchema.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Field</th>
      <th>Type</th>
      <th>Sample</th>
      <th>Description</th>
    </tr>
    ${jsonSchema.map((field, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${escapeHtml(field.name || '-')}</code></td>
      <td><span class="badge ${field.type === 'object' ? 'badge-warning' : field.type === 'array' ? 'badge-purple' : 'badge-info'}">${escapeHtml(field.type || 'string')}</span></td>
      <td>${escapeHtml(field.sample || '-')}</td>
      <td>${escapeHtml(field.description || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No response fields defined</p>
  `}
  
  <h3>JSON Request Example</h3>
  <div class="json-preview-box">
    <div class="json-preview-header request">Request Body</div>
    <pre class="json-code">${escapeHtml(generateJsonRequestPreview())}</pre>
  </div>
  
  <h3>JSON Response Example</h3>
  <div class="json-preview-box">
    <div class="json-preview-header response">Response Body</div>
    <pre class="json-code">${escapeHtml(generateJsonResponsePreview())}</pre>
  </div>
  ` : `
  <h2>3. Report Header</h2>
  ${logoDataUrl && logoFileName ? `
  <h3>Logo</h3>
  <a href="${logoDataUrl}" download="${escapeHtml(logoFileName)}" style="display: inline-flex; align-items: center; gap: 12px; padding: 12px 16px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; text-decoration: none; color: #333; margin-bottom: 16px;">
    <div style="width: 48px; height: 48px; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
      <img src="${logoDataUrl}" alt="Logo" style="max-width: 100%; max-height: 100%; object-fit: contain;" />
    </div>
    <div>
      <div style="font-weight: 500; color: #333;">${escapeHtml(logoFileName)}</div>
      <div style="font-size: 0.8em; color: #888;">${(logoFileSize / 1024).toFixed(1)} KB</div>
    </div>
    <div style="color: #5CD892; font-size: 0.85em; font-weight: 500; margin-left: 12px;">Download</div>
  </a>
  ` : ''}
  
  <h3>Header Info Lines</h3>
  ${headerInfo.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Label</th>
      <th>Value</th>
    </tr>
    ${headerInfo.map((info, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(info.label || '-')}</td>
      <td>${escapeHtml(info.value || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No header info lines defined</p>
  `}
  `}

  ${!isJSONOnly ? `
  <h2>4. Report Filters (Parameters)</h2>
  ${filters.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Name</th>
      <th>Sample Value</th>
      <th>Default Value</th>
      <th>Required</th>
    </tr>
    ${filters.map((filter, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(filter.name || '-')}</td>
      <td>${escapeHtml(filter.sample || '-')}</td>
      <td>${escapeHtml(filter.defaultValue || '-')}</td>
      <td>${filter.required ? '<span class="required">Yes</span>' : 'No'}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No filters defined</p>
  `}

  <h2>5. Report Columns</h2>
  ${columns.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Header</th>
      <th>Sample Data</th>
      <th>Description</th>
      <th>Alignment</th>
      <th>Grouping</th>
    </tr>
    ${columns.map((col, i) => {
      const colAny = col as any;
      const isMerge = colAny.isMergeColumn && colAny.childColumns?.length > 0;
      const childNames = isMerge 
        ? colAny.childColumns.map((childId: string) => {
            const child = columns.find(c => c.id === childId);
            return child?.header || childId;
          }).join(', ')
        : '';
      return `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(col.header || '-')}${isMerge ? ' <span style="color: #6366f1; font-size: 0.9em;">⊕</span>' : ''}</td>
      <td>${escapeHtml(col.sample || '-')}</td>
      <td>${escapeHtml(colAny.description || '-')}</td>
      <td>${escapeHtml(col.alignment || 'Left')}</td>
      <td>${isMerge ? `<span style="color: #6366f1;">Groups: ${escapeHtml(childNames)}</span>` : '-'}</td>
    </tr>
    `;
    }).join('')}
  </table>
  ${columns.some((col: any) => col.isMergeColumn && col.childColumns?.length > 0) ? `
  <div style="margin-top: 12px; padding: 12px; background: #f0f0ff; border-radius: 8px; border: 1px solid #c7d2fe;">
    <strong style="color: #4f46e5;">⊕ Merged Columns Note:</strong>
    <p style="margin: 8px 0 0 0; color: #666; font-size: 0.9em;">
      Columns marked with ⊕ group multiple child columns. When the parent column value repeats, 
      cells will be merged vertically (rowspan) to show the grouped relationship visually.
    </p>
  </div>
  ` : ''}
  ` : `
  <p class="empty-state">No columns defined</p>
  `}

  <h3>Totals Row</h3>
  <div class="section-grid">
    <div class="info-item">
      <div class="info-label">Show Totals</div>
      <div class="info-value">${formData.hasTotals ? 'Yes' : 'No'}</div>
    </div>
    ${formData.hasTotals ? `
    <div class="info-item">
      <div class="info-label">Totals Placement</div>
      <div class="info-value">${escapeHtml(formData.totalsPlacement || 'Bottom')}</div>
    </div>
    ` : ''}
  </div>
  ` : ''}

  ${!isJSONOnly ? `<h2>6. Data Processing</h2>` : `<h2>4. Data Processing</h2>`}
  
  ${!isJSONOnly ? `
  <h3>Groupings</h3>
  ${(formData.groupings || []).length > 0 ? `
  <table>
    <tr>
      <th>Order</th>
      <th>Field / Formula</th>
      <th>Show Header</th>
    </tr>
    ${(formData.groupings || []).map((grp, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(grp.field || '-')}</td>
      <td>${grp.showHeader ? 'Yes' : 'No'}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No groupings defined - data will be displayed as a flat list</p>
  `}
  
  <h3>Group Totals</h3>
  ${(formData.groupTotals || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Column</th>
      <th>Aggregation</th>
    </tr>
    ${(formData.groupTotals || []).map((gt, i) => {
      const column = columns.find(c => c.id === gt.columnId);
      return `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(column?.header || gt.columnId || '-')}</td>
      <td><span class="badge badge-primary">${escapeHtml((gt.aggregationType || 'sum').toUpperCase())}</span></td>
    </tr>
    `;
    }).join('')}
  </table>
  ` : `
  <p class="empty-state">No group totals defined</p>
  `}
  ` : ''}
  
  <h3>Sorting Rules</h3>
  ${(formData.sortingRules || []).length > 0 ? `
  <table>
    <tr>
      <th>Order</th>
      <th>Field</th>
      <th>Direction</th>
    </tr>
    ${(formData.sortingRules || []).map((sort, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(sort.field || '-')}</td>
      <td><span class="badge ${sort.direction === 'asc' ? 'badge-success' : 'badge-primary'}">${escapeHtml((sort.direction || 'asc').toUpperCase())}</span></td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No sorting rules defined - default database order will be used</p>
  `}

  <h2>7. Data Coverage & Edge Cases</h2>
  
  <h3>Data Search Depth</h3>
  <div class="section-grid">
    <div class="info-item">
      <div class="info-label">Maximum Data Period</div>
      <div class="info-value">
        ${formData.dataSearchDepth === 'oneDay' ? 'One Day' : 
          formData.dataSearchDepth === 'activeSchema' ? 'Days in Active Schema' : 
          formData.dataSearchDepth === 'allAvailable' ? 'All Available Data' : 'Days in Active Schema'}
      </div>
    </div>
  </div>
  
  <h3>Edge Case Scenarios</h3>
  ${(formData.edgeCaseScenarios || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Scenario</th>
      <th>Impact</th>
      <th>Mitigation</th>
    </tr>
    ${(formData.edgeCaseScenarios || []).map((scenario, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(scenario.title || '-')}</td>
      <td>${escapeHtml(scenario.impact || '-')}</td>
      <td>${escapeHtml(scenario.mitigation || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No edge case scenarios defined</p>
  `}

  <h2>8. Impact Analysis</h2>
  
  <h3>Impact Zones</h3>
  ${(formData.impactZones || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Type</th>
      <th>Name</th>
      <th>Description</th>
    </tr>
    ${(formData.impactZones || []).map((zone: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td><span class="badge badge-purple">${escapeHtml((zone.zone || 'module').charAt(0).toUpperCase() + (zone.zone || 'module').slice(1))}</span></td>
      <td>${escapeHtml(zone.name || '-')}</td>
      <td>${escapeHtml(zone.description || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No impact zones defined</p>
  `}

  <h3>Non-Functional Requirements</h3>
  ${(formData.nfrItems || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Category</th>
      <th>Requirement</th>
      <th>Metric / Target</th>
    </tr>
    ${(formData.nfrItems || []).map((nfr: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td><span class="badge badge-info">${escapeHtml((nfr.category || 'performance').charAt(0).toUpperCase() + (nfr.category || 'performance').slice(1))}</span></td>
      <td>${escapeHtml(nfr.requirement || '-')}</td>
      <td>${escapeHtml(nfr.metric || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No non-functional requirements defined</p>
  `}

  <h2>9. Acceptance Criteria</h2>
  
  <h3>Test Scenarios</h3>
  ${(formData.testScenarios || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Type</th>
      <th>Scenario</th>
      <th>Expected Result</th>
    </tr>
    ${(formData.testScenarios || []).map((test: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td><span class="badge ${test.type === 'positive' ? 'badge-success' : test.type === 'negative' ? 'badge-danger' : 'badge-warning'}">${escapeHtml((test.type || 'positive').charAt(0).toUpperCase() + (test.type || 'positive').slice(1))}</span></td>
      <td>${escapeHtml(test.scenario || '-')}</td>
      <td>${escapeHtml(test.expectedResult || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No test scenarios defined</p>
  `}

  <h3>Success Criteria</h3>
  ${(formData.acceptanceCriteria || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Criterion</th>
      <th>Verification Method</th>
    </tr>
    ${(formData.acceptanceCriteria || []).map((criterion: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(criterion.criterion || '-')}</td>
      <td>${escapeHtml(criterion.verificationMethod || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No acceptance criteria defined</p>
  `}

  <h3>Out of Scope</h3>
  ${(formData.outOfScopeItems || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Exclusion</th>
    </tr>
    ${(formData.outOfScopeItems || []).map((item: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(item.item || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No out-of-scope items defined</p>
  `}

  <h3>Assumptions</h3>
  ${(formData.assumptionItems || []).length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Assumption</th>
    </tr>
    ${(formData.assumptionItems || []).map((item: any, i: number) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(item.assumption || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No assumptions documented</p>
  `}

  ${!isJSONOnly ? `
  <h2>${isJSONOnly ? '8' : '10'}. Report Signatures</h2>
  ${signatures.length > 0 ? `
  <table>
    <tr>
      <th>#</th>
      <th>Signature Label</th>
    </tr>
    ${signatures.map((sig, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(sig.label || '-')}</td>
    </tr>
    `).join('')}
  </table>
  ` : `
  <p class="empty-state">No signatures defined</p>
  `}

  <h2>${isJSONOnly ? '9' : '11'}. Report Footer</h2>
  <div class="section-grid">
    <div class="info-item">
      <div class="info-label">Page Number</div>
      <div class="info-value">${formData.showPageNumber ? `Yes - ${escapeHtml(formData.pageNumberFormat)} (${escapeHtml(formData.pageNumberAlignment)})` : 'No'}</div>
    </div>
    <div class="info-item">
      <div class="info-label">Timestamp</div>
      <div class="info-value">${formData.showTimestamp ? `Yes - ${escapeHtml(formData.timestampFormat)}` : 'No'}</div>
    </div>
  </div>

  <h2>${isJSONOnly ? '10' : '12'}. Report Request Form (Mockup)</h2>
  <p style="font-size: 0.9em; color: #666; margin-bottom: 12px;">This is how the report request form will appear to end users:</p>
  
  ${deliveryChannels.includes('API') ? `
  <div style="border: 2px solid #456DFB; border-radius: 12px; padding: 32px; background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%); text-align: center;">
    <div style="width: 48px; height: 48px; background: #456DFB; border-radius: 12px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
      </svg>
    </div>
    <h3 style="color: #456DFB; margin: 0 0 8px; font-size: 1.1em;">API Delivery Channel Selected</h3>
    <p style="color: #666; margin: 0; font-size: 0.9em;">This report will be delivered via API integration.<br/>No user-facing request form is required.</p>
  </div>
  ` : `
  <div style="border: 2px solid #5CD892; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
    <!-- Form Header -->
    <div style="background: linear-gradient(135deg, #5CD892 0%, #4BC17B 100%); padding: 16px 20px; color: white;">
      <div style="display: flex; align-items: center; gap: 16px;">
        <div style="width: 48px; height: 48px; background: white; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          ${logoDataUrl ? `<img src="${logoDataUrl}" alt="Logo" style="max-width: 40px; max-height: 40px; object-fit: contain;" />` : `<span style="color: #5CD892; font-size: 10px; font-weight: bold;">LOGO</span>`}
        </div>
        <div>
          <div style="font-size: 1.1em; font-weight: 600;">${escapeHtml(formData.reportName || 'Report Request')}</div>
          <div style="font-size: 0.8em; opacity: 0.9;">Fill in the parameters below to generate your report</div>
        </div>
      </div>
    </div>
    
    <!-- Form Body -->
    <div style="padding: 20px; background: #fff;">
      ${filters.length > 0 ? `
      <div style="display: grid; gap: 16px;">
        ${filters.map(filter => {
          const isDate = filter.sample && /\d{1,2}[\.\-\/]\d{1,2}[\.\-\/]\d{2,4}/.test(filter.sample);
          return `
          <div>
            <label style="display: block; font-size: 0.85em; font-weight: 500; color: #333; margin-bottom: 6px;">
              ${escapeHtml(filter.name)}${filter.required ? ' <span style="color: #dc2626;">*</span>' : ''}
            </label>
            <div style="display: flex; align-items: center; border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 12px; background: #f9fafb;">
              ${isDate ? `
              <svg style="width: 16px; height: 16px; margin-right: 8px; color: #888;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              ` : ''}
              <span style="color: #888; font-size: 0.9em;">${escapeHtml(filter.sample || filter.defaultValue || 'Enter value...')}</span>
              ${!isDate ? `
              <svg style="width: 16px; height: 16px; margin-left: auto; color: #888;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
              ` : ''}
            </div>
          </div>
          `;
        }).join('')}
      </div>
      ` : `
      <div style="text-align: center; padding: 24px; color: #888;">
        <svg style="width: 32px; height: 32px; margin: 0 auto 8px; opacity: 0.5;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
        </svg>
        <p style="margin: 0; font-size: 0.9em;">No filters defined for this report</p>
      </div>
      `}
      
    </div>
    
    <!-- Form Footer -->
    <div style="padding: 16px 20px; background: #f9fafb; border-top: 1px solid #eee; text-align: right;">
      <span style="display: inline-block; padding: 10px 24px; background: #5CD892; color: white; font-weight: 500; border-radius: 8px; font-size: 0.9em; opacity: 0.7;">
        Send report request
      </span>
    </div>
  </div>
  `}

  <h2>${isJSONOnly ? '11' : '13'}. Report Template Preview</h2>
  ` : ''}

  ${!isJSONOnly ? `
  <div class="preview-box">
    ${isCSVOnly ? `
    <div class="csv-note" style="margin-bottom: 16px;">
      <strong>CSV Mode</strong> - Only columns will be exported, no visual formatting.
    </div>
    ` : `
    <div class="preview-header">
      <div class="preview-logo">
        ${logoDataUrl ? `<img src="${logoDataUrl}" alt="Logo" />` : 'Logo'}
      </div>
      <div>
        <div class="preview-title">${escapeHtml(formData.reportName || 'Report Title')}</div>
        <div class="preview-info">
          ${filters.length > 0 
            ? filters.map(f => `${escapeHtml(f.name)}: ${escapeHtml(f.sample || 'Sample')}`).join('<br />')
            : '<em>No filters defined</em>'
          }
        </div>
      </div>
      <div style="margin-left: auto; text-align: right; font-size: 0.85em; color: #666;">
        ${headerInfo.map(info => `${escapeHtml(info.label)} ${escapeHtml(info.value)}`).join('<br />')}
      </div>
    </div>
    `}
    
    ${columns.length > 0 ? (() => {
      const colsAny = columns as any[];
      const mergeColumns = colsAny.filter(col => col.isMergeColumn && col.childColumns?.length > 0);
      const hasMerge = mergeColumns.length > 0;
      
      // Find which columns are children of merge columns
      const childColumnIds = new Set<string>();
      mergeColumns.forEach(mc => {
        mc.childColumns?.forEach((childId: string) => childColumnIds.add(childId));
      });
      
      // Calculate rowspan for merge columns (2 data rows to show merge effect)
      const dataRows = hasMerge ? 2 : 1;
      
      return `
    <table class="preview-table">
      <thead>
        <tr>
          ${columns.map(col => {
            const colAny = col as any;
            const isMerge = colAny.isMergeColumn && colAny.childColumns?.length > 0;
            return `<th style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.header || 'Column')}${isMerge ? ' <span style="color: #6366f1;">⊕</span>' : ''}</th>`;
          }).join('')}
        </tr>
      </thead>
      <tbody>
        ${hasMerge ? `
        <!-- Row 1: Merge column spans 2 rows -->
        <tr>
          ${columns.map(col => {
            const colAny = col as any;
            const isMerge = colAny.isMergeColumn && colAny.childColumns?.length > 0;
            const isChildOfMerge = childColumnIds.has(col.id);
            if (isMerge) {
              return `<td rowspan="2" style="text-align: ${col.alignment?.toLowerCase() || 'left'}; vertical-align: middle; background: #f8fafc;">${escapeHtml(col.sample || 'Sample')}</td>`;
            }
            return `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.sample || 'Sample')}</td>`;
          }).join('')}
        </tr>
        <!-- Row 2: Only non-merge columns (merge column already spans) -->
        <tr>
          ${columns.filter(col => {
            const colAny = col as any;
            return !(colAny.isMergeColumn && colAny.childColumns?.length > 0);
          }).map(col => {
            return `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.sample || 'Sample 2')}</td>`;
          }).join('')}
        </tr>
        ` : `
        <tr>
          ${columns.map(col => `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.sample || 'Sample')}</td>`).join('')}
        </tr>
        `}
        ${formData.hasTotals ? `
        <tr style="font-weight: bold; background: #f5f5f5;">
          ${columns.map((col, i) => `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${i === 0 ? 'Total:' : (col.sample?.match(/[\\d,.]/) ? '123,456.99' : '')}</td>`).join('')}
        </tr>
        ` : ''}
      </tbody>
    </table>`;
    })() : `
    <div class="empty-state">Add columns to see the table preview</div>
    `}

    ${signatures.length > 0 && !isCSVOnly ? `
    <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee; display: flex; gap: 24px; justify-content: flex-end;">
      ${signatures.map(sig => `
      <div style="text-align: center; min-width: 120px;">
        <div style="border-bottom: 1px solid #333; height: 32px; margin-bottom: 4px;"></div>
        <div style="font-size: 0.85em; color: #666;">${escapeHtml(sig.label || 'Signature')}</div>
      </div>
      `).join('')}
    </div>
    ` : ''}
  </div>
  ` : ''}

  ${formData.firstPageNotes || formData.lastPageNotes ? `
  <h2>14. Page Notes</h2>
  ${formData.firstPageNotes ? `
  <h3>First Page Notes</h3>
  <p>${escapeHtml(formData.firstPageNotes)}</p>
  ` : ''}
  ${formData.lastPageNotes ? `
  <h3>Last Page Notes</h3>
  <p>${escapeHtml(formData.lastPageNotes)}</p>
  ` : ''}
  ` : ''}

  ${formData.layoutDescription ? `
  <h2>15. Layout Description</h2>
  <p>${escapeHtml(formData.layoutDescription)}</p>
  ` : ''}

  ${embeddedDocuments.length > 0 ? `
  <h2>16. Supportive Documentation</h2>
  <p style="font-size: 0.9em; color: #666; margin-bottom: 12px;">Click on a file to download it:</p>
  <div style="display: grid; gap: 8px;">
    ${embeddedDocuments.map(doc => `
    <a href="${doc.dataUrl}" download="${escapeHtml(doc.name)}" style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; text-decoration: none; color: #333; transition: background 0.2s;">
      <div style="width: 40px; height: 40px; background: #456DFB; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="18" x2="12" y2="12"/>
          <polyline points="9 15 12 18 15 15"/>
        </svg>
      </div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-weight: 500; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(doc.name)}</div>
        <div style="font-size: 0.8em; color: #888;">${(doc.size / 1024).toFixed(1)} KB</div>
      </div>
      <div style="color: #5CD892; font-size: 0.85em; font-weight: 500;">Download</div>
    </a>
    `).join('')}
  </div>
  ` : ''}

  ${formData.contactName || formData.contactEmail || formData.contactPhone ? `
  <h2>17. Contact Information</h2>
  <div class="section-grid">
    ${formData.contactName ? `
    <div class="info-item">
      <div class="info-label">Contact Name</div>
      <div class="info-value">${escapeHtml(formData.contactName)}</div>
    </div>
    ` : ''}
    ${formData.contactEmail ? `
    <div class="info-item">
      <div class="info-label">Email</div>
      <div class="info-value">${escapeHtml(formData.contactEmail)}</div>
    </div>
    ` : ''}
    ${formData.contactPhone ? `
    <div class="info-item">
      <div class="info-label">Phone</div>
      <div class="info-value">${escapeHtml(formData.contactPhone)}</div>
    </div>
    ` : ''}
  </div>
  ` : ''}

  <h2>18. Form Data Export (JSON)</h2>
  <p style="font-size: 0.9em; color: #666; margin-bottom: 16px;">
    This JSON contains all form data and can be imported back into the Report Consultation tool to continue editing.
  </p>
  <div style="display: flex; gap: 12px; margin-bottom: 16px;">
    <button onclick="copyFormData()" style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: #5CD892; color: white; border: none; border-radius: 8px; font-weight: 500; cursor: pointer; font-size: 14px; transition: background 0.2s;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
      </svg>
      Copy JSON
    </button>
    <button onclick="downloadFormData()" style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: #456DFB; color: white; border: none; border-radius: 8px; font-weight: 500; cursor: pointer; font-size: 14px; transition: background 0.2s;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Download JSON
    </button>
    <button onclick="openInApp()" style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; background: white; color: #333; border: 2px solid #e5e7eb; border-radius: 8px; font-weight: 500; cursor: pointer; font-size: 14px; transition: all 0.2s;">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
      Open in App
    </button>
  </div>
  <div id="copyNotification" style="display: none; padding: 12px 16px; background: #d1fae5; border: 1px solid #6ee7b7; border-radius: 8px; color: #065f46; margin-bottom: 16px; font-size: 14px;">
    JSON copied to clipboard!
  </div>
  <details style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
    <summary style="padding: 12px 16px; cursor: pointer; font-weight: 500; color: #333; background: #f3f4f6;">View JSON Data</summary>
    <pre id="formDataJson" style="margin: 0; padding: 16px; overflow-x: auto; font-size: 12px; line-height: 1.5; background: #1f2937; color: #e5e7eb; max-height: 400px; overflow-y: auto;">${escapeHtml(JSON.stringify(serializeFormData(formData), null, 2))}</pre>
  </details>
  
  <script>
    const formDataJson = ${JSON.stringify(JSON.stringify(serializeFormData(formData)))};
    
    function copyFormData() {
      navigator.clipboard.writeText(formDataJson).then(() => {
        const notification = document.getElementById('copyNotification');
        notification.style.display = 'block';
        setTimeout(() => {
          notification.style.display = 'none';
        }, 3000);
      }).catch(err => {
        alert('Failed to copy: ' + err);
      });
    }
    
    function downloadFormData() {
      const blob = new Blob([formDataJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '${escapeHtml(formData.reportName || 'report')}_form_data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    
    function openInApp() {
      // Store form data in localStorage for the app to pick up
      try {
        localStorage.setItem('importFormData', formDataJson);
        // Open the app - adjust URL as needed
        window.open('/consultation/create?import=true', '_blank');
      } catch (e) {
        alert('Could not open app. Please copy the JSON and import manually.');
      }
    }
  </script>

  <div class="footer">
    <p>Technical Description generated by Report Consultation Assistant</p>
    <p>${generatedDate}</p>
  </div>
</body>
</html>`;

  return html;
}

export function downloadHTML(html: string, filename: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
