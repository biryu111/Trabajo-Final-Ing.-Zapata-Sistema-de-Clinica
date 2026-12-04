import { ConfigService } from '@nestjs/config';
import { ProveedorIA } from './proveedor-ia.interface';
import { OpenAiCompatAdapter } from './openai-compat.adapter';
import { AnthropicAdapter } from './anthropic.adapter';
import { MockProveedorIaAdapter } from './mock-proveedor-ia.adapter';

export function crearProveedorIA(configService: ConfigService): ProveedorIA {
  const provider = (
    configService.get<string>('AI_PROVIDER') ||
    process.env.AI_PROVIDER ||
    'openai-compat'
  )
    .toLowerCase()
    .trim();

  const apiKey = configService.get<string>('AI_API_KEY') || process.env.AI_API_KEY || '';
  const baseUrl = configService.get<string>('AI_BASE_URL') || process.env.AI_BASE_URL || '';
  const model = configService.get<string>('AI_MODEL') || process.env.AI_MODEL || '';
  const reasoningEffort =
    configService.get<string>('AI_REASONING_EFFORT') || process.env.AI_REASONING_EFFORT || '';
  const timeoutMs = Number(
    configService.get<string>('AI_TIMEOUT_MS') || process.env.AI_TIMEOUT_MS || 20000,
  );

  if (provider === 'mock') {
    return new MockProveedorIaAdapter();
  }

  if (provider === 'anthropic') {
    return new AnthropicAdapter({
      apiKey,
      model,
      timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 20000,
    });
  }

  return new OpenAiCompatAdapter({
    apiKey,
    baseUrl,
    model,
    reasoningEffort: reasoningEffort || undefined,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 20000,
  });
}
