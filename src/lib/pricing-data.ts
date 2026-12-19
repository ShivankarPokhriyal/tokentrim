export interface ModelSpec {
  id: string;
  provider: 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'groq';
  name: string;
  tier: 'frontier' | 'mid' | 'small';
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number;
  supportsBatch: boolean;
  strongTasks: string[];
}

export const MODELS: ModelSpec[] = [
  { id: 'gpt-4o', provider: 'openai', name: 'GPT-4o', tier: 'frontier', inputPer1M: 2.50, outputPer1M: 10.00, cacheReadPer1M: 1.25, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa', 'agentic'] },
  { id: 'gpt-4o-mini', provider: 'openai', name: 'GPT-4o mini', tier: 'mid', inputPer1M: 0.15, outputPer1M: 0.60, cacheReadPer1M: 0.075, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'rag_qa'] },
  { id: 'gpt-3.5-turbo', provider: 'openai', name: 'GPT-3.5 Turbo', tier: 'small', inputPer1M: 0.50, outputPer1M: 1.50, cacheReadPer1M: 0.50, supportsBatch: true, strongTasks: ['classification'] },

  { id: 'claude-3-5-sonnet', provider: 'anthropic', name: 'Claude 3.5 Sonnet', tier: 'frontier', inputPer1M: 3.00, outputPer1M: 15.00, cacheReadPer1M: 0.30, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa', 'agentic'] },
  { id: 'claude-3-5-haiku', provider: 'anthropic', name: 'Claude 3.5 Haiku', tier: 'mid', inputPer1M: 0.80, outputPer1M: 4.00, cacheReadPer1M: 0.08, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'rag_qa'] },
  { id: 'claude-3-haiku', provider: 'anthropic', name: 'Claude 3 Haiku', tier: 'small', inputPer1M: 0.25, outputPer1M: 1.25, cacheReadPer1M: 0.03, supportsBatch: true, strongTasks: ['classification', 'summarisation'] },

  { id: 'gemini-1.5-pro', provider: 'google', name: 'Gemini 1.5 Pro', tier: 'frontier', inputPer1M: 1.25, outputPer1M: 5.00, cacheReadPer1M: 0.31, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa', 'agentic'] },
  { id: 'gemini-2.0-flash', provider: 'google', name: 'Gemini 2.0 Flash', tier: 'mid', inputPer1M: 0.10, outputPer1M: 0.40, cacheReadPer1M: 0.025, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa'] },
  { id: 'gemini-1.5-flash-8b', provider: 'google', name: 'Gemini 1.5 Flash-8B', tier: 'small', inputPer1M: 0.0375, outputPer1M: 0.15, cacheReadPer1M: 0.01, supportsBatch: true, strongTasks: ['classification', 'summarisation'] },

  { id: 'deepseek-reasoner', provider: 'deepseek', name: 'DeepSeek R1', tier: 'frontier', inputPer1M: 0.55, outputPer1M: 2.19, cacheReadPer1M: 0.14, supportsBatch: false, strongTasks: ['code_generation', 'agentic', 'rag_qa'] },
  { id: 'deepseek-chat', provider: 'deepseek', name: 'DeepSeek V3', tier: 'mid', inputPer1M: 0.27, outputPer1M: 1.10, cacheReadPer1M: 0.07, supportsBatch: false, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa'] },
  { id: 'deepseek-lite', provider: 'deepseek', name: 'DeepSeek Lite', tier: 'small', inputPer1M: 0.10, outputPer1M: 0.20, cacheReadPer1M: 0.025, supportsBatch: false, strongTasks: ['classification'] },

  { id: 'mistral-large', provider: 'mistral', name: 'Mistral Large', tier: 'frontier', inputPer1M: 2.00, outputPer1M: 6.00, cacheReadPer1M: 2.00, supportsBatch: true, strongTasks: ['chat', 'code_generation', 'rag_qa', 'agentic'] },
  { id: 'mistral-small', provider: 'mistral', name: 'Mistral Small', tier: 'mid', inputPer1M: 0.20, outputPer1M: 0.60, cacheReadPer1M: 0.20, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation'] },
  { id: 'ministral-8b', provider: 'mistral', name: 'Ministral 8B', tier: 'small', inputPer1M: 0.10, outputPer1M: 0.10, cacheReadPer1M: 0.10, supportsBatch: true, strongTasks: ['classification'] },

  { id: 'llama-3.3-70b', provider: 'groq', name: 'Llama 3.3 70B (Groq)', tier: 'frontier', inputPer1M: 0.59, outputPer1M: 0.79, cacheReadPer1M: 0.59, supportsBatch: true, strongTasks: ['chat', 'classification', 'summarisation', 'code_generation', 'rag_qa'] },
  { id: 'llama-3.1-8b', provider: 'groq', name: 'Llama 3.1 8B (Groq)', tier: 'mid', inputPer1M: 0.05, outputPer1M: 0.08, cacheReadPer1M: 0.05, supportsBatch: true, strongTasks: ['classification', 'summarisation', 'chat'] },
  { id: 'gemma2-9b', provider: 'groq', name: 'Gemma 2 9B (Groq)', tier: 'small', inputPer1M: 0.20, outputPer1M: 0.20, cacheReadPer1M: 0.20, supportsBatch: false, strongTasks: ['classification'] },
];
