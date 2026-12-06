import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import './fonts.css';
import './index.css';
import App from './App';
import { dismissPreloader, whenMainThreadCalm, whenReadyToReveal } from './lib/preloader';

const root = createRoot(document.getElementById('root')!);

// The boot screen in index.html covers the page until it is ready. Mount while it is still fully
// opaque, let the heavy first frame and the page's start-up work finish underneath it, and only then
// fade it - so the fade runs on light frames. Both waits are time-capped and never reject, so the
// app always mounts and the screen always lifts.
whenReadyToReveal()
  .then(() => {
    flushSync(() =>
      root.render(
        <StrictMode>
          <App />
        </StrictMode>
      )
    );
    return whenMainThreadCalm();
  })
  .finally(dismissPreloader);