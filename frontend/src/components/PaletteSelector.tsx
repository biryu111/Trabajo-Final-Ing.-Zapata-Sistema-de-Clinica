import React, { useState, useRef, useEffect } from 'react';
import { useTheme, Palette } from '../context/ThemeContext';
import { Palette as PaletteIcon, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const PaletteSelector: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { palette, setPalette, palettes, theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 250);
  };

  const handleToggle = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen((prev) => !prev);
  };

  // Cerrar al presionar Esc o hacer clic fuera
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const activePalette = palettes.find((p) => p.id === palette) || palettes[0];

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative ${className}`}
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Seleccionar paleta de color"
        aria-expanded={isOpen}
        title={`Tema actual: ${activePalette.name} (${theme === 'dark' ? 'Modo Oscuro' : 'Modo Claro'})`}
        className="relative p-2 rounded-2xl border transition-all duration-200 flex items-center gap-1.5 bg-superficie-elevada border-borde text-texto-normal hover:bg-superficie-elevada"
      >
        <PaletteIcon className="w-4 h-4 text-texto-normal" />
        <span
          className="w-2.5 h-2.5 rounded-full shadow-sm"
          style={{ backgroundColor: activePalette.previewColor }}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="absolute right-0 top-full pt-1 z-50">
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="w-72 bg-superficie border border-borde rounded-2xl shadow-2xl p-3 animate-in fade-in-50"
              role="listbox"
              aria-label="Paletas de color disponibles"
            >
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-borde">
              <div>
                <h4 className="text-xs font-bold text-texto-fuerte flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                  <span>Paletas de Color ({palettes.length})</span>
                </h4>
                <p className="text-[10px] text-texto-suave">
                  Contraste AA • {theme === 'dark' ? 'Modo Oscuro' : 'Modo Claro'}
                </p>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                WCAG AA
              </span>
            </div>

            <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
              {palettes.map((item) => {
                const isSelected = item.id === palette;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setPalette(item.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-primary-50 dark:bg-primary-950/50 text-primary-900 dark:text-primary-100 font-semibold ring-1 ring-primary-500/30'
                        : 'hover:bg-superficie-elevada text-texto-normal'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {/* Franja de vista previa con los colores de la paleta */}
                      <div
                        className="flex w-10 h-5 rounded-md overflow-hidden border border-borde shadow-sm flex-shrink-0"
                        aria-hidden="true"
                      >
                        {item.swatches.map((colorHex, idx) => (
                          <span
                            key={idx}
                            className="flex-1 h-full"
                            style={{ backgroundColor: colorHex }}
                          />
                        ))}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-medium truncate">{item.name}</p>
                        <p className="text-[10px] text-texto-suave truncate">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </div>
  );
};
