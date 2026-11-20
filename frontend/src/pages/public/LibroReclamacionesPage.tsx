import React, { useState } from 'react';
import { BookOpen, AlertCircle, CheckCircle, Send, Info, ShieldAlert } from 'lucide-react';
import { PageTransition } from '../../components/PageTransition';

export const LibroReclamacionesPage: React.FC = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    tipoDoc: 'DNI',
    numDoc: '',
    email: '',
    telefono: '',
    tipo: 'RECLAMO', // RECLAMO o QUEJA
    servicio: 'SERVICIO_MEDICO',
    detalle: '',
    pedido: '',
    conformidad: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [codigoReclamo, setCodigoReclamo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.conformidad) {
      alert('Debes confirmar que comprendes la naturaleza académica de esta hoja de reclamación.');
      return;
    }
    const code = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setCodigoReclamo(code);
    setSubmitted(true);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 text-slate-800 dark:text-slate-100 transition-colors">
        <div className="max-w-3xl mx-auto">
          
          {/* Top Banner Alert */}
          <div className="mb-8 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
              <span className="font-bold">Formulario Demostrativo Académico:</span> Este libro de reclamaciones virtual
              es una simulación técnica elaborada según los requisitos de la Ley N.° 29571 (Código de Protección y Defensa del Consumidor de Perú). Al ser un proyecto universitario de la UNSCH, ningún reclamo será tramitado ante INDECOPI ni SUSALUD.
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4 mb-6 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Libro de Reclamaciones Virtual</h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Hoja de Reclamación N.° LR-2026-DEMO — Ley N.° 29571 / D.S. 011-2011-PCM
                </p>
              </div>
            </div>

            {submitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">¡Reclamación Demostrativa Registrada!</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Se ha generado el código simulado de seguimiento: <strong className="font-mono text-emerald-600 dark:text-emerald-400">{codigoReclamo}</strong>.
                </p>
                <div className="p-4 bg-slate-100 dark:bg-slate-800/60 rounded-2xl max-w-md mx-auto text-xs text-slate-500 dark:text-slate-400 text-left space-y-1">
                  <p><strong>Titular:</strong> {formData.nombre}</p>
                  <p><strong>Tipo:</strong> {formData.tipo === 'RECLAMO' ? 'Reclamo (Disconformidad con producto/servicio)' : 'Queja (Malestar respecto a la atención)'}</p>
                  <p><strong>Fecha y hora:</strong> {new Date().toLocaleString()}</p>
                </div>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      nombre: '',
                      tipoDoc: 'DNI',
                      numDoc: '',
                      email: '',
                      telefono: '',
                      tipo: 'RECLAMO',
                      servicio: 'SERVICIO_MEDICO',
                      detalle: '',
                      pedido: '',
                      conformidad: false,
                    });
                  }}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors"
                >
                  Registrar otro registro de prueba
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. Identificación del Consumidor */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                    1. Identificación del Usuario o Consumidor
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        placeholder="Ej. Juan Pérez Huamán"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Tipo Doc.
                        </label>
                        <select
                          value={formData.tipoDoc}
                          onChange={(e) => setFormData({ ...formData, tipoDoc: e.target.value })}
                          className="w-full px-2 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          <option value="DNI">DNI</option>
                          <option value="CE">C.E.</option>
                          <option value="PASAPORTE">Pasaporte</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          N.° de Documento *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.numDoc}
                          onChange={(e) => setFormData({ ...formData, numDoc: e.target.value })}
                          placeholder="8 dígitos"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Correo Electrónico (Ficticio para la demo) *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="ejemplo@demo.edu.pe"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Teléfono Referencial
                      </label>
                      <input
                        type="tel"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        placeholder="999-000-000"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Detalle de la Reclamación */}
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                    2. Detalle de la Reclamación
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Naturaleza
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="radio"
                              name="tipo"
                              value="RECLAMO"
                              checked={formData.tipo === 'RECLAMO'}
                              onChange={() => setFormData({ ...formData, tipo: 'RECLAMO' })}
                              className="text-emerald-600 focus:ring-emerald-500"
                            />
                            <span>Reclamo (Disconformidad)</span>
                          </label>
                          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="radio"
                              name="tipo"
                              value="QUEJA"
                              checked={formData.tipo === 'QUEJA'}
                              onChange={() => setFormData({ ...formData, tipo: 'QUEJA' })}
                              className="text-emerald-600 focus:ring-emerald-500"
                            />
                            <span>Queja (Malestar)</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Servicio Relacionado
                        </label>
                        <select
                          value={formData.servicio}
                          onChange={(e) => setFormData({ ...formData, servicio: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          <option value="SERVICIO_MEDICO">Consulta Médica Ficticia</option>
                          <option value="PLATAFORMA_WEB">Plataforma Web / Citas</option>
                          <option value="PAGOS_DEMO">Pasarela de Pagos Simulada</option>
                          <option value="OTRO">Otro aspecto</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Detalle del Reclamo o Queja *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={formData.detalle}
                        onChange={(e) => setFormData({ ...formData, detalle: e.target.value })}
                        placeholder="Describe los hechos de forma clara..."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Pedido Concreto del Usuario *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={formData.pedido}
                        onChange={(e) => setFormData({ ...formData, pedido: e.target.value })}
                        placeholder="¿Qué solución esperas para este caso simulado?"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Conformidad Académica */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={formData.conformidad}
                      onChange={(e) => setFormData({ ...formData, conformidad: e.target.checked })}
                      className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 dark:border-slate-700"
                    />
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Entiendo y acepto que este formulario es parte de una sustentación de tesis / proyecto de grado en la UNSCH, que no envía información a entidades reales y que los datos ingresados no deben ser sensibles.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar Reclamación Demostrativa</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
