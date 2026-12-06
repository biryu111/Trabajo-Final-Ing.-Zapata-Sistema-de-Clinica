import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MailCheck, Loader2, ArrowLeft, RefreshCw, AlertCircle, ShieldCheck } from 'lucide-react';
import { authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { OtpCodeInput } from '../../components/OtpCodeInput';
import { TurnstileWidget, TurnstileWidgetHandle } from '../../components/TurnstileWidget';

/**
 * Enmascara parcialmente un correo electrónico: juan.perez@gmail.com -> ju***@gmail.com
 */
export function enmascararCorreo(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return email;
  const [local, domain] = parts;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export const VerificarCorreoPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession, showToast } = useAuth();

  const emailParam = searchParams.get('email') || '';
  const [email] = useState(emailParam);
  const [codigo, setCodigo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerificar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || codigo.length !== 6) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res: any = await authApi.verificarCorreo(email, codigo);
      if (res?.requires2FA) {
        showToast('¡Correo verificado! Ahora inicia sesión ingresando tu código 2FA.', 'info');
        navigate('/login');
        return;
      }
      setSession(res);
      showToast('¡Correo verificado exitosamente! Bienvenido.', 'success');
      if (res.user?.rol === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (res.user?.rol === 'DOCTOR') {
        navigate('/doctor/agenda');
      } else {
        navigate('/cliente/dashboard');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Código inválido o expirado. Verifica e intenta nuevamente.';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReenviar = async () => {
    if (cooldown > 0 || !email) return;
    setResending(true);
    setErrorMsg(null);
    try {
      const res = await authApi.reenviarCodigo(email, turnstileToken || undefined);
      showToast(res.message || 'Código reenviado. Revisa tu bandeja de entrada.', 'info');
      setCooldown(60);
    } catch (err: any) {
      setTurnstileToken('');
      turnstileRef.current?.reset();
      const retry = err.response?.data?.retryAfterSeconds || err.response?.data?.error?.retryAfterSeconds;
      if (retry) {
        setCooldown(retry);
      }
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'No se pudo reenviar el código en este momento.';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-superficie backdrop-blur-md rounded-3xl shadow-xl border border-primary-200/50 dark:border-primary-800/40 p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-xl font-extrabold text-texto-fuerte">
            Correo no especificado
          </h2>
          <p className="text-xs text-texto-suave">
            Para verificar tu cuenta, primero regístrate o inicia sesión con tu correo electrónico.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/registro"
              className="px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold transition-colors"
            >
              Ir a Registro
            </Link>
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-xl border border-borde text-texto-normal text-xs font-bold hover:bg-superficie-elevada transition-colors"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-superficie-elevada backdrop-blur-md rounded-3xl shadow-xl border border-primary-200/50 dark:border-primary-800/40 p-8 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-950/70 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto">
            <MailCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-texto-fuerte tracking-tight">
            Verifica tu correo electrónico
          </h1>
          <p className="text-xs text-texto-normal leading-relaxed">
            Enviamos un código de 6 dígitos a{' '}
            <span className="font-bold text-primary-700 dark:text-primary-300" data-testid="masked-email">
              {enmascararCorreo(email)}
            </span>
          </p>
          <p className="text-[11px] text-texto-suave">
            Revisa también tu carpeta de spam o correo no deseado. El código vence en 15 minutos.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            data-testid="verificacion-error"
            className="p-3 rounded-xl alerta-error text-xs font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleVerificar} className="space-y-5">
          <OtpCodeInput
            value={codigo}
            onChange={(val) => {
              setCodigo(val);
              if (errorMsg) setErrorMsg(null);
            }}
            disabled={submitting}
            hasError={!!errorMsg}
          />

          <button
            type="submit"
            disabled={submitting || codigo.length !== 6}
            data-testid="btn-verificar-correo"
            className="w-full py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Verificar correo</span>
              </>
            )}
          </button>
        </form>

        <div className="space-y-3 pt-2 border-t border-borde">
          {cooldown === 0 && (
            <div className="flex justify-center">
              <TurnstileWidget
                ref={turnstileRef}
                onToken={(t) => setTurnstileToken(t)}
                onExpire={() => setTurnstileToken('')}
                onError={() => setTurnstileToken('')}
              />
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleReenviar}
              disabled={cooldown > 0 || resending || !turnstileToken}
              data-testid="btn-reenviar-codigo"
              className="inline-flex items-center gap-1.5 font-bold text-primary-700 dark:text-primary-300 hover:underline disabled:text-texto-suave disabled:no-underline disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
              {cooldown > 0 ? `Reenviar en ${cooldown}s` : 'Reenviar código'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/registro')}
              data-testid="btn-cambiar-correo"
              className="inline-flex items-center gap-1 text-texto-normal hover:text-primary-600 dark:hover:text-primary-400 font-semibold hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cambiar correo</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
