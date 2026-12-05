import styles from './StickyRadioBar.module.css';

const DEFAULT_COMUNA_STATION = {
  id: 'radio-comunas',
  name: 'Radio Comuna S',
  frequency: '—',
  streamUrl: 'https://stream.zeno.fm/sd9vybsvnytvv',
  logoUrl: '/logo-comunas.png',
};

/**
 * Reproductor flotante inferior de ancho completo.
 * Mantiene a Radio Comuna S presente como emisora principal por defecto,
 * y se sincroniza automáticamente si el usuario reproduce otra radio del listado.
 */
export default function StickyRadioBar({
  station,
  isPlaying,
  volume,
  onTogglePlay,
  onVolumeChange,
}) {
  const current = station || DEFAULT_COMUNA_STATION;
  const freqLabel =
    current.frequency && current.frequency !== '—'
      ? `${current.frequency} FM · En Vivo`
      : 'Radio Online · Ingeniero Sajaroff';

  return (
    <div className={styles.stickyBar} role="region" aria-label="Reproductor de radio principal">
      <div className={styles.stickyBar__inner}>
        <div className={styles.stickyBar__station}>
          <div className={styles.stickyBar__logoWrap}>
            {current.logoUrl && (
              <img
                src={current.logoUrl}
                alt={`Logo ${current.name}`}
                className={styles.stickyBar__logo}
              />
            )}
          </div>

          <div className={styles.stickyBar__info}>
            <div className={styles.stickyBar__titleRow}>
              <h3 className={styles.stickyBar__title}>{current.name}</h3>
              <span className={styles.stickyBar__badge}>
                {isPlaying ? 'En vivo' : 'Principal'}
              </span>
            </div>
            <p className={styles.stickyBar__subtitle}>{freqLabel}</p>
          </div>
        </div>

        <div className={styles.stickyBar__controls}>
          <div className={styles.stickyBar__volume}>
            <span className={styles.stickyBar__volumeIcon} aria-hidden="true">🔊</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className={styles.stickyBar__volumeSlider}
              aria-label="Volumen de la radio"
            />
          </div>

          <button
            type="button"
            onClick={() => onTogglePlay(current)}
            className={`${styles.stickyBar__playBtn} ${
              isPlaying ? styles['stickyBar__playBtn--active'] : ''
            }`}
          >
            {isPlaying ? (
              <>
                <span className={styles.stickyBar__bars} aria-hidden="true">
                  <span className={styles.stickyBar__bar} />
                  <span className={styles.stickyBar__bar} />
                  <span className={styles.stickyBar__bar} />
                </span>
                <span>Pausar</span>
              </>
            ) : (
              <>
                <span aria-hidden="true">▶</span>
                <span>Escuchar en vivo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
