export interface EnviarEmailOptions {
  para: string;
  asunto: string;
  html: string;
  texto: string;
}

export interface IEmailService {
  enviar(options: EnviarEmailOptions): Promise<{ id?: string; success: boolean }>;
}
