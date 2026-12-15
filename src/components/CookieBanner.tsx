import { storage } from '../utils/browser';
import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, X, Check } from 'lucide-react';

interface CookieBannerProps {
  onOpenPrivacy?: () => void;
}

export default function CookieBanner({ onOpenPrivacy }: CookieBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const reopen = () => setIsVisible(true);
    window.addEventListener('cookie-preferences', reopen);
    const consent = storage.getItem('lgpd_cookie_consent');
    if (!consent) {
      setIsVisible(true);
    }
    return () => window.removeEventListener('cookie-preferences', reopen);
  }, []);

  const handleAcceptAll = () => {
    storage.setItem('lgpd_cookie_consent', 'accepted_all');
    storage.setItem('lgpd_cookie_date', new Date().toISOString());
    setIsVisible(false);
  };

  const handleAcceptEssential = () => {
    storage.setItem('lgpd_cookie_consent', 'essential_only');
    storage.setItem('lgpd_cookie_date', new Date().toISOString());
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <section aria-label="Preferências de privacidade" className="privacy-banner no-print">
      <div className="privacy-inner">
        <div className="privacy-copy">
          <h2><Cookie size={16}/> Privacidade e cookies</h2>
          <p>Usamos cookies essenciais. Publicidade e análise de terceiros não são carregadas atualmente. Você pode mudar sua escolha a qualquer momento.</p>
          <details><summary>Mais informações</summary><p>Lei nº 13.709/2018 (LGPD). Qualquer ativação futura de Google AdSense deve respeitar sua escolha. Consulte nossa <button type="button" onClick={onOpenPrivacy}>Política de Privacidade</button>.</p></details>
        </div>
        <div className="privacy-actions">
          <button type="button" onClick={handleAcceptEssential}>Apenas Essenciais</button>
          <button type="button" onClick={handleAcceptAll}>Aceitar Todos os Cookies</button>
        </div>
      </div>
    </section>
  );
}
