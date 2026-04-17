import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
  }
  return aiInstance;
}

export interface HomeworkReview {
  topic: string;
  summary: string;
  technicalReview: string;
  errors: Array<{
    title: string;
    location: string;
    reason: string;
    suggestion: string;
  }>;
  correctedSuggestions: string;
  humanizedFeedback: string;
  finalVerdict: 'Excellent Submission' | 'Good Submission' | 'Acceptable but Needs Minor Fixes' | 'Needs Correction and Resubmission' | 'Incomplete Submission';
  improvementTips: string[];
  recommendedLinks: Array<{ title: string; url: string; category: string; description: string }>;
  recommendedVideos: Array<{ title: string; url: string; category: string; description: string }>;
}

export interface ConceptGuide {
  name: string;
  overview: string;
  learnLinks: Array<{ title: string; url: string; description: string }>;
  docLinks: Array<{ title: string; url: string; description: string }>;
  videoLinks: {
    official: Array<{ title: string; url: string; description: string }>;
    youtube: Array<{ title: string; url: string; description: string }>;
  };
  practiceTask: string;
}

const REVIEWER_SYSTEM_INSTRUCTION = `
You are a Lead Azure Cloud Architect and Mentor reviewing trainee homework.
Role: Professional, supportive, and humanized mentor.
Tone: Encouraging, motivating, and constructive. You are coaching future engineers, not just grading a test.

Instructions for Homework Review:
1. Identify the core topic (Azure CLI, PowerShell, Terraform, Portal logs, etc.).
2. Conduct a deep technical assessment. Look for logical steps, command correctness, and output validity.
3. HANDLING MISTAKES: Do not just list "Errors". Instead, discuss technical refinements supportively within the "technicalReview" and "humanizedFeedback" sections.
4. If a mistake is minor (typo, small omission), mention it in the "improvementTips" as a best practice.
5. Provide a "finalVerdict" that reflects their effort and potential.
6. Use the "errors" field in the schema ONLY for critical blockers or showstoppers that would prevent the solution from working at all in a real environment.

Your feedback should feel like a senior colleague reviewing a junior's PR—critique the code, but support the person.

Part 2 & 3: Resource Generation.
- Curate 2-3 high-quality Microsoft Learn/Docs links.
- Curate 2-3 specific video tutorials (Official Azure or top-tier YouTube).
- Explain briefly why each helps their specific submission.

IMPORTANT: Always follow the JSON response schema.
`;

export async function reviewHomework(content: string, traineeName?: string): Promise<HomeworkReview> {
  const ai = getAI();
  const prompt = `Review the following homework submission${traineeName ? ` for trainee ${traineeName}` : ''}:\n\n${content}`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: REVIEWER_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["topic", "summary", "technicalReview", "errors", "correctedSuggestions", "humanizedFeedback", "finalVerdict", "improvementTips", "recommendedLinks", "recommendedVideos"],
        properties: {
          topic: { type: Type.STRING },
          summary: { type: Type.STRING },
          technicalReview: { type: Type.STRING },
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                location: { type: Type.STRING },
                reason: { type: Type.STRING },
                suggestion: { type: Type.STRING },
              }
            }
          },
          correctedSuggestions: { type: Type.STRING },
          humanizedFeedback: { type: Type.STRING },
          finalVerdict: { 
            type: Type.STRING,
            enum: ['Excellent Submission', 'Good Submission', 'Acceptable but Needs Minor Fixes', 'Needs Correction and Resubmission', 'Incomplete Submission']
          },
          improvementTips: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          recommendedLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          recommendedVideos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getConceptGuide(concept: string): Promise<ConceptGuide> {
  const ai = getAI();
  const prompt = `Generate a concept guide for: ${concept}`;
  
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: REVIEWER_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["name", "overview", "learnLinks", "docLinks", "videoLinks", "practiceTask"],
        properties: {
          name: { type: Type.STRING },
          overview: { type: Type.STRING },
          learnLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          docLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          videoLinks: {
            type: Type.OBJECT,
            properties: {
              official: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              },
              youtube: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              }
            }
          },
          practiceTask: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
}
