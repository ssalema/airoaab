import { useEffect, useRef, useState } from 'react';
import { useIsFetching, useIsMutating } from '@tanstack/react-query';
import { Box, CircularProgress } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useAuth } from '../../context/AuthContext';
import { useOnline } from '../../hooks/useOnline';
import { checkConnection, classifyConnection, isSlowConnection } from '../../api/connection';

/** Show the notice after waiting this long. */
const SLOW_AFTER_MS = 8000;
/** Check the connection this long before the notice. */
const CHECK_AHEAD_MS = 3000;
const BACK_ONLINE_MS = 3000;

/** Notice with a spinner. */
const stillWorking = (text) => ({
  variant: 'info',
  hideIconVariant: true,
  message: (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <CircularProgress size={18} color="inherit" sx={{ flexShrink: 0 }} />
      {text}
    </Box>
  ),
});

const NOTICES = {
  offline: {
    variant: 'warning',
    message: "You're offline. Check your Wi-Fi or mobile data. Changes can't be saved until you're back online.",
  },
  // Cause not known yet.
  slow: stillWorking('This is taking longer than usual. Still working…'),
  slowInternet: stillWorking('Your internet connection is slow. Still working…'),
  noInternet: stillWorking("Can't reach the internet right now. Check your Wi-Fi or mobile data. Still trying…"),
  slowServer: stillWorking('Your internet is working, but the server is slow to respond. Still working…'),
  back: {
    variant: 'success',
    message: "You're back online.",
  },
};

/** App-wide notice: offline, slow, or back online. */
export function NetworkStatus() {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  // Sign-in and session checks are not queries, so they are added here.
  const { retrying, signingIn } = useAuth();
  const busy = useIsFetching() + useIsMutating() > 0 || retrying || signingIn;
  const online = useOnline();
  const [slow, setSlow] = useState(false);
  // slowInternet | noInternet | slowServer | null (not known)
  const [cause, setCause] = useState(null);
  const [back, setBack] = useState(false);
  const wasOffline = useRef(!online);

  useEffect(() => {
    if (!busy) {
      setSlow(false);
      setCause(null);
      return undefined;
    }
    let active = true;
    const check = setTimeout(() => {
      // Already known from recent requests.
      if (isSlowConnection()) setCause('slowInternet');
      checkConnection()
        .then((state) => {
          if (!active) return;
          const issue = classifyConnection(state);
          if (issue === 'slow') setCause('slowInternet');
          else if (issue === 'noInternet') setCause('noInternet');
          else if (issue === 'server' || issue === 'serverSlow') setCause('slowServer');
        })
        .catch(() => {});
    }, SLOW_AFTER_MS - CHECK_AHEAD_MS);
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      active = false;
      clearTimeout(check);
      clearTimeout(timer);
    };
  }, [busy]);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setBack(false);
      return undefined;
    }
    if (!wasOffline.current) return undefined;
    wasOffline.current = false;
    setBack(true);
    const timer = setTimeout(() => setBack(false), BACK_ONLINE_MS);
    return () => clearTimeout(timer);
  }, [online]);

  const kind = !online ? 'offline' : slow ? (cause ?? 'slow') : back ? 'back' : null;

  useEffect(() => {
    if (!kind) return undefined;
    const { message, ...options } = NOTICES[kind];
    const key = enqueueSnackbar(message, { ...options, persist: true, preventDuplicate: false });
    return () => closeSnackbar(key);
  }, [kind, enqueueSnackbar, closeSnackbar]);

  return null;
}
