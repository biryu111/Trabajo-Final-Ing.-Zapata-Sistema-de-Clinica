import React, { useRef } from 'react';

interface OtpCodeInputProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

/**
 * Componente de 6 cajas individuales para ingresar códigos numéricos de verificación.
 * Soporta escritura dígito a dígito, pegado completo de 6 dígitos y navegación con teclado.
 */
export const OtpCodeInput: React.FC<OtpCodeInputProps> = ({
  value,
  onChange,
  disabled = false,
  hasError = false,
}) => {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const focusIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(5, idx));
    inputsRef.current[clamped]?.focus();
    inputsRef.current[clamped]?.select();
  };

  const handleChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = digits.slice();
      next[idx] = '';
      onChange(next.join(''));
      return;
    }

    // Si se pegaron o autocompletaron varios dígitos dentro de una sola caja
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6);
      onChange(pasted);
      focusIndex(Math.min(5, pasted.length - 1));
      return;
    }

    const next = digits.slice();
    next[idx] = cleaned[0];
    onChange(next.join(''));
    if (idx < 5) {
      focusIndex(idx + 1);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        const next = digits.slice();
        next[idx] = '';
        onChange(next.join(''));
      } else if (idx > 0) {
        const next = digits.slice();
        next[idx - 1] = '';
        onChange(next.join(''));
        focusIndex(idx - 1);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      focusIndex(idx - 1);
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      focusIndex(idx + 1);
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    onChange(text);
    focusIndex(Math.min(5, text.length - 1));
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3" data-testid="otp-code-group">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          disabled={disabled}
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          aria-label={`Dígito ${idx + 1} del código de verificación`}
          data-testid={`otp-input-${idx}`}
          value={digit}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-extrabold font-mono rounded-xl border bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none transition-all ${
            hasError
              ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/30'
              : 'border-slate-300 dark:border-slate-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30'
          } disabled:opacity-50`}
        />
      ))}
    </div>
  );
};
