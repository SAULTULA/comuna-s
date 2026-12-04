import { useState, useEffect } from 'react';
import styles from './DelcoLiveButton.module.css';

/**
 * Botón "Delco en vivo" con ícono de YouTube.
 * Solo se renderiza si /api/delco-live detecta una transmisión en vivo activa.
 * Al hacer clic abre una ventana emergente (modal) con el reproductor embebido.
 */
export default function DelcoLiveButton() {
  const [liveState, setLiveState] = useState({ isLive: false, videoId: null });
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkLive() {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const res = await fetch(`${apiUrl}/api/delco-live`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.isLive && data.videoId) {
          setLiveState({ isLive: true, videoId: data.videoId });
        }
      } catch {
        // Silencioso: si falla la verificación, no se muestra el botón
      }
    }

    checkLive();
    const interval = setInterval(checkLive, 3 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setIsModalOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  if (!liveState.isLive || !liveState.videoId) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className={styles.delcoLive__button}
        onClick={() => setIsModalOpen(true)}
        title="Ver transmisión en vivo de Delco Noticias"
      >
        <span className={styles.delcoLive__dot} aria-hidden="true" />
        <svg
          className={styles.delcoLive__ytIcon}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
        <span>Delco en vivo</span>
      </button>

      {isModalOpen && (
        <div
          className={styles.delcoLive__backdrop}
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Transmisión en vivo de Delco Noticias"
        >
          <div
            className={styles.delcoLive__modal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.delcoLive__modalHeader}>
              <div className={styles.delcoLive__modalTitleWrap}>
                <span className={styles.delcoLive__dot} aria-hidden="true" />
                <h3 className={styles.delcoLive__modalTitle}>Delco Noticias — En Vivo</h3>
              </div>
              <button
                type="button"
                className={styles.delcoLive__closeBtn}
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar reproductor"
              >
                ×
              </button>
            </div>
            <div className={styles.delcoLive__playerWrap}>
              <iframe
                className={styles.delcoLive__iframe}
                src={`https://www.youtube.com/embed/${liveState.videoId}?autoplay=1`}
                title="Delco Noticias en vivo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
