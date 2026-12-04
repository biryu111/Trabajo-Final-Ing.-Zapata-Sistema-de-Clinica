import { Logger } from '@nestjs/common';
import { ChatParams, ChatResponse, ProveedorIA } from './proveedor-ia.interface';

export interface AnthropicConfig {
  apiKey?: string;
  model?: string;
  timeoutMs: number;
}

/**
 * Adaptador para la API de mensajes de Anthropic.
 * Nunca fija nombres de modelos en código; todo proviene del entorno.
 */
export class AnthropicAdapter implements ProveedorIA {
  private readonly logger = new Logger(AnthropicAdapter.name);

  constructor(private readonly config: AnthropicConfig) {}

  isConfigured(): boolean {
    return Boolean(this.config.apiKey && this.config.model);
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    if (!this.isConfigured()) {
      throw new Error('Proveedor IA (anthropic) no configurado');
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: params.maxTokens,
        system: params.sistema,
        messages: params.mensajes.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
      signal: AbortSignal.timeout(this.config.timeoutMs),
    });

    if (!response.ok) {
      this.logger.warn(`Error HTTP ${response.status} del proveedor anthropic`);
      throw new Error(`Proveedor Anthropic respondió HTTP ${response.status}`);
    }

    const data: any = await response.json();
    const texto =
      Array.isArray(data?.content) && data.content[0]?.type === 'text'
        ? String(data.content[0].text || '').trim()
        : '';

    if (!texto) {
      throw new Error('Respuesta vacía del proveedor Anthropic');
    }

    return {
      texto,
      tokensEntrada: Number(data?.usage?.input_tokens || 0),
      tokensSalida: Number(data?.usage?.output_tokens || 0),
    };
  }
}
