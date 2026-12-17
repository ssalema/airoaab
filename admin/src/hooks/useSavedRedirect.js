import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

/** Leaves an editor after saving, without the unsaved-changes warning. */
export function useSavedRedirect() {
  const navigate = useNavigate();
  const [target, setTarget] = useState(null);
  useEffect(() => {
    if (target) navigate(target, { replace: true });
  }, [target, navigate]);
  return { saved: target !== null, leaveTo: setTarget };
}
