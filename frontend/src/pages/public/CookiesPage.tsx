import React from 'react';
import { Cookie, ShieldCheck, CheckCircle2, Info } from 'lucide-react';
import { PageTransition } from '../../components/PageTransition';

export const CookiesPage: React.FC = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 text-slate-800 dark:text-slate-100 transition-colors">
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-200 dark:border-slate-800">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 mb-6">
            <Info className="w-3.5 h-3.5" />
            <span>Documento Técnico Informativo — Proyecto Académico UNSCH</span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl">
              <Cookie className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Política de Cookies</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Última actualización: Noviembre 2026 (Entorno Académico Demostrativo)
              </p>
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none space-y-6 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. ¿Qué son las cookies y almacenamiento local?</h2>
              <p>
                Una cookie es un pequeño archivo de texto o dato de almacenamiento web (LocalStorage / SessionStorage) 
                que se guarda en tu navegador al visitar sitios web. En esta plataforma académica demostrativa, utilizamos 
                únicamente tecnologías de almacenamiento esenciales para el funcionamiento del prototipo interactivo.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Categorías de cookies y almacenamiento utilizadas</h2>
              <p>
                Nuestra plataforma <strong>NO utiliza cookies de publicidad, rastreo comercial, perfiles de mercadotecnia ni analítica de terceros</strong> (como Google Analytics o Facebook Pixel). Únicamente se emplean dos categorías técnicas:
              </p>

              <div className="grid sm:grid-cols-2 gap-4 my-4 not-prose">
                <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300 mb-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span>Cookies Necesarias (Técnicas)</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Imprescindibles para mantener tu sesión activa, recordar tu preferencia de Modo Oscuro o Claro (<code className="px-1 py-0.5 bg-white dark:bg-slate-800 rounded">theme</code>) y guardar tu aceptación de este aviso en <code className="px-1 py-0.5 bg-white dark:bg-slate-800 rounded">localStorage</code>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/50 dark:bg-sky-950/20">
                  <div className="flex items-center gap-2 font-bold text-sky-800 dark:text-sky-300 mb-2">
                    <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                    <span>Cookies de Seguridad</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Utilizadas por la infraestructura de red perimetral (Cloudflare / Turnstile) para mitigar ataques DDoS, verificar que las solicitudes provengan de clientes legítimos y proteger la integridad del prototipo.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Detalle de llaves utilizadas en el navegador</h2>
              <div className="overflow-x-auto not-prose my-4">
                <table className="w-full text-left text-xs sm:text-sm border-collapse border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <tr>
                      <th className="p-3 border-b border-slate-200 dark:border-slate-800">Nombre / Llave</th>
                      <th className="p-3 border-b border-slate-200 dark:border-slate-800">Tipo</th>
                      <th className="p-3 border-b border-slate-200 dark:border-slate-800">Propósito</th>
                      <th className="p-3 border-b border-slate-200 dark:border-slate-800">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400">auth_token</td>
                      <td className="p-3">Session / Storage</td>
                      <td className="p-3">Token JWT para autenticación del usuario simulado</td>
                      <td className="p-3">Sesión / 24 horas</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400">theme</td>
                      <td className="p-3">LocalStorage</td>
                      <td className="p-3">Preferencia de tema visual (oscuro o claro)</td>
                      <td className="p-3">Persistente</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400">cookie_consent</td>
                      <td className="p-3">LocalStorage</td>
                      <td className="p-3">Registro de consentimiento de cookies esenciales</td>
                      <td className="p-3">Persistente</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400">promo_banner_dismissed</td>
                      <td className="p-3">SessionStorage</td>
                      <td className="p-3">Evitar mostrar repetidamente el banner de bienvenida</td>
                      <td className="p-3">Sesión actual</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. ¿Cómo gestionar o borrar las cookies?</h2>
              <p>
                Puedes configurar tu navegador web para bloquear o eliminar las cookies en cualquier momento a través del 
                panel de ajustes de privacidad de Google Chrome, Mozilla Firefox, Microsoft Edge o Apple Safari. Ten en cuenta que si deshabilitas el almacenamiento local, no podrás iniciar sesión en el prototipo interactivo.
              </p>
            </section>

            <section className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm">
              <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                Aviso Regulatorio de Demostración:
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Esta política ha sido redactada como referencia de buenas prácticas técnicas y de transparencia digital según los lineamientos de la Ley N.° 29733 (Perú) y estándares web internacionales, exclusivamente para el Proyecto de Fin de Carrera de la Universidad Nacional de San Cristóbal de Huamanga.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
