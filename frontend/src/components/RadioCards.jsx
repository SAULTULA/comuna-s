import { useEffect, useRef, useState } from 'react';
import styles from './RadioCards.module.css';

export default function RadioCards({
  activeStationId,
  onActiveStationChange,
  externalPlayingId,
  externalVolume,
  onExternalToggle,
  onExternalVolumeChange,
}) {
  const [stations, setStations] = useState([]);
  const [internalPlayingId, setInternalPlayingId] = useState(null);
  const [internalVolume, setInternalVolume] = useState(0.8);
  const audioRef = useRef(null);

  const isControlled = typeof onExternalToggle === 'function';
  const playingId = isControlled ? externalPlayingId : internalPlayingId;
  const volume = isControlled ? externalVolume : internalVolume;
  const setVolume = isControlled ? onExternalVolumeChange : setInternalVolume;

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || '';
    fetch(`${apiUrl}/api/radios`)
      .then((res) => res.json())
      .then((data) => setStations(data.items || []))
      .catch((err) => console.error('Error cargando radios:', err));
  }, []);

  useEffect(() => {
    if (!isControlled && audioRef.current) audioRef.current.volume = volume;
  }, [volume, isControlled]);

  async function handleToggle(station) {
    if (station.placeholder) return;

    if (isControlled) {
      onExternalToggle(station);
      return;
    }

    if (playingId === station.id) {
      audioRef.current?.pause();
      setInternalPlayingId(null);
      onActiveStationChange(null);
      return;
    }

    setInternalPlayingId(station.id);
    onActiveStationChange(station.id);
    
    if (audioRef.current) {
      audioRef.current.src = station.streamUrl;
      try {
        await audioRef.current.play();
      } catch (err) {
        console.warn('Error al reproducir audio:', err.message);
      }
    }
  }

  if (!stations.length) return null;

  return (
    <>
      {!isControlled && <audio ref={audioRef} onEnded={() => setInternalPlayingId(null)} />}
      
      <section className={styles.radioSection}>
        <h2 className={styles.sectionTitle}>Radios en Vivo</h2>
        <div className={styles.cardsGrid}>
          {stations.map((station) => {
            const isActive = playingId === station.id;
            const isPlaceholder = station.placeholder;

            return (
              <div 
                key={station.id} 
                className={`${styles.card} ${isActive ? styles.cardActive : ''} ${isPlaceholder ? styles.cardPlaceholder : ''}`}
                onClick={() => handleToggle(station)}
              >
                <div className={styles.cardHeader}>
                  <div 
                    className={`${styles.cardIcon} ${station.logoUrl ? styles.cardIconLogo : ''}`} 
                    style={station.logoUrl ? {} : { backgroundColor: station.color }}
                  >
                    {station.logoUrl && (
                      <img
                        className={styles.stationLogo}
                        style={{ transform: station.id === 'la-autentica' ? 'scale(1.8)' : 'none' }}
                        src={station.logoUrl}
                        alt={`Logo ${station.name}`}
                      />
                    )}
                  </div>
                  {isPlaceholder && <span className={styles.badge}>Próximamente</span>}
                </div>
                
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{station.name}</h3>
                  <p className={styles.cardFreq}>
                    {station.frequency === '—' ? 'Radio Online' : `${station.frequency} FM`}
                  </p>
                  
                  {!isPlaceholder && (
                    <div className={styles.controlsWrapper}>
                      <button className={`${styles.playButton} ${isActive ? styles.playButtonActive : ''}`}>
                        {isActive ? (
                          <>
                            <div className={styles.iconBars}>
                              <span className={styles.bar}></span>
                              <span className={styles.bar}></span>
                              <span className={styles.bar}></span>
                            </div>
                            <span>Escuchando...</span>
                          </>
                        ) : (
                          <>
                            <span className={styles.playIconBtn}>▶</span>
                            <span>Escuchar en vivo</span>
                          </>
                        )}
                      </button>
                      
                      {isActive && (
                        <div 
                          className={styles.volumeControlCard} 
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className={styles.volumeIcon}>🔊</span>
                          <input
                            className={styles.volumeSlider}
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {isPlaceholder && station.websiteUrl && (
                  <a
                    className={styles.cardLink}
                    href={station.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Sitio Web ↗
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
