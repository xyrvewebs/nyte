"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import type { Database } from "@nyte/shared";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

function BellIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
    </svg>
  );
}

function CheckAllIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M2 12l5 5L22 4" />
      <path d="M9 12l5 5L22 7" />
    </svg>
  );
}

const ICON_MAP: Record<string, string> = {
  order_status: "📦",
  nytecoin: "🪙",
  gift_created: "🎁",
  gift_claimed: "✅",
  gift_declined: "✗",
};

function typeIcon(type: string) {
  return ICON_MAP[type] ?? "•";
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Realtime: keep unread count in sync without polling
  useEffect(() => {
    const channel = supabase
      .channel("notifications:unread")
      .on<Notification>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => {
          setUnread((n) => n + 1);
          if (open) {
            fetchNotifications();
          }
        }
      )
      .on<Notification>(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications" },
        (payload) => {
          if (payload.new.read_at) {
            setNotifications((prev) =>
              prev.map((n) => (n.id === payload.new.id ? { ...n, read_at: payload.new.read_at } : n))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  async function fetchNotifications() {
    setLoading(true);
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    setNotifications(data ?? []);
    setLoaded(true);
    setLoading(false);
    // Recalculate unread from fresh data
    setUnread((data ?? []).filter((n) => !n.read_at).length);
  }

  function handleOpen() {
    setOpen((o) => {
      if (!o && !loaded) fetchNotifications();
      return !o;
    });
  }

  async function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
    setUnread((u) => Math.max(0, u - 1));
    await fetch("/api/mark-notification-read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notification_id: id }),
    });
  }

  async function markAllRead() {
    startTransition(() => {
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() }))
      );
      setUnread(0);
    });
    await fetch("/api/mark-all-notifications-read", { method: "POST" });
  }

  const hasUnread = unread > 0;

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={handleOpen}
        aria-label={hasUnread ? `${unread} unread notification${unread > 1 ? "s" : ""}` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        className="relative rounded-md p-2 text-nyte-muted transition-colors hover:text-nyte-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nyte-gold focus-visible:ring-offset-2 focus-visible:ring-offset-nyte-bg"
      >
        <BellIcon className="h-5 w-5" />
        {hasUnread && (
          <span
            className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-nyte-gold text-[9px] font-bold text-black"
            aria-hidden="true"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-card border border-nyte-border bg-nyte-surface shadow-elevation-3 sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-nyte-border px-4 py-3">
            <span className="text-sm font-medium text-nyte-offwhite">Notifications</span>
            {hasUnread && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1.5 text-xs text-nyte-muted transition-colors hover:text-nyte-gold"
              >
                <CheckAllIcon />
                Mark all read
              </button>
            )}
          </div>

          {/* Body */}
          <div className="max-h-[min(480px,80vh)] overflow-y-auto">
            {loading && (
              <div className="space-y-px p-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3 rounded-card px-3 py-3">
                    <div className="h-7 w-7 flex-shrink-0 animate-pulse rounded-full bg-nyte-surface-raised" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-nyte-surface-raised" />
                      <div className="h-2.5 w-1/2 animate-pulse rounded bg-nyte-surface-raised" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && notifications.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <BellIcon className="h-8 w-8 text-nyte-border" />
                <p className="mt-3 text-sm text-nyte-muted">No notifications yet</p>
                <p className="mt-0.5 text-xs text-nyte-border">
                  Order updates, rewards, and gift activity appear here.
                </p>
              </div>
            )}

            {!loading && notifications.length > 0 && (
              <div className="p-2">
                {notifications.map((n) => {
                  const isUnread = !n.read_at;
                  const inner = (
                    <div
                      className={cn(
                        "flex gap-3 rounded-card px-3 py-3 transition-colors",
                        isUnread
                          ? "bg-nyte-gold/5 hover:bg-nyte-gold/8"
                          : "hover:bg-nyte-surface-raised"
                      )}
                    >
                      {/* Icon bubble */}
                      <div className={cn(
                        "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border text-sm",
                        isUnread
                          ? "border-nyte-gold/30 bg-nyte-gold/10"
                          : "border-nyte-border bg-nyte-surface-raised"
                      )}>
                        <span aria-hidden="true">{typeIcon(n.type)}</span>
                      </div>

                      {/* Text */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn(
                            "text-sm leading-snug",
                            isUnread ? "font-medium text-nyte-offwhite" : "text-nyte-muted"
                          )}>
                            {n.title}
                          </p>
                          {isUnread && (
                            <span className="mt-0.5 h-2 w-2 flex-shrink-0 rounded-full bg-nyte-gold" aria-hidden="true" />
                          )}
                        </div>
                        {n.body && (
                          <p className="mt-0.5 text-xs text-nyte-muted line-clamp-2">{n.body}</p>
                        )}
                        <p className="mt-1 text-[10px] text-nyte-border">{relativeTime(n.created_at)}</p>
                      </div>
                    </div>
                  );

                  return n.href ? (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => {
                        setOpen(false);
                        if (isUnread) markRead(n.id);
                      }}
                      className="block"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <button
                      key={n.id}
                      onClick={() => isUnread && markRead(n.id)}
                      className="w-full text-left"
                    >
                      {inner}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-nyte-border px-4 py-2.5">
            <Link
              href="/account/activity"
              onClick={() => setOpen(false)}
              className="text-xs text-nyte-muted transition-colors hover:text-nyte-gold"
            >
              View all activity →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
