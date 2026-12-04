import { Logger } from '@nestjs/common';
import { ChatParams, ChatResponse, ProveedorIA } from './proveedor-ia.interface';

export interface OpenAiCompatConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  reasoningEffort?: string;
  timeoutMs: number;
}

/**
 * Adaptador para proveedores compatibles con la API de OpenAI
 * (Groq, Gemini endpoint OpenAI-compat, etc.).
 * Nunca fija nombres de modelos en código; todo proviene del entorno.
 */
export class OpenAiCompatAdapter implements ProveedorIA {
  private readonly logger = new Logger(OpenAiCompatAdapter.name);

  constructor(private readonly config: OpenAiCompatConfig) {}

  isConfigured(): boolean {
    return Boolean(this.config.apiKey && this.config.baseUrl && this.config.model);
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    if (!this.isConfigured()) {
      throw new Error('Proveedor IA (openai-compat) no configurado');
    }

    const base = this.config.baseUrl!.replace(/\/$/, '');
    const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;

    const body: Record<string, any> = {
      model: this.config.model,
      max_tokens: params.maxTokens,
      temperature: 0.4,
      messages: [
        { role: 'system', content: params.sistema },
        ...params.mensajes.map((m) => ({ role: m.role, content: m.content })),
      ],
    };

    if (this.config.reasoningEffort) {
      body.reasoning_effort = this.config.reasoningEffort;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.config.timeoutMs),
    });

    if (!response.ok) {
      this.logger.warn(`Error HTTP ${response.status} del proveedor openai-compat`);
      throw new Error(`Proveedor IA respondió HTTP ${response.status}`);
    }

    const data: any = await response.json();
    const texto = data?.choices?.[0]?.message?.content?.trim() || '';
    if (!texto) {
      throw new Error('Respuesta vacía del proveedor IA');
    }

    return {
      texto,
      tokensEntrada: Number(data?.usage?.prompt_tokens || 0),
      tokensSalida: Number(data?.usage?.completion_tokens || 0),
    };
  }
}
