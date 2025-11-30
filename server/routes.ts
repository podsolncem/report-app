import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableCell, TableRow, WidthType } from "docx";
import { readFile, writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";
import multer from "multer";
import archiver from "archiver";
import { createReadStream, createWriteStream } from "fs";
import { existsSync } from "fs";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
// Only initialize OpenAI if API key is provided
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// Configure multer for file uploads
const uploadsDir = join(process.cwd(), 'server', 'uploads');
const multerStorage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    try {
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }
      cb(null, uploadsDir);
    } catch (error) {
      cb(error as Error, uploadsDir);
    }
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: multerStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'application/pdf'
    ];
    if (allowedTypes.includes(file.mimetype) || 
        file.originalname.match(/\.(xlsx|xls|csv|pdf)$/)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel, CSV, and PDF files are allowed'));
    }
  }
});

// Helper function to generate markdown content for change request
function generateChangeRequestMarkdown(formData: any): string {
  let markdown = `# Change Request for Existing Report\n\n`;
  markdown += `**Generated on:** ${new Date().toLocaleDateString()}\n\n`;

  if (formData.reportCategory) {
    markdown += `## Report Context\n\n`;
    markdown += `- **Category:** ${formData.reportCategory}\n`;
    markdown += `- **Purpose:** ${formData.reportPurpose || 'N/A'}\n\n`;
  }

  if (formData.reportName) {
    markdown += `## Report Identification\n\n`;
    markdown += `- **Report Name:** ${formData.reportName}\n`;
    if (formData.currentVersionFile?.originalName) {
      markdown += `- **Current Version File:** ${formData.currentVersionFile.originalName}\n`;
    }
    markdown += `\n`;
  }

  if (formData.changeTypes || formData.changeDescription) {
    markdown += `## Change Description\n\n`;
    if (formData.changeTypes) {
      markdown += `**Change Types:**\n`;
      const types = Array.isArray(formData.changeTypes) ? formData.changeTypes : [formData.changeTypes];
      types.forEach((type: string) => {
        markdown += `- ${type}\n`;
      });
      markdown += `\n`;
    }
    if (formData.changeDescription) {
      markdown += `**Description:** ${formData.changeDescription}\n\n`;
    }
    if (formData.desiredOutputFile?.originalName) {
      markdown += `**Desired Output Example:** ${formData.desiredOutputFile.originalName}\n\n`;
    }
  }

  if (formData.fieldChanges) {
    const fc = formData.fieldChanges;
    
    // Check if there's any actual field changes data (using correct property names from frontend)
    const hasModified = fc.modifyFields && (Object.keys(fc.modifyFields.fields || {}).length > 0 || Object.keys(fc.modifyFields.inputs || {}).length > 0);
    const hasRemoved = fc.removeFields && ((fc.removeFields.fields && fc.removeFields.fields.length > 0) || (fc.removeFields.inputs && fc.removeFields.inputs.length > 0));
    const hasAdded = fc.addFields && fc.addFields.length > 0;
    
    // Only add section if there's actual content
    if (hasModified || hasRemoved || hasAdded) {
      markdown += `## Field Changes\n\n`;
    
      // Modified fields
      if (hasModified) {
        markdown += `### Modified Fields\n\n`;
        if (fc.modifyFields.fields) {
          Object.entries(fc.modifyFields.fields).forEach(([fieldId, newValue]: [string, any]) => {
            markdown += `- **${fieldId}**: ${newValue}\n`;
          });
        }
        if (fc.modifyFields.inputs) {
          Object.entries(fc.modifyFields.inputs).forEach(([inputId, newValue]: [string, any]) => {
            markdown += `- **${inputId}**: ${newValue}\n`;
          });
        }
        markdown += `\n`;
      }
    
      // Removed fields
      if (hasRemoved) {
        markdown += `### Removed Fields\n\n`;
        if (fc.removeFields.fields) {
          fc.removeFields.fields.forEach((fieldId: string) => {
            markdown += `- ${fieldId}\n`;
          });
        }
        if (fc.removeFields.inputs) {
          fc.removeFields.inputs.forEach((inputId: string) => {
            markdown += `- ${inputId}\n`;
          });
        }
        markdown += `\n`;
      }
    
      // Added fields
      if (hasAdded) {
        markdown += `### Added Fields\n\n`;
        fc.addFields.forEach((field: any) => {
          markdown += `- **${field.name}**`;
          if (field.description) markdown += `: ${field.description}`;
          markdown += `\n`;
        });
        markdown += `\n`;
      }
    }
  }

  if (formData.frequency || formData.outputFormat) {
    markdown += `## Report Parameters\n\n`;
    if (formData.frequency) markdown += `- **Frequency:** ${formData.frequency}\n`;
    if (formData.outputFormat) markdown += `- **Output Format:** ${formData.outputFormat}\n`;
    if (formData.deliveryChannel) {
      const channels = Array.isArray(formData.deliveryChannel) ? formData.deliveryChannel : [formData.deliveryChannel];
      markdown += `- **Delivery Channels:** ${channels.join(', ')}\n`;
    }
    if (formData.dataDepth) markdown += `- **Data Depth:** ${formData.dataDepth}\n`;
    if (formData.generationTime) markdown += `- **Generation Time:** ${formData.generationTime}\n`;
    markdown += `\n`;
  }

  if (formData.noDataBehavior || formData.largeDatasetBehavior) {
    markdown += `## Edge Cases and Limits\n\n`;
    if (formData.noDataBehavior) markdown += `- **No Data Behavior:** ${formData.noDataBehavior}\n`;
    if (formData.largeDatasetBehavior) markdown += `- **Large Dataset Behavior:** ${formData.largeDatasetBehavior}\n`;
    markdown += `\n`;
  }

  if (formData.responsibleName || formData.responsibleEmail) {
    markdown += `## Responsible Person\n\n`;
    if (formData.responsibleName) markdown += `- **Name:** ${formData.responsibleName}\n`;
    if (formData.responsibleEmail) markdown += `- **Email:** ${formData.responsibleEmail}\n`;
    markdown += `\n`;
  }

  if (formData.validationMethod) {
    markdown += `## Acceptance and Validation\n\n`;
    const methods = Array.isArray(formData.validationMethod) ? formData.validationMethod : [formData.validationMethod];
    markdown += `**Validation Methods:**\n`;
    methods.forEach((method: string) => {
      markdown += `- ${method}\n`;
    });
    markdown += `\n`;
  }

  return markdown;
}

// Helper function to generate DOCX document for change request
async function generateChangeRequestDocx(formData: any): Promise<Document> {
  const paragraphs: Paragraph[] = [
    new Paragraph({
      text: "Change Request for Existing Report",
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 300 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Generated on: ", bold: true }),
        new TextRun(new Date().toLocaleDateString()),
      ],
      spacing: { after: 300 },
    }),
  ];

  if (formData.reportCategory) {
    paragraphs.push(
      new Paragraph({
        text: "Report Context",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Category: ", bold: true }),
          new TextRun(formData.reportCategory),
        ],
        spacing: { after: 100 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Purpose: ", bold: true }),
          new TextRun(formData.reportPurpose || 'N/A'),
        ],
        spacing: { after: 200 },
      })
    );
  }

  if (formData.reportName) {
    paragraphs.push(
      new Paragraph({
        text: "Report Identification",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Report Name: ", bold: true }),
          new TextRun(formData.reportName),
        ],
        spacing: { after: 100 },
      })
    );
    if (formData.currentVersionFile?.originalName) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Current Version File: ", bold: true }),
            new TextRun(formData.currentVersionFile.originalName),
          ],
          spacing: { after: 200 },
        })
      );
    }
  }

  if (formData.changeTypes || formData.changeDescription) {
    paragraphs.push(
      new Paragraph({
        text: "Change Description",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    if (formData.changeTypes) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: "Change Types:", bold: true })],
          spacing: { after: 50 },
        })
      );
      const types = Array.isArray(formData.changeTypes) ? formData.changeTypes : [formData.changeTypes];
      types.forEach((type: string) => {
        paragraphs.push(
          new Paragraph({
            text: `• ${type}`,
            spacing: { after: 50 },
          })
        );
      });
    }

    if (formData.changeDescription) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Description: ", bold: true }),
            new TextRun(formData.changeDescription),
          ],
          spacing: { after: 200 },
        })
      );
    }
  }

  if (formData.fieldChanges) {
    const fc = formData.fieldChanges;
    
    // Check if there's any actual field changes data (using correct property names from frontend)
    const hasModified = fc.modifyFields && (Object.keys(fc.modifyFields.fields || {}).length > 0 || Object.keys(fc.modifyFields.inputs || {}).length > 0);
    const hasRemoved = fc.removeFields && ((fc.removeFields.fields && fc.removeFields.fields.length > 0) || (fc.removeFields.inputs && fc.removeFields.inputs.length > 0));
    const hasAdded = fc.addFields && fc.addFields.length > 0;
    
    // Only add section if there's actual content
    if (hasModified || hasRemoved || hasAdded) {
      paragraphs.push(
        new Paragraph({
          text: "Field Changes",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      );

      // Modified fields
      if (hasModified) {
        paragraphs.push(
          new Paragraph({
            text: "Modified Fields",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 100, after: 50 },
          })
        );
        
        if (fc.modifyFields.fields) {
          Object.entries(fc.modifyFields.fields).forEach(([fieldId, newValue]: [string, any]) => {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `${fieldId}: `, bold: true }),
                  new TextRun(String(newValue)),
                ],
                spacing: { after: 50 },
              })
            );
          });
        }
        
        if (fc.modifyFields.inputs) {
          Object.entries(fc.modifyFields.inputs).forEach(([inputId, newValue]: [string, any]) => {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `${inputId}: `, bold: true }),
                  new TextRun(String(newValue)),
                ],
                spacing: { after: 50 },
              })
            );
          });
        }
      }

      // Removed fields
      if (hasRemoved) {
        paragraphs.push(
          new Paragraph({
            text: "Removed Fields",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 100, after: 50 },
          })
        );
        
        if (fc.removeFields.fields) {
          fc.removeFields.fields.forEach((fieldId: string) => {
            paragraphs.push(
              new Paragraph({
                text: `• ${fieldId}`,
                spacing: { after: 50 },
              })
            );
          });
        }
        
        if (fc.removeFields.inputs) {
          fc.removeFields.inputs.forEach((inputId: string) => {
            paragraphs.push(
              new Paragraph({
                text: `• ${inputId}`,
                spacing: { after: 50 },
              })
            );
          });
        }
      }

      // Added fields
      if (hasAdded) {
        paragraphs.push(
          new Paragraph({
            text: "Added Fields",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 100, after: 50 },
          })
        );
        
        fc.addFields.forEach((field: any) => {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({ text: `• `, bold: false }),
                new TextRun({ text: field.name, bold: true }),
                ...(field.description ? [new TextRun(`: ${field.description}`)] : []),
              ],
              spacing: { after: 50 },
            })
          );
        });
      }
    }
  }

  if (formData.outputFormat || formData.deliveryChannel || formData.dataDepth || formData.generationTime) {
    paragraphs.push(
      new Paragraph({
        text: "Report Parameters",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    if (formData.outputFormat) {
      const formats = Array.isArray(formData.outputFormat) ? formData.outputFormat.join(', ') : formData.outputFormat;
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Output Format: ", bold: true }),
            new TextRun(formats),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (formData.deliveryChannel) {
      const channels = Array.isArray(formData.deliveryChannel) ? formData.deliveryChannel.join(', ') : formData.deliveryChannel;
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Delivery Channel: ", bold: true }),
            new TextRun(channels),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (formData.dataDepth) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Data Depth: ", bold: true }),
            new TextRun(formData.dataDepth),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (formData.generationTime) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Allowed Generation Time: ", bold: true }),
            new TextRun(formData.generationTime),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  if (formData.noDataBehavior || formData.largeDatasetBehavior) {
    paragraphs.push(
      new Paragraph({
        text: "Edge Cases",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    if (formData.noDataBehavior) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "If No Data Found: ", bold: true }),
            new TextRun(formData.noDataBehavior),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (formData.largeDatasetBehavior) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "If Dataset Too Large: ", bold: true }),
            new TextRun(formData.largeDatasetBehavior),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  if (formData.newLayoutNeeded) {
    paragraphs.push(
      new Paragraph({
        text: "Layout Changes",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        text: "New layout design required",
        spacing: { after: 100 },
      })
    );

    if (formData.desiredOutputFile?.originalName) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Desired Output Example: ", bold: true }),
            new TextRun(formData.desiredOutputFile.originalName),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  if (formData.responsibleName || formData.responsibleEmail) {
    paragraphs.push(
      new Paragraph({
        text: "Responsible Person",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    if (formData.responsibleName) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Name: ", bold: true }),
            new TextRun(formData.responsibleName),
          ],
          spacing: { after: 100 },
        })
      );
    }

    if (formData.responsibleEmail) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Email: ", bold: true }),
            new TextRun(formData.responsibleEmail),
          ],
          spacing: { after: 200 },
        })
      );
    }
  }

  if (formData.validationMethod) {
    paragraphs.push(
      new Paragraph({
        text: "Acceptance Criteria",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    const methods = Array.isArray(formData.validationMethod) ? formData.validationMethod : [formData.validationMethod];
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: "Validation Methods:", bold: true })],
        spacing: { after: 50 },
      })
    );
    
    methods.forEach((method: string) => {
      paragraphs.push(
        new Paragraph({
          text: `• ${method}`,
          spacing: { after: 50 },
        })
      );
    });
  }

  return new Document({
    sections: [{ properties: {}, children: paragraphs }],
  });
}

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

  // AI Text Generation endpoint for column descriptions and other text
  app.post('/api/ai/generate-text', async (req, res) => {
    try {
      const { prompt, maxTokens = 150 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }
      
      // If OpenAI is not configured, return a fallback response
      if (!openai) {
        return res.json({ 
          text: "AI generation is not available. Please add your OPENAI_API_KEY to enable this feature." 
        });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a technical writer helping to create clear, concise descriptions for report columns and fields. Keep responses brief (1-2 sentences) and professional."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: maxTokens,
        temperature: 0.7,
      });

      const text = response.choices[0].message.content?.trim() || '';
      res.json({ text });
    } catch (error) {
      console.error('AI Text Generation error:', error);
      res.status(500).json({ error: 'Failed to generate text', text: '' });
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

  // File upload endpoint
  app.post('/api/upload-file', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }
      res.json({
        success: true,
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size
      });
    } catch (error) {
      console.error('File upload error:', error);
      res.status(500).json({ error: 'Failed to upload file' });
    }
  });

  // Generate Change Request Bundle endpoint
  app.post('/api/generate-change-request-bundle', async (req, res) => {
    try {
      const formData = req.body;
      
      // Generate random 4-character ID
      const randomId = Math.random().toString(36).substring(2, 6);
      const date = new Date().toISOString().split('T')[0];
      const zipFilename = `${randomId}_ChangeRequest_${date}.zip`;
      const zipPath = join(uploadsDir, zipFilename);

      // Generate markdown content
      const markdownContent = generateChangeRequestMarkdown(formData);
      const mdFilename = `${randomId}_ChangeRequest_${date}.md`;
      const mdPath = join(uploadsDir, mdFilename);
      await writeFile(mdPath, markdownContent);

      // Generate DOCX from markdown
      const docxDoc = await generateChangeRequestDocx(formData);
      const docxBuffer = await Packer.toBuffer(docxDoc);
      const docxFilename = `${randomId}_ChangeRequest_${date}.docx`;
      const docxPath = join(uploadsDir, docxFilename);
      await writeFile(docxPath, docxBuffer);

      // Create ZIP archive
      const output = createWriteStream(zipPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      archive.pipe(output);

      // Add DOCX file
      archive.file(docxPath, { name: docxFilename });

      // Add markdown file
      archive.file(mdPath, { name: mdFilename });

      // Add configuration JSON
      const configFilename = `${randomId}_ChangeRequest_Config_${date}.json`;
      archive.append(JSON.stringify(formData, null, 2), { name: configFilename });

      // Add uploaded files if any
      const uploadedFiles: string[] = [];
      if (formData.currentVersionFile?.path && existsSync(formData.currentVersionFile.path)) {
        uploadedFiles.push(formData.currentVersionFile.path);
        archive.file(formData.currentVersionFile.path, { 
          name: `current_version_${formData.currentVersionFile.originalName || 'file'}` 
        });
      }
      if (formData.desiredOutputFile?.path && existsSync(formData.desiredOutputFile.path)) {
        uploadedFiles.push(formData.desiredOutputFile.path);
        archive.file(formData.desiredOutputFile.path, { 
          name: `desired_output_${formData.desiredOutputFile.originalName || 'file'}` 
        });
      }

      await archive.finalize();

      // Wait for ZIP to be written
      await new Promise((resolve, reject) => {
        output.on('close', resolve);
        output.on('error', reject);
      });

      // Send ZIP file
      res.download(zipPath, zipFilename, async (err) => {
        // Clean up temporary files
        try {
          await unlink(mdPath);
          await unlink(docxPath);
          await unlink(zipPath);
          for (const filePath of uploadedFiles) {
            if (existsSync(filePath)) {
              await unlink(filePath);
            }
          }
        } catch (cleanupError) {
          console.error('Cleanup error:', cleanupError);
        }

        if (err) {
          console.error('Download error:', err);
          res.status(500).json({ error: 'Failed to download bundle' });
        }
      });
    } catch (error) {
      console.error('Bundle generation error:', error);
      res.status(500).json({ error: 'Failed to generate change request bundle' });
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
