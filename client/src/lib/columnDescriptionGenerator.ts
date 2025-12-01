/**
 * Template-based Column Description Generator
 * Lightweight alternative to AI - generates descriptions based on column name patterns
 */

interface DescriptionTemplate {
  patterns: string[];
  description: string;
  format?: string;
  dataType?: string;
}

const templates: DescriptionTemplate[] = [
  // Identifiers
  {
    patterns: ['id', 'код', 'code', 'ид', 'идентификатор', 'identifier', 'key', 'ключ'],
    description: 'Unique record identifier',
    dataType: 'Integer/String',
  },
  {
    patterns: ['uuid', 'guid'],
    description: 'Universally unique identifier (UUID format)',
    format: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
    dataType: 'String(36)',
  },
  
  // Dates and Times
  {
    patterns: ['date', 'дата', 'dt', 'день'],
    description: 'Date value',
    format: 'DD.MM.YYYY',
    dataType: 'Date',
  },
  {
    patterns: ['datetime', 'timestamp', 'время', 'time', 'created', 'updated', 'modified'],
    description: 'Date and time value',
    format: 'DD.MM.YYYY HH:MM:SS',
    dataType: 'DateTime',
  },
  {
    patterns: ['period', 'период', 'срок', 'duration'],
    description: 'Time period or duration',
    dataType: 'Integer/String',
  },
  {
    patterns: ['year', 'год', 'yr'],
    description: 'Year value',
    format: 'YYYY',
    dataType: 'Integer(4)',
  },
  {
    patterns: ['month', 'месяц', 'мес'],
    description: 'Month value (1-12)',
    dataType: 'Integer(2)',
  },
  
  // Financial
  {
    patterns: ['amount', 'сумма', 'sum', 'итого', 'total', 'amt'],
    description: 'Monetary amount with 2 decimal places',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  {
    patterns: ['balance', 'баланс', 'остаток', 'saldo'],
    description: 'Account balance or remaining amount',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  {
    patterns: ['price', 'цена', 'cost', 'стоимость', 'rate', 'тариф', 'курс'],
    description: 'Price or rate value',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  {
    patterns: ['fee', 'комиссия', 'commission', 'charge'],
    description: 'Fee or commission amount',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  {
    patterns: ['currency', 'валюта', 'ccy', 'curr'],
    description: 'Currency code (ISO 4217)',
    format: 'XXX (e.g., USD, EUR, RUB)',
    dataType: 'String(3)',
  },
  {
    patterns: ['debit', 'дебет', 'dr'],
    description: 'Debit amount (incoming funds)',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  {
    patterns: ['credit', 'кредит', 'cr'],
    description: 'Credit amount (outgoing funds)',
    format: '999,999.99',
    dataType: 'Decimal(18,2)',
  },
  
  // Accounts
  {
    patterns: ['account', 'счет', 'счёт', 'acc', 'acct'],
    description: 'Account number',
    dataType: 'String(20-34)',
  },
  {
    patterns: ['iban'],
    description: 'International Bank Account Number',
    format: 'XX00 XXXX XXXX XXXX XXXX XX',
    dataType: 'String(34)',
  },
  {
    patterns: ['bic', 'swift', 'бик'],
    description: 'Bank identification code',
    dataType: 'String(8-11)',
  },
  {
    patterns: ['card', 'карта', 'pan'],
    description: 'Payment card number (masked)',
    format: '****-****-****-XXXX',
    dataType: 'String(16-19)',
  },
  
  // Personal Data
  {
    patterns: ['name', 'имя', 'наименование', 'название', 'title'],
    description: 'Name or title text',
    dataType: 'String(255)',
  },
  {
    patterns: ['firstname', 'имя', 'first_name'],
    description: 'First name (given name)',
    dataType: 'String(100)',
  },
  {
    patterns: ['lastname', 'фамилия', 'last_name', 'surname'],
    description: 'Last name (family name)',
    dataType: 'String(100)',
  },
  {
    patterns: ['fullname', 'фио', 'full_name'],
    description: 'Full name (Last First Middle)',
    dataType: 'String(255)',
  },
  {
    patterns: ['email', 'почта', 'e-mail', 'mail'],
    description: 'Email address',
    format: 'user@domain.com',
    dataType: 'String(255)',
  },
  {
    patterns: ['phone', 'телефон', 'tel', 'mobile', 'мобильный'],
    description: 'Phone number',
    format: '+7 (XXX) XXX-XX-XX',
    dataType: 'String(20)',
  },
  {
    patterns: ['address', 'адрес', 'addr'],
    description: 'Physical or postal address',
    dataType: 'String(500)',
  },
  {
    patterns: ['inn', 'инн', 'tin', 'tax_id'],
    description: 'Tax identification number',
    dataType: 'String(10-12)',
  },
  {
    patterns: ['kpp', 'кпп'],
    description: 'Tax registration reason code',
    dataType: 'String(9)',
  },
  {
    patterns: ['ogrn', 'огрн'],
    description: 'Primary state registration number',
    dataType: 'String(13-15)',
  },
  {
    patterns: ['passport', 'паспорт'],
    description: 'Passport number (masked)',
    dataType: 'String(10)',
  },
  {
    patterns: ['snils', 'снилс'],
    description: 'Individual insurance account number',
    format: 'XXX-XXX-XXX XX',
    dataType: 'String(14)',
  },
  
  // Status and Types
  {
    patterns: ['status', 'статус', 'state', 'состояние'],
    description: 'Status indicator from lookup table',
    dataType: 'String/Enum',
  },
  {
    patterns: ['type', 'тип', 'вид', 'kind', 'category', 'категория'],
    description: 'Type or category classification',
    dataType: 'String/Enum',
  },
  {
    patterns: ['flag', 'флаг', 'признак', 'is_', 'has_'],
    description: 'Boolean flag (Yes/No)',
    format: 'true/false or 1/0',
    dataType: 'Boolean',
  },
  {
    patterns: ['priority', 'приоритет'],
    description: 'Priority level (1=highest)',
    dataType: 'Integer',
  },
  
  // Quantities
  {
    patterns: ['count', 'количество', 'qty', 'кол-во', 'number', 'num', 'cnt'],
    description: 'Count or quantity value',
    dataType: 'Integer',
  },
  {
    patterns: ['percent', 'процент', 'pct', '%', 'rate'],
    description: 'Percentage value (0-100)',
    format: '99.99%',
    dataType: 'Decimal(5,2)',
  },
  {
    patterns: ['sequence', 'seq', 'порядок', 'order', 'номер', 'row'],
    description: 'Sequential number for ordering',
    dataType: 'Integer',
  },
  
  // Documents
  {
    patterns: ['document', 'документ', 'doc'],
    description: 'Document reference or number',
    dataType: 'String(50)',
  },
  {
    patterns: ['reference', 'ref', 'ссылка', 'номер'],
    description: 'Reference number for cross-linking',
    dataType: 'String(50)',
  },
  {
    patterns: ['invoice', 'счет', 'инвойс'],
    description: 'Invoice number',
    dataType: 'String(20)',
  },
  {
    patterns: ['contract', 'договор', 'контракт'],
    description: 'Contract number or reference',
    dataType: 'String(50)',
  },
  {
    patterns: ['order', 'заказ', 'заявка'],
    description: 'Order or request number',
    dataType: 'String(20)',
  },
  
  // Descriptions and Notes
  {
    patterns: ['description', 'описание', 'desc', 'details'],
    description: 'Detailed text description',
    dataType: 'Text',
  },
  {
    patterns: ['comment', 'комментарий', 'note', 'примечание', 'remark', 'замечание'],
    description: 'Additional notes or comments',
    dataType: 'Text',
  },
  {
    patterns: ['reason', 'причина', 'основание'],
    description: 'Reason or justification text',
    dataType: 'String(500)',
  },
  {
    patterns: ['purpose', 'назначение', 'цель'],
    description: 'Purpose or payment description',
    dataType: 'String(210)',
  },
  
  // Organizations
  {
    patterns: ['company', 'компания', 'organization', 'организация', 'org'],
    description: 'Organization or company name',
    dataType: 'String(255)',
  },
  {
    patterns: ['branch', 'филиал', 'отделение', 'office'],
    description: 'Branch or office name/code',
    dataType: 'String(100)',
  },
  {
    patterns: ['department', 'отдел', 'подразделение', 'dept'],
    description: 'Department or division name',
    dataType: 'String(100)',
  },
  {
    patterns: ['employee', 'сотрудник', 'worker', 'user', 'пользователь'],
    description: 'Employee or user identifier',
    dataType: 'String(100)',
  },
  {
    patterns: ['client', 'клиент', 'customer', 'заказчик', 'counterparty', 'контрагент'],
    description: 'Client or counterparty identifier',
    dataType: 'String(255)',
  },
  
  // Technical
  {
    patterns: ['version', 'версия', 'ver'],
    description: 'Version number',
    format: 'X.Y.Z',
    dataType: 'String(20)',
  },
  {
    patterns: ['ip', 'ip_address'],
    description: 'IP address',
    format: 'XXX.XXX.XXX.XXX',
    dataType: 'String(45)',
  },
  {
    patterns: ['url', 'link', 'ссылка'],
    description: 'URL or web link',
    dataType: 'String(2000)',
  },
  {
    patterns: ['file', 'файл', 'filename', 'attachment'],
    description: 'File name or path',
    dataType: 'String(255)',
  },
];

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[_\-\s]+/g, '');
}

function matchesPattern(columnName: string, patterns: string[]): boolean {
  const normalized = normalizeText(columnName);
  return patterns.some(pattern => {
    const normalizedPattern = normalizeText(pattern);
    return normalized.includes(normalizedPattern) || 
           normalized === normalizedPattern ||
           normalized.startsWith(normalizedPattern) ||
           normalized.endsWith(normalizedPattern);
  });
}

function detectFromSample(sample: string): Partial<DescriptionTemplate> | null {
  if (!sample) return null;
  
  const trimmed = sample.trim();
  
  // Date patterns
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(trimmed)) {
    return { description: 'Date value', format: 'DD.MM.YYYY', dataType: 'Date' };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { description: 'Date value (ISO format)', format: 'YYYY-MM-DD', dataType: 'Date' };
  }
  if (/^\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    return { description: 'Date and time value', format: 'DD.MM.YYYY HH:MM:SS', dataType: 'DateTime' };
  }
  
  // Money/number patterns
  if (/^-?[\d\s,]+\.\d{2}$/.test(trimmed) || /^-?[\d\s]+,\d{2}$/.test(trimmed)) {
    return { description: 'Monetary amount', format: '999,999.99', dataType: 'Decimal(18,2)' };
  }
  if (/^-?\d+$/.test(trimmed)) {
    return { description: 'Integer value', dataType: 'Integer' };
  }
  if (/^-?\d+\.\d+$/.test(trimmed)) {
    return { description: 'Decimal value', dataType: 'Decimal' };
  }
  
  // Currency codes
  if (/^[A-Z]{3}$/.test(trimmed)) {
    return { description: 'Currency or country code (ISO)', format: 'XXX', dataType: 'String(3)' };
  }
  
  // Email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { description: 'Email address', format: 'user@domain.com', dataType: 'String(255)' };
  }
  
  // Phone
  if (/^[\+]?[\d\s\(\)\-]{10,}$/.test(trimmed)) {
    return { description: 'Phone number', dataType: 'String(20)' };
  }
  
  // UUID
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return { description: 'UUID identifier', format: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', dataType: 'String(36)' };
  }
  
  // Masked card
  if (/^\*{4}.*\d{4}$/.test(trimmed) || /^\d{4}\s?\*+\s?\d{4}$/.test(trimmed)) {
    return { description: 'Payment card number (masked)', format: '****-****-****-XXXX', dataType: 'String(19)' };
  }
  
  // Boolean-like
  if (/^(yes|no|да|нет|true|false|1|0)$/i.test(trimmed)) {
    return { description: 'Boolean flag', format: 'Yes/No', dataType: 'Boolean' };
  }
  
  return null;
}

export function generateColumnDescription(header: string, sample?: string): string {
  if (!header) return '';
  
  // Try to match by header name first
  for (const template of templates) {
    if (matchesPattern(header, template.patterns)) {
      let result = template.description;
      if (template.format) {
        result += `. Format: ${template.format}`;
      }
      if (template.dataType) {
        result += `. Data type: ${template.dataType}`;
      }
      return result;
    }
  }
  
  // If no pattern matched, try to detect from sample
  if (sample) {
    const detected = detectFromSample(sample);
    if (detected) {
      let result = detected.description || 'Data field';
      if (detected.format) {
        result += `. Format: ${detected.format}`;
      }
      if (detected.dataType) {
        result += `. Data type: ${detected.dataType}`;
      }
      return result;
    }
  }
  
  // Default fallback
  return `Data field for "${header}". Please provide details about source, format, and business meaning.`;
}

export function getAvailableTemplates(): { pattern: string; description: string }[] {
  return templates.map(t => ({
    pattern: t.patterns[0],
    description: t.description
  }));
}
