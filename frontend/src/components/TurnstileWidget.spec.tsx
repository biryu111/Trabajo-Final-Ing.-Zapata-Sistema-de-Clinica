import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { TurnstileWidget, TurnstileWidgetHandle } from './TurnstileWidget';

describe('TurnstileWidget (Anti-loop, reset y callbacks)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete window.turnstile;
  });

  afterEach(() => {
    delete window.turnstile;
  });

  it('monta el widget una sola vez y emite token para el formulario', () => {
    const onToken = vi.fn();
    const { rerender } = render(<TurnstileWidget onToken={onToken} />);

    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();
    expect(onToken).toHaveBeenCalledWith('XXXX.DUMMY.TOKEN.XXXX');

    const newOnToken = vi.fn();
    rerender(<TurnstileWidget onToken={newOnToken} />);

    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();
  });

  it('reinicia con window.turnstile.reset, borra el token y muestra "Verifica de nuevo que eres humano"', () => {
    let capturedCallbacks: any = {};
    const resetMock = vi.fn();
    window.turnstile = {
      render: vi.fn((_el, params) => {
        capturedCallbacks = params;
        return 'widget-1';
      }),
      reset: resetMock,
      remove: vi.fn(),
    };

    const ref = createRef<TurnstileWidgetHandle>();
    const onToken = vi.fn();

    render(<TurnstileWidget ref={ref} onToken={onToken} />);

    act(() => {
      capturedCallbacks.callback('TOKEN_INICIAL');
    });
    expect(onToken).toHaveBeenLastCalledWith('TOKEN_INICIAL');

    // Simular reinicio tras error del servidor
    act(() => {
      ref.current?.reset();
    });

    expect(resetMock).toHaveBeenCalledWith('widget-1');
    expect(onToken).toHaveBeenLastCalledWith('');
    expect(screen.getByTestId('turnstile-reverify-notice')).toHaveTextContent(
      'Verifica de nuevo que eres humano',
    );
  });

  it('muestra botón "Reintentar" ante expired-callback o error-callback', () => {
    let capturedCallbacks: any = {};
    const resetMock = vi.fn();
    window.turnstile = {
      render: vi.fn((_el, params) => {
        capturedCallbacks = params;
        return 'widget-2';
      }),
      reset: resetMock,
      remove: vi.fn(),
    };

    const onToken = vi.fn();
    const onExpire = vi.fn();

    render(<TurnstileWidget onToken={onToken} onExpire={onExpire} />);

    act(() => {
      capturedCallbacks['expired-callback']();
    });

    expect(onExpire).toHaveBeenCalled();
    expect(onToken).toHaveBeenLastCalledWith('');
    expect(screen.getByTestId('turnstile-reverify-notice')).toHaveTextContent(
      'Verifica de nuevo que eres humano',
    );

    const retryBtn = screen.getByTestId('btn-turnstile-reintentar');
    expect(retryBtn).toBeInTheDocument();

    fireEvent.click(retryBtn);
    expect(resetMock).toHaveBeenCalledWith('widget-2');
  });
});
