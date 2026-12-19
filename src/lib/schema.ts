import { z } from 'zod';

export const TaskTypeEnum = z.enum([
  'chat',
  'classification',
  'summarisation',
  'code_generation',
  'rag_qa',
  'agentic',
]);

export const QualityReqEnum = z.enum([
  'must_stay_frontier',
  'good_enough',
  'cheapest_that_works',
]);

export const WorkloadLineSchema = z.object({
  id: z.string().default(() => crypto.randomUUID()),
  name: z.string().min(1).default('API Workload'),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string(),
  requestsPerMonth: z.number().int().min(1),
  avgInputTokens: z.number().int().min(1),
  avgOutputTokens: z.number().int().min(1),
  taskType: TaskTypeEnum,
  qualityRequirement: QualityReqEnum,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).optional(),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1),
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;
