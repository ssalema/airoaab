import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { DEFAULT_FAVICON } from '../../config/site.js';
import { useSite } from '../../hooks/queries.js';
import { useEndSessionOnLeave } from '../../hooks/useCustomer.js';
import { imageUrl } from '../../lib/api.js';
import { Footer } from './Footer.jsx';
import { Header } from './Header.jsx';
import { NetworkStatus } from './NetworkStatus.jsx';
import { ScrollTopButton } from './ScrollTopButton.jsx';
import { WhatsAppButton } from './WhatsAppButton.jsx';

export function Layout() {
  const { favicon } = useSite();
  const { hash, key } = useLocation();
  const loading = useNavigation().state === 'loading';
  useEndSessionOnLeave();

  useEffect(() => {
    document.getElementById('favicon')?.setAttribute('href', favicon ? imageUrl(favicon, 96) : DEFAULT_FAVICON);
  }, [favicon]);

  // Scroll to the section in links like "/#services-overview".
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <>
      <div className={`page-progress${loading ? ' is-active' : ''}`} aria-hidden="true" />
      <Header />
      <Outlet />
      <Footer />
      <WhatsAppButton />
      <ScrollTopButton />
      <NetworkStatus loading={loading} />
      <ScrollRestoration />
    </>
  );
}
