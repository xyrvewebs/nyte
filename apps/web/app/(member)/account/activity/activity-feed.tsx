"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import type { Database } from "@nyte/shared";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

const TYPE_LABELS: Record<string, string> = {
  order_status: "Order",
  nytecoin: "NYTECoin",
  gift_created: "Gift",
  gift_claimed: "Gift",
  gift_declined: "Gift",
  subscription_changed: "Membership",
};

const TYPE_ICON: Record<string, React.ReactNode> = {
  order_status: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M13 7H3M13 7l-3-3M13 7l-3 3" />
      <rect x="1" y="2" width="14" height="12" rx="2" />
    </svg>
  ),
  nytecoin: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v1m0 4v1M6.5 6.5C6.5 5.7 7.2 5.3 8 5.3s1.5.5 1.5 1.2S8.8 7.7 8 7.7s-1.5.5-1.5 1.2S7.2 10.7 8 10.7s1.5-.4 1.5-1.2" />
    </svg>
  ),
  gift_created: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
      <rect x="2" y="7" width="12" height="8" rx="1" />
      <path d="M14 4H2v3h12V4z" />
      <path d="M8 4V15M8 4c0-1.1.9-2 2-2s2 .9 2 2H8zM8 4c0-1.1-.9-2-2-2s-2 .9-2 2h4z" />
    </svg>
  ),
};

function getIcon(type: string) {
  return TYPE_ICON[type] ?? TYPE_ICON.order_status;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function groupByDate(notifications: Notification[]): { date: string; items: Notification[] }[] {
  const groups: Map<string, Notification[]> = new Map();
  for (const n of notifications) {
    const key = formatDate(n.created_at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(n);
  }
  return Array.from(groups.entries()).map(([date, items]) => ({ date, items }));
}

export function ActivityFeed({
  initialNotifications,
  disableRealtime = false,
}: {
  initialNotifications: Notification[];
  /** Demo mode has nothing real to subscribe to. */
  disableRealtime?: boolean;
}) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [, startTransition] = useTransition();
  const supabase = createClient();

  const hasUnread = notifications.some((n) => !n.read_at);

  // Realtime: prepend new notifications
  useEffect(() => {
    if (disableRealtime) return;

    const channel = supabase
      .channel("activity:feed")
      .on<Notification>(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          setNotifications((prev) => [payload.new, ...prev]);
        }
      )
      .on<Notification>(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications" },
        (payload) => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === payload.new.id ? payload.new : n))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disableRealtime]);

  async function markAllRead() {
    startTransition(() => {
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() }))
      );
    });
    await fetch("/api/mark-all-notifications-read", { method: "POST" });
  }

  async function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
    await fetch("/api/mark-notification-read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notification_id: id }),
    });
  }

  const groups = groupByDate(notifications);

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-nyte-border bg-nyte-surface">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-nyte-border" aria-hidden="true">
            <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
          </svg>
        </div>
        <p className="mt-4 text-sm text-nyte-muted">No activity yet</p>
        <p className="mt-1 text-xs text-nyte-border">
          Your order updates, NYTECoin earnings, and gift events will appear here.
        </p>
      </div>
    );
  }

  return (
    <div>
      {hasUnread && (
        <div className="mb-6 flex items-center justify-between">
          <p className="text-xs text-nyte-muted">
            {notifications.filter((n) => !n.read_at).length} unread
          </p>
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs text-nyte-muted transition-colors hover:text-nyte-gold"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M2 8l4 4L14 3" />
              <path d="M6 8l4 4 4-9" />
            </svg>
            Mark all read
          </button>
        </div>
      )}

      <div className="space-y-8">
        {groups.map(({ date, items }) => (
          <section key={date}>
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-nyte-muted">{date}</h2>
            <div className="divide-y divide-nyte-border overflow-hidden rounded-card border border-nyte-border bg-nyte-surface">
              {items.map((n) => {
                const isUnread = !n.read_at;
                const label = TYPE_LABELS[n.type] ?? "Activity";
                const inner = (
                  <div
                    className={cn(
                      "flex gap-4 px-4 py-4 transition-colors",
                      isUnread ? "bg-nyte-gold/[0.04] hover:bg-nyte-gold/[0.07]" : "hover:bg-nyte-surface-raised"
                    )}
                  >
                    {/* Icon */}
                    <div className={cn(
                      "mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border",
                      isUnread
                        ? "border-nyte-gold/35 bg-nyte-gold/10 text-nyte-gold"
                        : "border-nyte-border bg-nyte-surface-raised text-nyte-muted"
                    )}>
                      {getIcon(n.type)}
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase tracking-wider text-nyte-muted">{label}</span>
                            {isUnread && (
                              <span className="h-1.5 w-1.5 rounded-full bg-nyte-gold" aria-hidden="true" />
                            )}
                          </div>
                          <p className={cn(
                            "mt-0.5 text-sm",
                            isUnread ? "font-medium text-nyte-offwhite" : "text-nyte-muted"
                          )}>
                            {n.title}
                          </p>
                          {n.body && (
                            <p className="mt-0.5 text-xs text-nyte-muted">{n.body}</p>
                          )}
                        </div>
                        <time
                          dateTime={n.created_at}
                          className="flex-shrink-0 text-[10px] text-nyte-border"
                        >
                          {formatTime(n.created_at)}
                        </time>
                      </div>
                    </div>
                  </div>
                );

                return n.href ? (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => { if (isUnread) markRead(n.id); }}
                    className="block"
                  >
                    {inner}
                  </Link>
                ) : (
                  <div
                    key={n.id}
                    onClick={() => { if (isUnread) markRead(n.id); }}
                    role={isUnread ? "button" : undefined}
                    tabIndex={isUnread ? 0 : undefined}
                    className={isUnread ? "cursor-pointer" : undefined}
                  >
                    {inner}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
