import './Ayuda.css';

export default function Ayuda() {
  return (
    <main className="ayuda-container">
      <header className="mb-4">
        <h1>Centro de Ayuda y Preguntas Frecuentes</h1>
        <p>Guía operativa del sistema de control de calidad TextilChile.</p>
      </header>

      <section className="faq-section" aria-label="Preguntas Frecuentes">
        <article className="faq-item">
          <h3>1. ¿Cómo realizar una inspección?</h3>
          <p>
            Ingresa con perfil <strong>Técnico</strong> o <strong>Administrador</strong>, selecciona el
            producto (PR001–PR005), registra humedad, gramaje, resistencia y encogimiento, y guarda el ensayo.
          </p>
        </article>

        <article className="faq-item">
          <h3>2. ¿Cómo consultar el estado de un lote?</h3>
          <p>
            Desde la vista <strong>Supervisor</strong> ingresa el código del lote y la línea de producción
            para visualizar su estado actualizado en tiempo real.
          </p>
        </article>

        <article className="faq-item">
          <h3>3. ¿Dónde administrar lotes y usuarios?</h3>
          <p>
            El perfil <strong>Administrador</strong> cuenta con operaciones CRUD completas (Crear, Leer,
            Actualizar y Eliminar) tanto para lotes como para usuarios del sistema.
          </p>
        </article>
      </section>

      <section className="video-section my-4" aria-label="Video Capacitación Control de Calidad">
        <h2>Video Capacitación: Control de Calidad Textil</h2>
        <div className="ratio ratio-16x9" style={{ maxWidth: '720px' }}>
          <iframe
            src="https://www.youtube-nocookie.com/embed/Xd9SDMUL1N0"
            title="Control de Calidad Textil - TextilChile"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      <section className="contacto-section mt-4" aria-label="Contacto de Soporte">
        <h2>Soporte Técnico</h2>
        <p>
          ¿Necesitas asistencia adicional? Escríbenos a{' '}
          <a href="mailto:soporte@textilchile.cl">soporte@textilchile.cl</a>
        </p>
      </section>
    </main>
  );
}