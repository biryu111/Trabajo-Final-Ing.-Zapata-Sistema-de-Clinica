import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Bot,
  Send,
  Sparkles,
  Bell,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { asistenteApi } from '../../services/api';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface EstadoAsistente {
  disponible: boolean;
  motivo: 'SIN_ACCESO' | 'VENCIDO' | 'APAGADO' | 'TOPE_GLOBAL' | 'CUPO_AGOTADO' | 'SIN_PROVEEDOR' | null;
  restantesHoy: number;
  cupoDiario: number;
  venceEn: string | null;
}

const SUGERENCIAS_RAPIDAS = [
  '¿Qué especialidades tienen?',
  '¿Cómo agendo una cita?',
  '¿Dónde están ubicados?',
  '¿Cuánto cuesta una consulta?',
];

/**
 * Renderiza texto plano y **negritas** simples como nodos React seguros.
 * Nunca interpreta HTML crudo ni usa dangerouslySetInnerHTML.
 */
function renderSafeMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const AsistenteIaPage: React.FC = () => {
  const { user } = useAuth();
  const [notified, setNotified] = useState(false);

  // Estado VIP del backend
  const [loadingEstado, setLoadingEstado] = useState(false);
  const [estado, setEstado] = useState<EstadoAsistente | null>(null);

  // Estado del chat (solo en memoria, nunca en localStorage)
  const [mensajes, setMensajes] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user) {
      setEstado(null);
      return;
    }

    let cancelled = false;
    setLoadingEstado(true);
    asistenteApi
      .getEstado()
      .then((res) => {
        if (!cancelled) setEstado(res);
      })
      .catch(() => {
        if (!cancelled) {
          setEstado({
            disponible: false,
            motivo: 'SIN_ACCESO',
            restantesHoy: 0,
            cupoDiario: 0,
            venceEn: null,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingEstado(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, sending]);

  const handleNotifyMe = (e: React.FormEvent) => {
    e.preventDefault();
    setNotified(true);
  };

  const tieneAccesoVip =
    Boolean(user) &&
    estado !== null &&
    (estado.disponible || estado.motivo === 'CUPO_AGOTADO' || estado.motivo === 'TOPE_GLOBAL');

  const estaApagadoOSinProveedor =
    Boolean(user) &&
    estado !== null &&
    (estado.motivo === 'APAGADO' || estado.motivo === 'SIN_PROVEEDOR');

  const handleEnviar = async (textoOpcional?: string) => {
    const contenido = (textoOpcional ?? inputText).trim();
    if (!contenido || sending || !estado?.disponible) return;
    if (contenido.length > 500) {
      setChatError('El mensaje no puede superar los 500 caracteres.');
      return;
    }

    const historialPrevio = mensajes.slice(-8).map((m) => ({
      role: m.role,
      content: m.content.slice(0, 500),
    }));

    const nuevoUserMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: contenido,
    };

    setMensajes((prev) => [...prev, nuevoUserMsg]);
    if (!textoOpcional) setInputText('');
    setChatError(null);
    setSending(true);

    try {
      const res = await asistenteApi.enviarMensaje(contenido, historialPrevio);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.respuesta,
      };
      setMensajes((prev) => [...prev, botMsg]);
      setEstado((prev) =>
        prev
          ? {
              ...prev,
              restantesHoy: res.restantesHoy,
              disponible: res.restantesHoy > 0,
              motivo: res.restantesHoy > 0 ? null : 'CUPO_AGOTADO',
            }
          : prev,
      );
    } catch (err: any) {
      const code = err?.response?.data?.error?.code || err?.response?.data?.code;
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        'No se pudo obtener respuesta del asistente. Intenta nuevamente.';
      setChatError(Array.isArray(msg) ? msg.join(', ') : msg);

      if (code === 'CUPO_AGOTADO' || code === 'TOPE_GLOBAL') {
        setEstado((prev) =>
          prev ? { ...prev, disponible: false, motivo: code, restantesHoy: 0 } : prev,
        );
      }
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const handleNuevaConversacion = () => {
    setMensajes([]);
    setChatError(null);
  };

  // Estado de carga inicial para usuarios logueados
  if (user && loadingEstado) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600 dark:text-primary-400" />
        <p className="text-xs text-texto-suave">Verificando acceso al Asistente Virtual...</p>
      </div>
    );
  }

  // Estado apagado o proveedor no configurado
  if (estaApagadoOSinProveedor) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="surface-card rounded-3xl p-8 text-center space-y-4 shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto">
            <Bot className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-texto-fuerte">
            Asistente temporalmente no disponible
          </h1>
          <p className="text-sm text-texto-suave">
            El asistente virtual se encuentra desactivado o en mantenimiento en este momento. Puedes seguir explorando nuestras especialidades y agendando tus citas con normalidad.
          </p>
        </div>
      </div>
    );
  }

  // Con acceso VIP -> Chat interactivo
  if (tieneAccesoVip && estado) {
    const sinCupo = !estado.disponible && (estado.motivo === 'CUPO_AGOTADO' || estado.motivo === 'TOPE_GLOBAL');

    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
        {/* Aviso fijo obligatorio */}
        <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-texto-fuerte text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Asistente de demostración.</strong> No da diagnósticos ni reemplaza a un médico. Ante emergencias acude de inmediato a urgencias.
            </span>
          </div>
          <span
            data-testid="asistente-contador"
            className="shrink-0 px-3 py-1 rounded-full bg-primary-600 text-sobre-primario font-bold text-[11px]"
          >
            Te quedan {estado.restantesHoy} mensajes hoy
          </span>
        </div>

        {/* Ventana principal de Chat */}
        <div className="surface-card rounded-3xl shadow-xl overflow-hidden flex flex-col">
          {/* Header del Chat */}
          <div className="px-6 py-4 bg-superficie-elevada border-b border-borde flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary-600 text-sobre-primario flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-texto-fuerte text-sm sm:text-base">
                  Asistente Virtual — Clínica Salud &amp; Bienestar Integral
                </h1>
                <p className="text-[11px] text-texto-suave">
                  Orientación informativa de especialidades, horarios y atención • Acceso VIP
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNuevaConversacion}
              data-testid="btn-nueva-conversacion"
              className="px-3 py-1.5 rounded-xl border border-borde bg-superficie hover:bg-superficie-elevada text-texto-normal text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nueva conversación</span>
            </button>
          </div>

          {/* Área de Mensajes */}
          <div
            aria-live="polite"
            className="p-5 sm:p-6 space-y-4 min-h-[340px] max-h-[55vh] overflow-y-auto"
          >
            {mensajes.length === 0 ? (
              <div className="space-y-5 py-4">
                <div className="flex items-start gap-3 max-w-lg">
                  <div className="w-8 h-8 rounded-xl bg-primary-600 text-sobre-primario flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-4 bg-superficie-elevada rounded-2xl rounded-tl-sm border border-borde text-xs sm:text-sm text-texto-normal space-y-1.5 shadow-sm">
                    <p className="font-bold text-texto-fuerte">
                      ¡Hola{user?.nombre ? `, ${user.nombre.split(' ')[0]}` : ''}! Soy tu asistente virtual.
                    </p>
                    <p>
                      Puedo orientarte sobre nuestras especialidades médicas, doctores disponibles, horarios de atención y cómo agendar una cita en la plataforma.
                    </p>
                  </div>
                </div>

                {/* Chips de sugerencias */}
                <div className="flex flex-wrap gap-2 pl-11">
                  {SUGERENCIAS_RAPIDAS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      disabled={sending || sinCupo}
                      onClick={() => handleEnviar(sug)}
                      className="px-3.5 py-2 rounded-full border border-borde bg-superficie-elevada hover:border-primary-500 text-texto-fuerte text-xs font-semibold transition-all disabled:opacity-50"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              mensajes.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${
                    m.role === 'user' ? 'justify-end ml-auto max-w-lg' : 'max-w-lg'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-xl bg-primary-600 text-sobre-primario flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    data-testid={m.role === 'assistant' ? 'mensaje-asistente' : 'mensaje-usuario'}
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                      m.role === 'user'
                        ? 'bg-primary-600 text-sobre-primario rounded-tr-sm'
                        : 'bg-superficie-elevada text-texto-normal border border-borde rounded-tl-sm'
                    }`}
                  >
                    {renderSafeMessage(m.content)}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-3 max-w-xs" data-testid="indicador-escribiendo">
                <div className="w-8 h-8 rounded-xl bg-primary-600 text-sobre-primario flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-superficie-elevada border border-borde text-xs text-texto-suave italic">
                  escribiendo…
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Alertas de error o cupo agotado */}
          {(chatError || sinCupo) && (
            <div
              role="alert"
              data-testid="asistente-error"
              className="mx-5 mb-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {chatError ||
                  (estado.motivo === 'TOPE_GLOBAL'
                    ? 'La clínica alcanzó el límite global diario del asistente. Vuelve mañana.'
                    : 'Has agotado tu cupo diario de mensajes. Vuelve mañana.')}
              </span>
            </div>
          )}

          {/* Barra de envío */}
          <div className="p-4 bg-superficie-elevada border-t border-borde flex items-end gap-3">
            <textarea
              rows={2}
              maxLength={500}
              disabled={sending || sinCupo}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              data-testid="input-asistente-mensaje"
              aria-label="Escribe tu consulta para el asistente virtual"
              placeholder={
                sinCupo
                  ? 'Cupo diario agotado. Vuelve mañana.'
                  : 'Escribe tu consulta aquí... (Enter para enviar, Shift+Enter para nueva línea)'
              }
              className="flex-1 px-4 py-2.5 rounded-2xl border border-borde text-xs sm:text-sm outline-none focus:ring-2 focus:ring-primary-500 resize-none disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => handleEnviar()}
              disabled={sending || sinCupo || !inputText.trim()}
              data-testid="btn-enviar-asistente"
              aria-label="Enviar mensaje"
              className="p-3.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-sobre-primario shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Sin acceso VIP -> Se mantiene la pantalla bloqueada actual con "Disponible por invitación"
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      {/* Encabezado */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-superficie-elevada border border-borde text-texto-fuerte text-xs font-bold">
          <Lock className="w-3.5 h-3.5 text-amber-500" />
          <span>Disponible por invitación — Acceso Anticipado</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-texto-fuerte tracking-tight">
          Próximamente: Asistente Virtual de Salud con IA
        </h1>
        <p className="text-sm text-texto-suave">
          Orientación clínica preliminar, resolución de dudas frecuentes y acompañamiento para agendar tus citas con el especialista indicado.
        </p>
      </div>

      {/* Maqueta Interactiva de Chat Deshabilitada (Mockup con Candado) */}
      <div className="surface-card rounded-3xl shadow-xl overflow-hidden relative" data-testid="asistente-bloqueado">
        {/* Barra Superior del Chat */}
        <div className="px-6 py-4 bg-superficie-elevada border-b border-borde flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-600 text-sobre-primario flex items-center justify-center relative">
              <Bot className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-white rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-texto-fuerte text-sm">
                  Asistente Clínico Inteligente
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-800 dark:text-amber-300 rounded-full">
                  Disponible por invitación 🔒
                </span>
              </div>
              <p className="text-[11px] text-texto-suave">Modelo entrenado para triaje orientativo universitario</p>
            </div>
          </div>
          <Lock className="w-5 h-5 text-texto-suave" />
        </div>

        {/* Mensajes Simulados */}
        <div className="p-6 space-y-4 min-h-[300px]">
          <div className="flex items-start gap-3 max-w-md">
            <div className="w-8 h-8 rounded-xl bg-primary-600 text-sobre-primario flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-superficie-elevada rounded-2xl rounded-tl-sm border border-borde text-xs text-texto-normal space-y-1 shadow-sm">
              <p className="font-bold text-texto-fuerte">¡Hola! Soy tu asistente de orientación médica.</p>
              <p>¿Qué síntomas o dudas de salud te gustaría consultar hoy para orientarte hacia el médico adecuado?</p>
            </div>
          </div>

          <div className="flex items-start gap-3 max-w-md ml-auto justify-end opacity-60">
            <div className="p-3 bg-primary-600 text-sobre-primario rounded-2xl rounded-tr-sm text-xs">
              Tengo dolor de cabeza frecuente por las tardes y cansancio visual...
            </div>
          </div>

          <div className="flex items-start gap-3 max-w-md">
            <div className="w-8 h-8 rounded-xl bg-primary-600 text-sobre-primario flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-superficie-elevada rounded-2xl rounded-tl-sm border border-borde text-xs text-texto-normal space-y-2 shadow-sm">
              <p>
                Por los síntomas descritos, te recomendaría iniciar con una evaluación en <strong>Oftalmología</strong> para descartar fatiga visual o vicios de refracción, o en <strong>Medicina General</strong> para un chequeo de presión arterial.
              </p>
              <span className="text-[10px] text-texto-suave block pt-1 border-t border-borde">
                * Simulación de respuesta orientativa — no constituye diagnóstico médico formal.
              </span>
            </div>
          </div>
        </div>

        {/* Input deshabilitado */}
        <div className="p-4 bg-superficie-elevada border-t border-borde flex items-center gap-3">
          <input
            type="text"
            disabled
            placeholder="Disponible por invitación..."
            className="flex-1 px-4 py-3 rounded-2xl border border-borde text-xs cursor-not-allowed opacity-70"
          />
          <button
            disabled
            className="p-3 bg-slate-300 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Formulario "Avísame" (No guarda en BD) */}
      <div className="bg-primary-700 text-white rounded-3xl p-8 sm:p-10 shadow-lg text-center space-y-4">
        <Sparkles className="w-8 h-8 mx-auto text-amber-300" />
        <h3 className="text-2xl font-black">¿Deseas probarlo antes que nadie?</h3>
        <p className="text-xs text-white/90 max-w-md mx-auto">
          Déjanos tu correo de demostración y te enviaremos una notificación cuando tu acceso VIP al asistente virtual esté habilitado.
        </p>

        {!notified ? (
          <form onSubmit={handleNotifyMe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
            <input
              type="email"
              required
              placeholder="tu.correo@ejemplo.com"
              className="flex-1 px-4 py-3 rounded-2xl bg-white text-slate-900 text-xs outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-2xl text-xs shadow transition flex items-center justify-center gap-1.5"
            >
              <Bell className="w-4 h-4" />
              Avísame
            </button>
          </form>
        ) : (
          <div className="p-4 bg-white/20 backdrop-blur-md rounded-2xl inline-flex items-center gap-2 text-xs font-bold text-white">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            <span>¡Gracias por tu interés! Te avisaremos cuando esté habilitado. (Simulación)</span>
          </div>
        )}
      </div>
    </div>
  );
};
