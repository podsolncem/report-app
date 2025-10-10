import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Analysis endpoint for report consultation
  app.post('/api/ai/analyze-report', async (req, res) => {
    try {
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
            content: `Ты - эксперт по созданию технических заданий для отчетов. Проанализируй предоставленную информацию о отчете и определи, какие критически важные детали отсутствуют для создания полного технического задания для разработчика. 
            
Задавай только самые важные вопросы, которые необходимы для:
1. Уточнения бизнес-логики и правил расчета
2. Определения источников данных и их связей
3. Выяснения деталей форматирования и представления
4. Понимания требований к производительности и ограничениям

Отвечай JSON массивом строк (вопросов) в формате: { "questions": ["вопрос 1", "вопрос 2", ...] }
Задавай от 2 до 5 вопросов. Если информации достаточно, верни пустой массив.`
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

  const httpServer = createServer(app);

  return httpServer;
}
