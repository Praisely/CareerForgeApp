import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface CandidateSummary {
  professionalSummary: string;
  strengths: string[];
  risks: string[];
  careerGoalAlignment: string;
}

export async function generateCandidateSummary(data: {
  name: string;
  currentJobTitle: string;
  yearsOfExperience: number;
  careerGoal: string;
  cvText?: string;
}): Promise<CandidateSummary> {
  const prompt = `You are a senior career specialist. Analyse this candidate and provide a structured assessment.

Candidate: ${data.name}
Current Role: ${data.currentJobTitle}
Years of Experience: ${data.yearsOfExperience}
Career Goal: ${data.careerGoal}
${data.cvText ? `CV Summary: ${data.cvText.slice(0, 2000)}` : ""}

Respond with valid JSON matching this shape:
{
  "professionalSummary": "2-3 sentence summary",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "risks": ["risk 1", "risk 2"],
  "careerGoalAlignment": "Assessment of how well their background aligns with their stated career goal"
}`;

  const response = await openai.chat.completions.create({
    model: "claude-sonnet-4-6",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content ?? "{}");
}

export interface JobAssessmentResult {
  overallScore: number;
  skillsMatch: number;
  experienceMatch: number;
  certificationsMatch: number;
  roleAlignment: number;
  industryAlignment: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

export async function assessJobFit(data: {
  candidateProfile: Record<string, unknown>;
  jobDescription: string;
  jobTitle: string;
}): Promise<JobAssessmentResult> {
  const prompt = `You are a career intelligence engine. Assess how well this candidate fits the job.

Candidate Profile:
${JSON.stringify(data.candidateProfile, null, 2)}

Job Title: ${data.jobTitle}
Job Description:
${data.jobDescription.slice(0, 3000)}

Respond with valid JSON:
{
  "overallScore": 0-100,
  "skillsMatch": 0-100,
  "experienceMatch": 0-100,
  "certificationsMatch": 0-100,
  "roleAlignment": 0-100,
  "industryAlignment": 0-100,
  "strengths": ["..."],
  "gaps": ["..."],
  "recommendations": ["..."]
}`;

  const response = await openai.chat.completions.create({
    model: "claude-sonnet-4-6",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content ?? "{}");
}
