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
  const language = formData.language === 'Other' ? (formData.specifyLanguage || 'Other') : 'English';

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

  <h2>2. Delivery Channels</h2>
  ${deliveryChannels.length > 0 ? `
  <div>
    ${deliveryChannels.map(ch => `<span class="badge badge-success">${escapeHtml(ch)}</span>`).join(' ')}
  </div>
  ` : `
  <p class="empty-state">No delivery channels selected</p>
  `}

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
    </tr>
    ${columns.map((col, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(col.header || '-')}</td>
      <td>${escapeHtml(col.sample || '-')}</td>
      <td>${escapeHtml((col as any).description || '-')}</td>
      <td>${escapeHtml(col.alignment || 'Left')}</td>
    </tr>
    `).join('')}
  </table>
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

  <h2>6. Report Signatures</h2>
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

  <h2>7. Report Footer</h2>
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

  <h2>8. Report Preview</h2>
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
    
    ${columns.length > 0 ? `
    <table class="preview-table">
      <thead>
        <tr>
          ${columns.map(col => `<th style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.header || 'Column')}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        <tr>
          ${columns.map(col => `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${escapeHtml(col.sample || 'Sample')}</td>`).join('')}
        </tr>
        ${formData.hasTotals ? `
        <tr style="font-weight: bold; background: #f5f5f5;">
          ${columns.map((col, i) => `<td style="text-align: ${col.alignment?.toLowerCase() || 'left'}">${i === 0 ? 'Total:' : (col.sample?.match(/[\d,.]/) ? '123,456.99' : '')}</td>`).join('')}
        </tr>
        ` : ''}
      </tbody>
    </table>
    ` : `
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

  ${formData.firstPageNotes || formData.lastPageNotes ? `
  <h2>9. Page Notes</h2>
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
  <h2>10. Layout Description</h2>
  <p>${escapeHtml(formData.layoutDescription)}</p>
  ` : ''}

  ${embeddedDocuments.length > 0 ? `
  <h2>11. Supportive Documentation</h2>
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
  <h2>12. Contact Information</h2>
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
