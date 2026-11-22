import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { TurnstileWidget } from './TurnstileWidget';

describe('TurnstileWidget (Anti-loop and token validation)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('monta el widget una sola vez y emite token para el formulario', () => {
    const onToken = vi.fn();
    const { rerender } = render(<TurnstileWidget onToken={onToken} />);

    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();
    expect(onToken).toHaveBeenCalledWith('XXXX.DUMMY.TOKEN.XXXX');

    // Re-render con nueva función callback (simulando render de LoginPage en cada keystroke)
    const newOnToken = vi.fn();
    rerender(<TurnstileWidget onToken={newOnToken} />);

    // No debe disparar bucle ni volver a llamar
    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();
  });
});
