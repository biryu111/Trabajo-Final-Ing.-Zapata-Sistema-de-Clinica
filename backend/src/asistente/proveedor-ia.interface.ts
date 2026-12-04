export const PROVEEDOR_IA_TOKEN = 'PROVEEDOR_IA';

export interface MensajeChat {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatParams {
  sistema: string;
  mensajes: MensajeChat[];
  maxTokens: number;
}

export interface ChatResponse {
  texto: string;
  tokensEntrada: number;
  tokensSalida: number;
}

export interface ProveedorIA {
  isConfigured(): boolean;
  chat(params: ChatParams): Promise<ChatResponse>;
}
