"use client";

import { useEffect } from "react";
import { useApi } from "./useApi";

const REFRESH_MS = 60 * 1000;

// Notifications and menu counts. They refresh each minute, but only while the tab is open in front of the user.
export const useInbox = (enabled = true) => {
  const { data, reload } = useApi(enabled ? "/inbox" : null);

  useEffect(() => {
    if (!enabled) return undefined;
    const refresh = () => document.visibilityState === "visible" && reload();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, reload]);

  return { items: data?.items || [], unread: data?.unread || 0, badges: data?.badges || {}, ready: Boolean(data), reload };
};
