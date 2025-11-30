import { GoogleGenAI, Type } from "@google/genai";
import { Subject, StudyType, PlannerItem, SubjectColor } from '../types';

// Use the API key from environment variables
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateStudyPlan = async (
  subjects: Subject[],
  hoursPerDay: number,
  focusArea: string
): Promise<PlannerItem[]> => {
  if (!apiKey) {
    console.error("API Key missing");
    return [];
  }

  const model = "gemini-2.5-flash";
  
  const subjectsList = subjects.map(s => s.name).join(", ");
  
  const prompt = `
    Crie um plano de estudos semanal para um concurseiro focado em: ${focusArea}.
    Matérias disponíveis: ${subjectsList}.
    Disponibilidade diária: ${hoursPerDay} horas.
    
    Distribua as sessões ao longo da semana (Domingo a Sábado).
    Para cada sessão, defina um tópico específico realista, um tipo de estudo (Teoria, Exercício, ou Revisão) e a duração em minutos.
    Retorne APENAS um JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dayIndex: { type: Type.INTEGER, description: "0 for Sunday, 6 for Saturday" },
              subjectName: { type: Type.STRING, description: "Must match one of the provided subjects exactly" },
              topic: { type: Type.STRING },
              description: { type: Type.STRING, description: "Short details about what to study" },
              type: { type: Type.STRING, enum: ["Teoria", "Exercício", "Revisão"] },
              durationMinutes: { type: Type.INTEGER }
            },
            required: ["dayIndex", "subjectName", "topic", "type", "durationMinutes"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");

    // Map the AI response back to our internal structure using IDs
    const plannerItems: PlannerItem[] = rawData.map((item: any) => {
      const subject = subjects.find(s => s.name.toLowerCase() === item.subjectName.toLowerCase()) || subjects[0];
      
      let studyType = StudyType.THEORY;
      if (item.type === 'Exercício') studyType = StudyType.EXERCISE;
      if (item.type === 'Revisão') studyType = StudyType.REVISION;

      return {
        id: crypto.randomUUID(),
        dayIndex: item.dayIndex,
        subjectId: subject.id,
        topic: item.topic,
        description: item.description || item.topic,
        type: studyType,
        durationMinutes: item.durationMinutes,
        completed: false
      };
    });

    return plannerItems;

  } catch (error) {
    console.error("Error generating plan:", error);
    return [];
  }
};
