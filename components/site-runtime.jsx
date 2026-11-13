'use client';

import { useEffect } from 'react';

// Start progressive enhancements only after React has hydrated the static DOM.
// Full document links deliberately reset their event handlers and privacy context.
let initialization;
export function SiteRuntime({ scripts, home }) {
  useEffect(() => {
    if (initialization) return;
    document.body.classList.toggle('inner-page', !home);
    initialization = scripts.reduce((previous, src) => previous.then(() => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Não foi possível carregar ${src}`));
      document.body.append(script);
    })), Promise.resolve()).catch(error => console.error(error));
  }, [scripts, home]);
  return null;
}
