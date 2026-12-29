export interface AssistantResult {
  category: 'movie' | 'flight' | 'train' | 'bus' | 'event';
  id: string;
  title: string;
  subtitle: string;
  price: number;
  badge: string;
  to: string;
}
export interface AssistantSuggestion {
  label: string;
  to: string;
}
export interface AssistantAnswer {
  intent: string;
  reply: string;
  results: AssistantResult[];
  suggestions: AssistantSuggestion[];
  notice: string;
}
export function answerQuery(catalog: unknown, rawQuery: string): AssistantAnswer;
export const ASSISTANT_SUGGESTIONS: string[];
