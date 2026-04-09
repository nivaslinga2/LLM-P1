import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req) {
  const { messages, complexity, modelId } = await req.json();

  let model;
  if (modelId === 'gemini-1.5-flash') {
    model = google('gemini-1.5-flash');
  } else {
    const modelMap = {
      'gpt-5-mini': 'gpt-4o-mini',
      'gpt-5': 'gpt-4o',
      'gpt-5.4': 'gpt-4o',
    };
    model = openai(modelMap[modelId] || 'gpt-4o-mini');
  }

  let systemPrompt = "You are a helpful assistant that explains complex topics simply.";
  
  if (complexity === 'eli5') {
    systemPrompt = "Explain the topic like I am a 5 year old child. Use simple words, analogies, and keep it very easy to understand. Avoid jargon.";
  } else if (complexity === 'high-school') {
    systemPrompt = "Explain the topic to a high school student. Use clear language and basic concepts, but provide more depth than a child's explanation.";
  } else if (complexity === 'college') {
    systemPrompt = "Explain the topic to a college student. Use academic language where appropriate but ensure the core concepts are explained clearly.";
  } else if (complexity === 'expert') {
    systemPrompt = "Explain the topic to an expert in the field. Use technical jargon, advanced concepts, and assume a high level of prior knowledge.";
  }

  const result = streamText({
    model: model,
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
