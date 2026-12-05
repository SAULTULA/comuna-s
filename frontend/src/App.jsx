import { useState, useEffect, useRef } from 'react';
import NewsFeed from './components/NewsFeed.jsx';
import RadioCards from './components/RadioCards.jsx';
import WeatherBar from './components/WeatherBar.jsx';
import Footer from './components/Footer.jsx';
import InstallButton from './components/InstallButton.jsx';
import AdCarousel from './components/AdCarousel.jsx';
import HeaderAdBanner from './components/HeaderAdBanner.jsx';
import FloatingVisitorCounter from './components/FloatingVisitorCounter.jsx';
import DelcoLiveButton from './components/DelcoLiveButton.jsx';
import StickyRadioBar from './components/StickyRadioBar.jsx';

/**
 * Los anuncios se cargan en runtime desde /ads/ads.json
 * Ese archivo es gestionado por el panel de administración local.
 * Para publicar cambios: usar el botón "Deploy a Vercel" en el panel admin.
 */
export default function App() {
  const [activeStationId, setActiveStationId] = useState(null);
  const [activeStation, setActiveStation] = useState(null);
  const [volume, setVolume] = useState(0.8);
  const audioRef = useRef(null);
  const [adsSidebar, setAdsSidebar] = useState([]);
  const [adsHeader,  setAdsHeader]  = useState([]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  async function handleToggleRadio(station) {
    if (!station || station.placeholder) return;

    if (activeStationId === station.id) {
      audioRef.current?.pause();
      setActiveStationId(null);
      return;
    }

    setActiveStationId(station.id);
    setActiveStation(station);

    if (audioRef.current && station.streamUrl) {
      audioRef.current.src = station.streamUrl;
      try {
        await audioRef.current.play();
      } catch (err) {
        console.warn('Error al reproducir audio:', err.message);
      }
    }
  }

  useEffect(() => {
    fetch('/ads/ads.json')
      .then((r) => r.json())
      .then((data) => {
        setAdsSidebar(data.sidebar || []);
        setAdsHeader(data.header  || []);
      })
      .catch(() => {
        // Si falla la carga, muestra "Espacio disponible" (arrays vacíos)
        setAdsSidebar([]);
        setAdsHeader([]);
      });
  }, []);

  return (
    <div className="app-shell">
      {/* Barra publicitaria persistente — siempre visible, rota automáticamente */}
      <HeaderAdBanner ads={adsHeader} />

      <header className="app-header">
        <div className="app-header__top">
          <div className="app-header__brand-wrapper">
            <img 
              src="/ccomunasnoti.png" 
              alt="Comuna-S" 
              className="app-header__logo" 
            />
            <div className="app-header__text">
              <h1 className="app-header__title">Comuna-S</h1>
              <p className="app-header__subtitle">
                Desde Ingeniero Sajaroff, Dpto. Villaguay, Entre Ríos
              </p>
            </div>
          </div>

          <div className="app-header__counter">
            <FloatingVisitorCounter />
          </div>
        </div>

        <div className="app-header__bottom">
          <WeatherBar />
          <div className="app-header__actions">
            <DelcoLiveButton />
            <InstallButton />
          </div>
        </div>
      </header>

      <main className="app-content">
        <section className="app-content__news">
          <NewsFeed />
        </section>
        <aside className="app-content__sidebar">
          {/* Carrusel de publicidades — encima de las radios */}
          <AdCarousel ads={adsSidebar} />
          <RadioCards
            activeStationId={activeStationId}
            onActiveStationChange={setActiveStationId}
            externalPlayingId={activeStationId}
            externalVolume={volume}
            onExternalToggle={handleToggleRadio}
            onExternalVolumeChange={setVolume}
          />
        </aside>
      </main>

      <Footer />

      <audio ref={audioRef} onEnded={() => setActiveStationId(null)} />
      <StickyRadioBar
        station={activeStation}
        isPlaying={Boolean(activeStationId)}
        volume={volume}
        onTogglePlay={handleToggleRadio}
        onVolumeChange={setVolume}
      />
    </div>
  );
}

