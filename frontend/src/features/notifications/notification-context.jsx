"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/features/auth/auth-context";
import { buildNotifications } from "./build-notifications";

const Context = createContext(null);
const sources = { orders: "marketplace orders", spaces: "growing spaces", batches: "batches", seeds: "seed lots", issues: "issues" };
const keyFor = uid => `krishinest_notification_read_v1_${uid}`;
function readSeen(uid) { try { const value = JSON.parse(localStorage.getItem(keyFor(uid)) || "[]"); return Array.isArray(value) ? value.filter(id => typeof id === "string") : []; } catch { return []; } }

export function NotificationProvider({ children }) {
  const { uid, role, user, isAuthenticated, isLoading: authLoading } = useAuth();
  const currentIdentity = useRef(null);
  currentIdentity.current = `${uid || ""}:${role}:${Boolean(isAuthenticated)}`;
  const [state, setState] = useState({ data: {}, errors: [], loading: false, updated: null });
  const [seen, setSeen] = useState([]);
  const [identity, setIdentity] = useState(null);
  const supported = isAuthenticated && uid && ["farmer", "nursery_owner"].includes(role);
  const refresh = useCallback(async () => {
    if (!supported) return;
    const requestIdentity = currentIdentity.current;
    const calls = [["orders", apiClient.listMarketplaceOrders()]];
    if (role === "nursery_owner") calls.push(["spaces", apiClient.listNurserySheds()], ["batches", apiClient.listNurseryBatches()], ["seeds", apiClient.listSeedLots()], ["issues", apiClient.listNurseryIssues()]);
    const results = await Promise.allSettled(calls.map(([, promise]) => promise));
    if (requestIdentity !== currentIdentity.current) return;
    setState(previous => {
      const data = { ...previous.data }, errors = [];
      results.forEach((result, index) => { const name = calls[index][0]; if (result.status === "fulfilled") data[name] = result.value; else errors.push(sources[name]); });
      return { data, errors, loading: false, updated: new Date().toISOString() };
    });
  }, [supported, role]);
  useEffect(() => {
    if (authLoading) return;
    let active = true, pending = false;
    setState({ data: {}, errors: [], loading: Boolean(supported), updated: null });
    setSeen(supported ? readSeen(uid) : []); setIdentity(supported ? uid : null);
    if (!supported) return;
    const run = async () => { if (!active || pending) return; pending = true; try { await refresh(); } finally { pending = false; } };
    void run();
    const timer = setInterval(() => { if (!document.hidden) void run(); }, 60000);
    const visible = () => { if (!document.hidden) void run(); };
    const storage = event => { if (event.key === keyFor(uid)) setSeen(readSeen(uid)); };
    document.addEventListener("visibilitychange", visible); window.addEventListener("storage", storage);
    return () => { active = false; clearInterval(timer); document.removeEventListener("visibilitychange", visible); window.removeEventListener("storage", storage); };
  }, [uid, role, supported, authLoading, refresh]);
  const categoryKeys = { Orders: "orders", Planting: "planting", Batches: "planting", Seeds: "seeds", "Growing spaces": "spaces", Issues: "issues" };
  const notifications = identity === uid && supported ? buildNotifications(state.data, role).filter(item => user?.notification_preferences?.[categoryKeys[item.source]] !== false) : [];
  const markRead = ids => { const next = [...new Set([...seen, ...ids])].slice(-5000); setSeen(next); try { localStorage.setItem(keyFor(uid), JSON.stringify(next)); } catch {} };
  return <Context.Provider value={{ notifications, seen, markRead, refresh, loading: state.loading, errors: state.errors, updated: state.updated, supported }} >{children}</Context.Provider>;
}
export function useNotifications() { const context = useContext(Context); if (!context) throw new Error("Notifications require a provider."); return context; }
