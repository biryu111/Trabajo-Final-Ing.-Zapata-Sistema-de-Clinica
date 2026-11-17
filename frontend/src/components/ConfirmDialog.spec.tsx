import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog (Component Test con Fake Timers)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('no renderiza nada cuando isOpen es false', () => {
    render(
      <ConfirmDialog
        isOpen={false}
        title="Confirmación"
        message="¿Estás seguro?"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('mantiene el botón "Confirmar" deshabilitado durante 5 segundos con cuenta regresiva', () => {
    const onConfirmMock = vi.fn();
    const onCancelMock = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        delaySeconds={5}
        title="Acción Peligrosa"
        message="Se eliminará el elemento seleccionado"
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        onConfirm={onConfirmMock}
        onCancel={onCancelMock}
      />
    );

    // Diálogo debe estar visible
    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('Acción Peligrosa')).toBeDefined();

    // El botón Confirmar debe estar deshabilitado al inicio (5s)
    const confirmBtn = screen.getByText(/Sí, eliminar \(5s\)/i);
    expect(confirmBtn).toBeDefined();
    expect(confirmBtn.closest('button')).toBeDisabled();

    // Intentar hacer clic no debe llamar a onConfirm
    fireEvent.click(confirmBtn);
    expect(onConfirmMock).not.toHaveBeenCalled();

    // Avanzar 2 segundos (restan 3s)
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText(/Sí, eliminar \(3s\)/i)).toBeDefined();
    expect(screen.getByText(/Sí, eliminar \(3s\)/i).closest('button')).toBeDisabled();

    // Avanzar 3 segundos más (total 5s cumplidos)
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // Ahora el botón debe estar habilitado y mostrar texto sin contador
    const enabledBtn = screen.getByText('Sí, eliminar');
    expect(enabledBtn.closest('button')).not.toBeDisabled();

    // Hacer clic ahora sí ejecuta onConfirm
    fireEvent.click(enabledBtn);
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it('el botón Cancelar y botón de cerrar siempre están disponibles inmediatamente', () => {
    const onConfirmMock = vi.fn();
    const onCancelMock = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        delaySeconds={5}
        title="Acción"
        message="Mensaje de prueba"
        onConfirm={onConfirmMock}
        onCancel={onCancelMock}
      />
    );

    const cancelBtn = screen.getByText('Cancelar');
    expect(cancelBtn).not.toBeDisabled();

    fireEvent.click(cancelBtn);
    expect(onCancelMock).toHaveBeenCalledTimes(1);
    expect(onConfirmMock).not.toHaveBeenCalled();
  });
});
