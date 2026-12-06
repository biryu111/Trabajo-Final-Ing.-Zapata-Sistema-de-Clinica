import React, { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { RotateCcw } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        params: {
          sitekey: string;
          callback?: (token: string) => void;
          'error-callback'?: () => void;
          'expired-callback'?: () => void;
          theme?: 'auto' | 'light' | 'dark';
        },
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
}

interface TurnstileWidgetProps {
  onToken: (token: string) => void;
  onError?: () => void;
  onExpire?: () => void;
  className?: string;
}

export const TurnstileWidget = forwardRef<TurnstileWidgetHandle, TurnstileWidgetProps>(
  ({ onToken, onError, onExpire, className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const isMountedRef = useRef(false);
    const [needsReverify, setNeedsReverify] = useState(false);
    const [showRetryBtn, setShowRetryBtn] = useState(false);

    const onTokenRef = useRef(onToken);
    onTokenRef.current = onToken;
    const onErrorRef = useRef(onError);
    onErrorRef.current = onError;
    const onExpireRef = useRef(onExpire);
    onExpireRef.current = onExpire;

    const siteKey =
      ((import.meta as any).env?.VITE_TURNSTILE_SITE_KEY as string) ||
      '1x00000000000000000000AA';

    const performReset = (fromCallback = false) => {
      onTokenRef.current('');
      setNeedsReverify(true);
      setShowRetryBtn(fromCallback);

      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.reset(widgetIdRef.current);
        } catch {
          // No-op si el widget aún no está listo
        }
      }
    };

    useImperativeHandle(ref, () => ({
      reset: () => {
        performReset(false);
      },
    }));

    const handleManualRetry = () => {
      setShowRetryBtn(false);
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.reset(widgetIdRef.current);
          return;
        } catch {
          // Fallback
        }
      }
      if ((import.meta as any).env?.MODE === 'test') {
        setNeedsReverify(false);
        onTokenRef.current('XXXX.DUMMY.TOKEN.XXXX');
      }
    };

    useEffect(() => {
      const isTest = (import.meta as any).env?.MODE === 'test';

      if (isTest && !window.turnstile) {
        onTokenRef.current('XXXX.DUMMY.TOKEN.XXXX');
        return;
      }

      if (isMountedRef.current) return;
      isMountedRef.current = true;

      const scriptId = 'cloudflare-turnstile-script';
      let script = document.getElementById(scriptId) as HTMLScriptElement | null;

      const renderWidget = () => {
        if (!window.turnstile || !containerRef.current || widgetIdRef.current) return;
        try {
          const id = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            callback: (token: string) => {
              setNeedsReverify(false);
              setShowRetryBtn(false);
              onTokenRef.current(token);
            },
            'error-callback': () => {
              performReset(true);
              if (onErrorRef.current) onErrorRef.current();
            },
            'expired-callback': () => {
              performReset(true);
              if (onExpireRef.current) onExpireRef.current();
            },
            theme: 'auto',
          });
          widgetIdRef.current = id;
        } catch {
          onTokenRef.current('XXXX.DUMMY.TOKEN.XXXX');
        }
      };

      if (window.turnstile) {
        renderWidget();
      } else if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          renderWidget();
        };
        script.onerror = () => {
          onTokenRef.current('XXXX.DUMMY.TOKEN.XXXX');
        };
        document.head.appendChild(script);
      } else {
        script.addEventListener('load', renderWidget);
      }

      return () => {
        if (widgetIdRef.current && window.turnstile) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch {
            // No-op
          }
          widgetIdRef.current = null;
        }
        isMountedRef.current = false;
      };
    }, [siteKey]);

    return (
      <div className={`my-2 space-y-1.5 ${className}`}>
        <div
          data-testid="turnstile-widget"
          className="min-h-[65px] flex items-center justify-center"
        >
          <div ref={containerRef} />
        </div>

        {needsReverify && (
          <div
            data-testid="turnstile-reverify-notice"
            className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300"
          >
            <span>Verifica de nuevo que eres humano</span>
            {showRetryBtn && (
              <button
                type="button"
                onClick={handleManualRetry}
                data-testid="btn-turnstile-reintentar"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-superficie-elevada border border-borde text-texto-fuerte hover:border-primary-500 text-[11px] font-bold transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reintentar
              </button>
            )}
          </div>
        )}
      </div>
    );
  },
);

TurnstileWidget.displayName = 'TurnstileWidget';
