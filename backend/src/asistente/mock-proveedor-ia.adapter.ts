import { ChatParams, ChatResponse, ProveedorIA } from './proveedor-ia.interface';

/**
 * Proveedor falso (mock) para pruebas unitarias, de integración y CI.
 * Nunca realiza llamadas a la red.
 */
export class MockProveedorIaAdapter implements ProveedorIA {
  isConfigured(): boolean {
    return true;
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    const ultimoMensaje = params.mensajes[params.mensajes.length - 1]?.content || '';
    return {
      texto: `Respuesta de demostración del asistente clínico. Recibí tu consulta (${ultimoMensaje.slice(0, 60)}). Recuerda que es una guía informativa y no reemplaza una consulta médica.`,
      tokensEntrada: 120,
      tokensSalida: 45,
    };
  }
}
