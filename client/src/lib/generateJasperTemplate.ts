interface JasperFormData {
  reportName?: string;
  reportDescription?: string;
  orientation?: string;
  pageFormat?: string;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  fontFamily?: string;
  fontSizeTitle?: number;
  fontSizeColumns?: number;
  fontSizeDetails?: number;
  columns?: Array<{
    id: string;
    header: string;
    sample?: string;
    description?: string;
    alignment?: string;
  }>;
  filters?: Array<{
    id: string;
    name: string;
    sample?: string;
    required?: boolean;
    defaultValue?: string;
    description?: string;
  }>;
  hasTotals?: boolean;
  totalsPlacement?: string;
  groupings?: Array<{ id: string; field: string; showHeader: boolean }>;
  groupTotals?: Array<{ id: string; columnId: string; aggregationType: string }>;
  sortingRules?: Array<{ id: string; field: string; direction: string }>;
  showPageNumber?: boolean;
  pageNumberFormat?: string;
  pageNumberAlignment?: string;
  showTimestamp?: boolean;
  footerText?: string;
  logoFile?: File | null;
  headerInfo?: {
    showTitle?: boolean;
    showDate?: boolean;
    showFilters?: boolean;
  };
}

const PAGE_SIZES: Record<string, { width: number; height: number }> = {
  'A4': { width: 595, height: 842 },
  'A3': { width: 842, height: 1191 },
  'Letter': { width: 612, height: 792 },
  'Legal': { width: 612, height: 1008 },
  'Tabloid': { width: 792, height: 1224 },
};

const mmToPt = (mm: number): number => Math.round(mm * 2.83465);

const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const escapeXml = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

const toFieldName = (header: string): string => {
  return header
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .map((word, index) => 
      index === 0 
        ? word.toLowerCase() 
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');
};

const mapAlignment = (alignment: string | undefined): string => {
  switch (alignment?.toLowerCase()) {
    case 'left': return 'Left';
    case 'right': return 'Right';
    case 'center': return 'Center';
    default: return 'Left';
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export async function generateJasperTemplateJRXML(formData: JasperFormData): Promise<string> {
  const reportName = formData.reportName || 'NewReport';
  const safeReportName = reportName.replace(/[^a-zA-Z0-9_]/g, '_').substring(0, 50);
  
  const pageFormat = formData.pageFormat || 'A4';
  const isLandscape = formData.orientation?.toLowerCase() === 'landscape';
  const pageSize = PAGE_SIZES[pageFormat] || PAGE_SIZES['A4'];
  
  const pageWidth = isLandscape ? pageSize.height : pageSize.width;
  const pageHeight = isLandscape ? pageSize.width : pageSize.height;
  
  const marginTop = mmToPt(formData.marginTop || 10);
  const marginBottom = mmToPt(formData.marginBottom || 10);
  const marginLeft = mmToPt(formData.marginLeft || 10);
  const marginRight = mmToPt(formData.marginRight || 10);
  
  const columnWidth = pageWidth - marginLeft - marginRight;
  
  const fontFamily = formData.fontFamily || 'Times New Roman';
  const fontSizeTitle = formData.fontSizeTitle || 14;
  const fontSizeColumns = formData.fontSizeColumns || 8;
  const fontSizeDetails = formData.fontSizeDetails || 8;
  
  const columns = formData.columns || [];
  const filters = formData.filters || [];
  const groupings = formData.groupings || [];
  const sortingRules = formData.sortingRules || [];
  const groupTotals = formData.groupTotals || [];
  
  const colCount = columns.length || 1;
  const colWidths = columns.map(() => Math.floor(columnWidth / colCount));
  if (colWidths.length > 0) {
    const remainder = columnWidth - colWidths.reduce((a, b) => a + b, 0);
    colWidths[colWidths.length - 1] += remainder;
  }
  
  let logoBase64 = '';
  if (formData.logoFile) {
    try {
      logoBase64 = await fileToBase64(formData.logoFile);
    } catch (e) {
      console.error('Failed to convert logo to base64:', e);
    }
  }
  
  const headerHeight = 80 + (logoBase64 ? 20 : 0);
  const columnHeaderHeight = 30;
  const detailHeight = 16;
  const footerHeight = formData.showPageNumber || formData.showTimestamp ? 20 : 0;
  
  const generateParameters = (): string => {
    let params = '';
    
    filters.forEach((filter) => {
      const paramName = toFieldName(filter.name) || `param${filter.id}`;
      params += `
  <parameter name="${escapeXml(paramName)}" class="java.lang.String" isForPrompting="${filter.required ? 'true' : 'false'}">
    <defaultValueExpression><![CDATA["${escapeXml(filter.defaultValue || filter.sample || '')}"]]></defaultValueExpression>
  </parameter>`;
    });
    
    if (logoBase64) {
      params += `
  <parameter name="LogoBase64" class="java.lang.String" isForPrompting="false">
    <defaultValueExpression><![CDATA["${logoBase64}"]]></defaultValueExpression>
  </parameter>`;
    }
    
    return params;
  };
  
  const generateFields = (): string => {
    let fields = '';
    
    fields += `
  <field name="NoReportDataMessage" class="java.lang.String">
    <fieldDescription><![CDATA[/REPORT_DATA/@NoReportDataMessage]]></fieldDescription>
  </field>
  <field name="RepDate" class="java.lang.String">
    <fieldDescription><![CDATA[/REPORT_DATA/@RepDate]]></fieldDescription>
  </field>
  <field name="row_count" class="java.lang.String">
    <fieldDescription><![CDATA[/REPORT_DATA/@row_count]]></fieldDescription>
  </field>`;
    
    columns.forEach((col) => {
      const fieldName = toFieldName(col.header) || `field${col.id}`;
      fields += `
  <field name="${escapeXml(fieldName)}" class="java.lang.String">
    <fieldDescription><![CDATA[@${escapeXml(fieldName)}]]></fieldDescription>
  </field>`;
    });
    
    return fields;
  };
  
  const generateVariables = (): string => {
    let vars = '';
    
    groupTotals.forEach((gt) => {
      const column = columns.find(c => c.id === gt.columnId);
      if (column) {
        const fieldName = toFieldName(column.header);
        const varName = `total_${fieldName}`;
        const calcType = gt.aggregationType?.charAt(0).toUpperCase() + gt.aggregationType?.slice(1).toLowerCase() || 'Sum';
        
        vars += `
  <variable name="${escapeXml(varName)}" class="java.math.BigDecimal" calculation="${calcType}">
    <variableExpression><![CDATA[new java.math.BigDecimal($F{${escapeXml(fieldName)}} != null ? $F{${escapeXml(fieldName)}}.replaceAll("[^0-9.-]", "") : "0")]]></variableExpression>
  </variable>`;
      }
    });
    
    return vars;
  };
  
  const generateSortFields = (): string => {
    if (sortingRules.length === 0) return '';
    
    let sortFields = '';
    sortingRules.forEach((rule) => {
      const order = rule.direction?.toLowerCase() === 'desc' ? 'Descending' : 'Ascending';
      const sanitizedField = toFieldName(rule.field) || rule.field.replace(/[^a-zA-Z0-9_]/g, '_');
      sortFields += `
  <sortField name="${escapeXml(sanitizedField)}" order="${order}"/>`;
    });
    
    return sortFields;
  };
  
  const generateGroups = (): string => {
    if (groupings.length === 0) return '';
    
    let groups = '';
    groupings.forEach((grp) => {
      const sanitizedField = toFieldName(grp.field) || grp.field.replace(/[^a-zA-Z0-9_]/g, '_');
      const groupName = `group_${sanitizedField}`;
      groups += `
  <group name="${escapeXml(groupName)}">
    <groupExpression><![CDATA[$F{${escapeXml(sanitizedField)}}]]></groupExpression>
    ${grp.showHeader ? `
    <groupHeader>
      <band height="20">
        <textField>
          <reportElement x="0" y="0" width="${columnWidth}" height="20" uuid="${generateUUID()}"/>
          <textElement verticalAlignment="Middle">
            <font fontName="${escapeXml(fontFamily)}" size="${fontSizeColumns}" isBold="true"/>
          </textElement>
          <textFieldExpression><![CDATA[$F{${escapeXml(sanitizedField)}}]]></textFieldExpression>
        </textField>
      </band>
    </groupHeader>` : ''}
  </group>`;
    });
    
    return groups;
  };
  
  const generateTitleBand = (): string => {
    let titleContent = '';
    let yOffset = 0;
    
    if (logoBase64) {
      titleContent += `
      <image scaleImage="RetainShape" onErrorType="Blank">
        <reportElement x="0" y="0" width="100" height="50" uuid="${generateUUID()}"/>
        <imageExpression><![CDATA[new java.io.ByteArrayInputStream(java.util.Base64.getDecoder().decode($P{LogoBase64}))]]></imageExpression>
      </image>`;
      yOffset = 10;
    }
    
    titleContent += `
      <staticText>
        <reportElement x="${logoBase64 ? 110 : 0}" y="${yOffset}" width="${logoBase64 ? columnWidth - 110 : columnWidth}" height="25" uuid="${generateUUID()}"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeTitle}" isBold="true"/>
        </textElement>
        <text><![CDATA[${escapeXml(reportName)}]]></text>
      </staticText>`;
    
    if (formData.reportDescription) {
      titleContent += `
      <staticText>
        <reportElement x="0" y="${yOffset + 30}" width="${columnWidth}" height="20" uuid="${generateUUID()}"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeColumns}" isBold="false"/>
        </textElement>
        <text><![CDATA[${escapeXml(formData.reportDescription)}]]></text>
      </staticText>`;
    }
    
    titleContent += `
      <textField>
        <reportElement x="0" y="${yOffset + 55}" width="${columnWidth}" height="18" uuid="${generateUUID()}"/>
        <textElement verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeColumns}"/>
        </textElement>
        <textFieldExpression><![CDATA["Generated: " + $F{RepDate}]]></textFieldExpression>
      </textField>`;
    
    return `
  <title>
    <band height="${headerHeight}" splitType="Stretch">${titleContent}
    </band>
  </title>`;
  };
  
  const generateColumnHeaderBand = (): string => {
    if (columns.length === 0) return `
  <columnHeader>
    <band height="${columnHeaderHeight}"/>
  </columnHeader>`;
    
    let headers = '';
    let xPos = 0;
    
    columns.forEach((col, idx) => {
      const width = colWidths[idx];
      headers += `
      <staticText>
        <reportElement mode="Opaque" x="${xPos}" y="0" width="${width}" height="${columnHeaderHeight}" forecolor="#000000" backcolor="#F0F0F0" uuid="${generateUUID()}"/>
        <box>
          <topPen lineWidth="0.5"/>
          <leftPen lineWidth="0.5"/>
          <bottomPen lineWidth="0.5"/>
          <rightPen lineWidth="0.5"/>
        </box>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeColumns}" isBold="true"/>
        </textElement>
        <text><![CDATA[${escapeXml(col.header)}]]></text>
      </staticText>`;
      xPos += width;
    });
    
    return `
  <columnHeader>
    <band height="${columnHeaderHeight}">${headers}
    </band>
  </columnHeader>`;
  };
  
  const generateDetailBand = (): string => {
    if (columns.length === 0) return `
  <detail>
    <band height="${detailHeight}"/>
  </detail>`;
    
    let details = '';
    let xPos = 0;
    
    columns.forEach((col, idx) => {
      const width = colWidths[idx];
      const fieldName = toFieldName(col.header) || `field${col.id}`;
      const alignment = mapAlignment(col.alignment);
      
      details += `
      <textField isStretchWithOverflow="true" isBlankWhenNull="true">
        <reportElement stretchType="RelativeToBandHeight" mode="Opaque" x="${xPos}" y="0" width="${width}" height="${detailHeight}" forecolor="#000000" backcolor="#FFFFFF" uuid="${generateUUID()}"/>
        <box topPadding="1" leftPadding="2" bottomPadding="1" rightPadding="2">
          <topPen lineWidth="0.25"/>
          <leftPen lineWidth="0.25"/>
          <bottomPen lineWidth="0.25"/>
          <rightPen lineWidth="0.25"/>
        </box>
        <textElement textAlignment="${alignment}" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}" isBold="false"/>
        </textElement>
        <textFieldExpression><![CDATA[$F{${escapeXml(fieldName)}}]]></textFieldExpression>
      </textField>`;
      xPos += width;
    });
    
    details += `
    </band>
    <band height="18" splitType="Prevent">
      <printWhenExpression><![CDATA[$F{row_count}.equals("0")]]></printWhenExpression>
      <textField>
        <reportElement x="0" y="0" width="${columnWidth}" height="18" uuid="${generateUUID()}"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="12"/>
        </textElement>
        <textFieldExpression><![CDATA[$F{NoReportDataMessage}]]></textFieldExpression>
      </textField>
    </band>`;
    
    return `
  <detail>
    <band height="${detailHeight}" splitType="Prevent">
      <printWhenExpression><![CDATA[$F{row_count} == null || !$F{row_count}.equals("0")]]></printWhenExpression>${details}`;
  };
  
  const generateSummaryBand = (): string => {
    if (!formData.hasTotals || groupTotals.length === 0) return '';
    
    let totals = '';
    let xPos = 0;
    
    columns.forEach((col, idx) => {
      const width = colWidths[idx];
      const gt = groupTotals.find(t => t.columnId === col.id);
      
      if (gt) {
        const fieldName = toFieldName(col.header);
        const varName = `total_${fieldName}`;
        totals += `
      <textField>
        <reportElement mode="Opaque" x="${xPos}" y="0" width="${width}" height="20" backcolor="#E8E8E8" uuid="${generateUUID()}"/>
        <box>
          <topPen lineWidth="0.5"/>
          <leftPen lineWidth="0.5"/>
          <bottomPen lineWidth="0.5"/>
          <rightPen lineWidth="0.5"/>
        </box>
        <textElement textAlignment="Right" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}" isBold="true"/>
        </textElement>
        <textFieldExpression><![CDATA[$V{${escapeXml(varName)}}]]></textFieldExpression>
      </textField>`;
      } else {
        totals += `
      <staticText>
        <reportElement mode="Opaque" x="${xPos}" y="0" width="${width}" height="20" backcolor="#E8E8E8" uuid="${generateUUID()}"/>
        <box>
          <topPen lineWidth="0.5"/>
          <leftPen lineWidth="0.5"/>
          <bottomPen lineWidth="0.5"/>
          <rightPen lineWidth="0.5"/>
        </box>
        <textElement/>
        <text><![CDATA[]]></text>
      </staticText>`;
      }
      xPos += width;
    });
    
    return `
  <summary>
    <band height="20">${totals}
    </band>
  </summary>`;
  };
  
  const generatePageFooter = (): string => {
    if (!formData.showPageNumber && !formData.showTimestamp && !formData.footerText) {
      return '';
    }
    
    let footerContent = '';
    
    if (formData.footerText) {
      footerContent += `
      <staticText>
        <reportElement x="0" y="0" width="${Math.floor(columnWidth / 2)}" height="${footerHeight}" uuid="${generateUUID()}"/>
        <textElement verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}"/>
        </textElement>
        <text><![CDATA[${escapeXml(formData.footerText)}]]></text>
      </staticText>`;
    }
    
    if (formData.showTimestamp) {
      footerContent += `
      <textField>
        <reportElement x="${Math.floor(columnWidth / 3)}" y="0" width="${Math.floor(columnWidth / 3)}" height="${footerHeight}" uuid="${generateUUID()}"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}"/>
        </textElement>
        <textFieldExpression><![CDATA[new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new java.util.Date())]]></textFieldExpression>
      </textField>`;
    }
    
    if (formData.showPageNumber) {
      const pageNumFormat = formData.pageNumberFormat || 'pageNofM';
      const alignment = mapAlignment(formData.pageNumberAlignment) || 'Right';
      
      if (pageNumFormat === 'pageNofM') {
        footerContent += `
      <textField>
        <reportElement x="${columnWidth - 120}" y="0" width="80" height="${footerHeight}" uuid="${generateUUID()}"/>
        <textElement textAlignment="${alignment}" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}"/>
        </textElement>
        <textFieldExpression><![CDATA["Page " + $V{PAGE_NUMBER} + " of"]]></textFieldExpression>
      </textField>
      <textField evaluationTime="Report">
        <reportElement x="${columnWidth - 40}" y="0" width="40" height="${footerHeight}" uuid="${generateUUID()}"/>
        <textElement textAlignment="Left" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}"/>
        </textElement>
        <textFieldExpression><![CDATA[" " + $V{PAGE_NUMBER}]]></textFieldExpression>
      </textField>`;
      } else {
        footerContent += `
      <textField>
        <reportElement x="${columnWidth - 80}" y="0" width="80" height="${footerHeight}" uuid="${generateUUID()}"/>
        <textElement textAlignment="${alignment}" verticalAlignment="Middle">
          <font fontName="${escapeXml(fontFamily)}" size="${fontSizeDetails}"/>
        </textElement>
        <textFieldExpression><![CDATA["Page " + $V{PAGE_NUMBER}]]></textFieldExpression>
      </textField>`;
      }
    }
    
    return `
  <pageFooter>
    <band height="${footerHeight}">${footerContent}
    </band>
  </pageFooter>`;
  };
  
  const jrxml = `<?xml version="1.0" encoding="UTF-8"?>
<jasperReport xmlns="http://jasperreports.sourceforge.net/jasperreports" 
              xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
              xsi:schemaLocation="http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd" 
              name="${escapeXml(safeReportName)}" 
              pageWidth="${pageWidth}" 
              pageHeight="${pageHeight}" 
              ${isLandscape ? 'orientation="Landscape" ' : ''}
              whenNoDataType="AllSectionsNoDetail" 
              columnWidth="${columnWidth}" 
              leftMargin="${marginLeft}" 
              rightMargin="${marginRight}" 
              topMargin="${marginTop}" 
              bottomMargin="${marginBottom}" 
              uuid="${generateUUID()}">
  <property name="ireport.zoom" value="1.0"/>
  <property name="ireport.x" value="0"/>
  <property name="ireport.y" value="0"/>
  <property name="net.sf.jasperreports.export.csv.exclude.origin.band.1" value="pageHeader"/>
  <property name="net.sf.jasperreports.export.csv.exclude.origin.band.2" value="pageFooter"/>
  <property name="net.sf.jasperreports.export.csv.exclude.origin.band.3" value="columnHeader"/>
  <property name="net.sf.jasperreports.export.csv.exclude.origin.band.4" value="summary"/>${generateParameters()}
  <queryString language="xPath">
    <![CDATA[/REPORT_DATA/Row]]>
  </queryString>${generateFields()}${generateVariables()}${generateSortFields()}${generateGroups()}
  <background>
    <band splitType="Stretch"/>
  </background>${generateTitleBand()}${generateColumnHeaderBand()}${generateDetailBand()}${generateSummaryBand()}${generatePageFooter()}
</jasperReport>`;

  return jrxml;
}

export function downloadJRXML(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.jrxml') ? filename : `${filename}.jrxml`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
