import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableCell, TableRow, WidthType } from "docx";
import { readFile } from "fs/promises";
import { join } from "path";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
// Only initialize OpenAI if API key is provided
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Analysis endpoint for report consultation
  app.post('/api/ai/analyze-report', async (req, res) => {
    try {
      // If OpenAI is not configured, return empty questions array
      if (!openai) {
        return res.json({ questions: [] });
      }

      const consultationData = req.body;
      
      // Build a comprehensive summary for AI analysis
      const summary = `
Report Analysis Request:
- Type: ${consultationData.reportType}
- Title: ${consultationData.reportTitle}
- Purpose: ${consultationData.reportPurpose || 'Not specified'}
- Workstations: ${consultationData.workstations?.join(', ') || 'None'}
- Output Formats: ${consultationData.outputFormats?.join(', ') || 'None'}
- Data Sources: ${consultationData.dataSources || 'Not specified'}
- Parameters: ${consultationData.parameters || 'Not specified'}

Layout Elements:
${consultationData.layoutElements?.map((el: any) => `
- ${el.label} (${el.type})${el.chartType ? `, Chart: ${el.chartType}` : ''}
  Fields: ${el.fields?.length ? el.fields.map((f: any) => 
    `${f.name} (${f.dataType})${f.source ? ' from ' + f.source : ''}${f.formula ? ' formula: ' + f.formula : ''}`
  ).join(', ') : 'None'}
`).join('') || 'No layout elements defined'}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are an expert in creating technical specifications for reports. Analyze the provided report information and identify which critically important details are missing to create a complete technical specification for a developer.

Ask only the most important questions that are necessary for:
1. Clarifying business logic and calculation rules
2. Determining data sources and their relationships
3. Understanding formatting and presentation details
4. Understanding performance requirements and limitations

Respond with a JSON array of strings (questions) in the format: { "questions": ["question 1", "question 2", ...] }
Ask 2 to 5 questions. If the information is sufficient, return an empty array.`
          },
          {
            role: "user",
            content: summary
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"questions":[]}');
      res.json(result);
    } catch (error) {
      console.error('AI Analysis error:', error);
      res.status(500).json({ error: 'Failed to analyze report', questions: [] });
    }
  });

  // Modify Report Config endpoint
  app.get('/api/modify-report-config', async (_req, res) => {
    try {
      const configPath = join(process.cwd(), 'shared', 'modifyReportConfig.json');
      const configData = await readFile(configPath, 'utf-8');
      const config = JSON.parse(configData);
      res.json(config);
    } catch (error) {
      console.error('Error loading modify report config:', error);
      res.status(500).json({ error: 'Failed to load configuration' });
    }
  });

  // Existing Reports endpoint
  app.get('/api/existing-reports', async (_req, res) => {
    try {
      // Mock data for existing reports
      const existingReports = [
        {
          id: 'rpt-001',
          name: 'Detailed transaction report',
          workplaces: ['NYC Headquarters', 'LA Office']
        },
        {
          id: 'rpt-002',
          name: 'Employee expense report',
          workplaces: ['Chicago Branch', 'Miami Office']
        },
        {
          id: 'rpt-003',
          name: 'Monthly sales summary',
          workplaces: ['All Locations']
        }
      ];
      res.json(existingReports);
    } catch (error) {
      console.error('Error loading existing reports:', error);
      res.status(500).json({ error: 'Failed to load existing reports' });
    }
  });

  // DOCX generation endpoint
  app.post('/api/generate-specification', async (req, res) => {
    try {
      const {
        reportTitle,
        reportType,
        reportPurpose,
        workstations,
        outputFormats,
        dataSources,
        parameters,
        layoutElements,
        aiQuestions
      } = req.body;

      // Create document sections
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            // Title
            new Paragraph({
              text: "Report Technical Specification",
              heading: HeadingLevel.TITLE,
              spacing: { after: 400 },
            }),
            
            // Report Details Section
            new Paragraph({
              text: "Report Details",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 300, after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Title: ", bold: true }),
                new TextRun(reportTitle || "Not specified"),
              ],
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Type: ", bold: true }),
                new TextRun(reportType === 'new' ? 'New Report' : 'Modification'),
              ],
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Purpose: ", bold: true }),
                new TextRun(reportPurpose || "Not specified"),
              ],
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Output Formats: ", bold: true }),
                new TextRun(outputFormats?.join(', ') || "Not specified"),
              ],
              spacing: { after: 200 },
            }),

            // Workstations Section
            new Paragraph({
              text: "Available Workstations",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 300, after: 200 },
            }),
            new Paragraph({
              text: workstations?.join(', ') || "Not specified",
              spacing: { after: 200 },
            }),

            // Data Sources & Parameters Section
            new Paragraph({
              text: "Data Sources & Parameters",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 300, after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Data Sources: ", bold: true }),
                new TextRun(dataSources || "Not specified"),
              ],
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Parameters: ", bold: true }),
                new TextRun(parameters || "Not specified"),
              ],
              spacing: { after: 200 },
            }),

            // Layout Elements Section
            new Paragraph({
              text: "Layout Elements",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 300, after: 200 },
            }),
            ...(layoutElements || []).flatMap((element: any) => [
              new Paragraph({
                text: `${element.label} (${element.type})`,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 200, after: 100 },
              }),
              ...(element.chartType ? [
                new Paragraph({
                  children: [
                    new TextRun({ text: "Chart Type: ", bold: true }),
                    new TextRun(element.chartType),
                  ],
                  spacing: { after: 100 },
                })
              ] : []),
              ...(element.type === 'table' && element.tableStructure ? [
                new Paragraph({
                  text: "Table Structure (Text Description):",
                  heading: HeadingLevel.HEADING_3,
                  spacing: { before: 100, after: 100 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: `Size: ${element.tableStructure.rows} rows × ${element.tableStructure.cols} columns`, bold: true }),
                  ],
                  spacing: { after: 100 },
                }),
                ...(element.tableStructure.cells && element.tableStructure.cells.length > 0 
                  ? element.tableStructure.cells
                      .filter((cell: any) => cell.content || cell.rowspan > 1 || cell.colspan > 1)
                      .flatMap((cell: any) => [
                        new Paragraph({
                          children: [
                            new TextRun({ text: `Cell [R${cell.row}C${cell.col}]: `, bold: true }),
                            new TextRun(`"${cell.content || '(empty)'}" `),
                            ...(cell.rowspan > 1 || cell.colspan > 1 ? [
                              new TextRun({ text: `(rowspan=${cell.rowspan}, colspan=${cell.colspan})`, italics: true })
                            ] : []),
                            ...(cell.bgColor ? [
                              new TextRun({ text: ` | Color: ${cell.bgColor}`, italics: true })
                            ] : []),
                            ...(cell.type !== 'data' ? [
                              new TextRun({ text: ` | Type: ${cell.type}`, italics: true })
                            ] : []),
                          ],
                          spacing: { after: 50 },
                        })
                      ])
                  : [
                    new Paragraph({
                      text: "Empty table structure",
                      spacing: { after: 50 },
                    })
                  ]
                ),
                new Paragraph({
                  text: "Visual Table Preview:",
                  heading: HeadingLevel.HEADING_3,
                  spacing: { before: 200, after: 100 },
                }),
                new Table({
                  rows: Array.from({ length: element.tableStructure.rows }).map((_, rowIndex) => {
                    const rowCells: TableCell[] = [];
                    
                    for (let colIndex = 0; colIndex < element.tableStructure.cols; colIndex++) {
                      const cellAtPosition = element.tableStructure.cells.find((c: any) => 
                        rowIndex >= c.row && 
                        rowIndex < c.row + (c.rowspan || 1) &&
                        colIndex >= c.col && 
                        colIndex < c.col + (c.colspan || 1)
                      );
                      
                      if (!cellAtPosition || cellAtPosition.row !== rowIndex || cellAtPosition.col !== colIndex) {
                        continue;
                      }

                      rowCells.push(
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [
                                new TextRun({
                                  text: cellAtPosition.content || `R${rowIndex}C${colIndex}`,
                                  bold: cellAtPosition.type === 'header'
                                })
                              ]
                            })
                          ],
                          rowSpan: cellAtPosition.rowspan || 1,
                          columnSpan: cellAtPosition.colspan || 1,
                          shading: cellAtPosition.bgColor ? {
                            fill: cellAtPosition.bgColor.replace('#', ''),
                            type: 'clear'
                          } : undefined,
                          width: {
                            size: 100 / element.tableStructure.cols,
                            type: WidthType.PERCENTAGE
                          }
                        })
                      );
                    }
                    
                    return new TableRow({ children: rowCells });
                  }),
                  width: {
                    size: 100,
                    type: WidthType.PERCENTAGE
                  }
                }),
                new Paragraph({
                  text: "",
                  spacing: { after: 100 },
                }),
              ] : []),
              ...(element.fields && element.fields.length > 0 ? 
                element.fields.flatMap((field: any) => [
                  new Paragraph({
                    children: [
                      new TextRun({ text: `• ${field.name}`, bold: true }),
                      new TextRun(` (${field.dataType})`),
                    ],
                    spacing: { after: 50 },
                  }),
                  ...(field.source ? [
                    new Paragraph({
                      children: [
                        new TextRun({ text: "  Source: " }),
                        new TextRun({ text: field.source, italics: true }),
                      ],
                      spacing: { after: 50 },
                    })
                  ] : []),
                  ...(field.formula ? [
                    new Paragraph({
                      children: [
                        new TextRun({ text: "  Formula: " }),
                        new TextRun({ text: field.formula, italics: true }),
                      ],
                      spacing: { after: 50 },
                    })
                  ] : []),
                  ...(field.description ? [
                    new Paragraph({
                      children: [
                        new TextRun({ text: "  Description: " }),
                        new TextRun(field.description),
                      ],
                      spacing: { after: 100 },
                    })
                  ] : []),
                ])
              : [
                new Paragraph({
                  text: "No fields defined",
                  spacing: { after: 100 },
                })
              ]),
            ]),

            // AI Q&A Section (if questions were answered)
            ...(aiQuestions && aiQuestions.some((q: any) => q.answer?.trim()) ? [
              new Paragraph({
                text: "AI Analysis & Clarifications",
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 300, after: 200 },
              }),
              ...aiQuestions
                .filter((q: any) => q.answer?.trim())
                .flatMap((q: any) => [
                  new Paragraph({
                    children: [
                      new TextRun({ text: "Q: ", bold: true }),
                      new TextRun(q.question),
                    ],
                    spacing: { after: 100 },
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({ text: "A: ", bold: true }),
                      new TextRun(q.answer),
                    ],
                    spacing: { after: 200 },
                  }),
                ])
            ] : []),
          ],
        }],
      });

      // Generate buffer
      const buffer = await Packer.toBuffer(doc);
      
      // Set headers for download with properly encoded filename
      const safeTitle = reportTitle || 'specification';
      // Create ASCII-safe filename (remove all non-ASCII and special chars)
      const asciiFilename = safeTitle
        .replace(/[^\x00-\x7F]/g, '') // Remove non-ASCII
        .replace(/[^\w\s-]/g, '')      // Remove special chars except spaces and hyphens
        .replace(/\s+/g, '_')          // Replace spaces with underscores
        .trim() || 'specification';    // Fallback if empty
      
      // URL-encode the original title for UTF-8 filename
      const encodedFilename = encodeURIComponent(safeTitle);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${asciiFilename}.docx"; filename*=UTF-8''${encodedFilename}.docx`);
      res.send(buffer);
    } catch (error) {
      console.error('DOCX generation error:', error);
      res.status(500).json({ error: 'Failed to generate specification document' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
