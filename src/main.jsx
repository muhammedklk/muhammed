import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import Preloader, { shouldSkipPreloader } from './components/Preloader.jsx';
import './index.css';

function Root() {
  const skipIntro = shouldSkipPreloader();
  const [introMounted, setIntroMounted] = useState(!skipIntro);
  const [interactive, setInteractive] = useState(skipIntro);
  const appContainerRef = useRef(null);

  useEffect(() => {
    const el = appContainerRef.current;
    if (!el) return;
    el.inert = !interactive;
  }, [interactive]);

  return (
    <>
      {introMounted && (
        <Preloader
          onRevealStart={() => setInteractive(true)}
          onComplete={() => {
            setInteractive(true);
            setIntroMounted(false);
          }}
        />
      )}
      <div
        ref={appContainerRef}
        className={interactive ? 'app-shell app-shell--revealed' : 'app-shell app-shell--intro-covered'}
        aria-hidden={!interactive}
      >
        <App />
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
