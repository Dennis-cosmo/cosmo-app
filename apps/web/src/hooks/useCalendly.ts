"use client";

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: { url: string; parentElement: Element }) => void;
    };
  }
}

export const useCalendly = (calendlyUrl: string) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !calendlyUrl) return;

    const loadCalendlyScript = async () => {
      if (window.Calendly) {
        setIsLoaded(true);
        return;
      }

      if (isLoading) return;
      setIsLoading(true);

      try {
        // Check if script already exists
        const existingScript = document.querySelector('script[src*="calendly.com"]');
        if (existingScript) {
          setIsLoaded(true);
          setIsLoading(false);
          return;
        }

        // Create and load Calendly script
        const script = document.createElement('script');
        script.src = 'https://assets.calendly.com/assets/external/widget.js';
        script.async = true;
        
        script.onload = () => {
          setIsLoaded(true);
          setIsLoading(false);

          // Initialize widget after script loads
          setTimeout(() => {
            const widget = document.querySelector('.calendly-inline-widget');
            if (widget && window.Calendly) {
              window.Calendly.initInlineWidget({
                url: calendlyUrl,
                parentElement: widget
              });

              // Apply dark theme styles after widget loads
              setTimeout(() => {
                injectDarkTheme();
              }, 500);
            }
          }, 100);
        };

        script.onerror = () => {
          console.error('Failed to load Calendly script');
          setIsLoading(false);
        };

        document.head.appendChild(script);

        // Add Calendly CSS
        const link = document.createElement('link');
        link.href = 'https://assets.calendly.com/assets/external/widget.css';
        link.rel = 'stylesheet';
        document.head.appendChild(link);

        // Add custom dark theme CSS
        addDarkThemeCSS();

      } catch (error) {
        console.error('Error loading Calendly:', error);
        setIsLoading(false);
      }
    };

    loadCalendlyScript();
  }, [calendlyUrl, isLoading]);

  // Function to inject dark theme styles
  const injectDarkTheme = () => {
    const iframe = document.querySelector('.calendly-inline-widget iframe') as HTMLIFrameElement;
    if (iframe) {
      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          const style = iframeDoc.createElement('style');
          style.textContent = `
            body {
              background: #111111 !important;
              color: #ffffff !important;
            }
            .calendly-popup-content {
              background: #111111 !important;
            }
            .calendly-btn-primary {
              background: #22c55e !important;
              border-color: #22c55e !important;
            }
            .calendly-btn-primary:hover {
              background: #16a34a !important;
              border-color: #16a34a !important;
            }
          `;
          iframeDoc.head.appendChild(style);
        }
      } catch (e) {
        // Cross-origin restrictions prevent direct iframe styling
        console.log('Using CSS filter method for dark theme');
      }
    }
  };

  // Function to add global dark theme CSS
  const addDarkThemeCSS = () => {
    if (document.getElementById('calendly-dark-theme')) return;

    const style = document.createElement('style');
    style.id = 'calendly-dark-theme';
    style.textContent = `
      .calendly-dark-theme {
        position: relative;
        background: #111111;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 0 30px rgba(34, 197, 94, 0.2);
      }

      .calendly-dark-theme::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.03), rgba(163, 230, 53, 0.03));
        pointer-events: none;
        z-index: 1;
        border-radius: 12px;
      }

      .calendly-dark-theme iframe {
        position: relative;
        z-index: 2;
        filter: brightness(0.9) contrast(1.1) hue-rotate(5deg);
        border-radius: 12px;
        background: #111111;
      }

      /* Loading animation improvements */
      @keyframes calendlyPulse {
        0%, 100% { opacity: 0.6; }
        50% { opacity: 1; }
      }

      .calendly-loading .animate-bounce {
        animation: calendlyPulse 1.5s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  };

  return { isLoaded, isLoading };
};