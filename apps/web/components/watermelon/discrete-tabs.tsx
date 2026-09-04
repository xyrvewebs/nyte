// Sourced from Watermelon UI (registry.watermelon.sh/r/discrete-tabs.json).
// Modified from upstream:
// - cn import points at the isolated watermelon-utils helper (@/lib/utils
//   doesn't exist in this repo).
// - Removed a stray `tabIndex={0}` on the inner <div> — it created a second,
//   inert tab stop (no handler attached) right after the real <button>,
//   which already handles click/Enter/Space natively.
// - Hardcoded zinc/light colors (+ their `dark:` counterparts, which never
//   activate — this site has no `darkMode: 'class'` config) swapped for
//   nyte-* tokens; the shine-sweep gradient uses a gold tint instead of white.
'use client';

import { useEffect, useState, type FC, type ReactNode } from 'react';

import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/watermelon-utils';

export interface DiscreteTabItem {
  id: string;
  icon: ReactNode;
  label: string;
  activeColor: string;
}

interface DiscreteTabsProps {
  tabs: DiscreteTabItem[];
  onTabChange?: (tabId: string) => void;
  defaultTab?: string;
}

export const DiscreteTabs: FC<DiscreteTabsProps> = ({
  tabs,
  onTabChange,
  defaultTab,
}) => {
  const [activeTab, setActiveTab] = useState<string>(defaultTab || tabs[0]?.id);
  const [shine, setShine] = useState<boolean>(false);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    if (onTabChange) onTabChange(tabId);
  };

  useEffect(() => {
    const timer = setTimeout(() => setShine(true), 600);
    return () => {
      clearTimeout(timer);
      setShine(false);
    };
  }, [activeTab]);

  return (
    <motion.div
      layout
      role="tablist"
      className="mx-auto flex w-fit items-center justify-center gap-2 overflow-hidden rounded-full py-6"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => handleTabClick(tab.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTabClick(tab.id);
              }
            }}
            className="relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nyte-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-nyte-bg rounded-full"
          >
            <motion.div
              layout="position"
              transition={{
                type: 'spring',
                stiffness: 210,
                damping: 18,
                mass: 1,
              }}
              className="flex h-16 w-full items-center justify-center"
            >
              <div
                className={cn(
                  'flex h-12 items-center justify-center rounded-full border border-nyte-border bg-nyte-surface px-3 transition-colors',
                  isActive && 'border-nyte-gold/40 bg-nyte-surface-raised',
                )}
              >
                <motion.div
                  className={cn(
                    'flex items-center justify-center transition-colors duration-300',
                    isActive ? tab.activeColor : 'text-nyte-muted',
                  )}
                >
                  {tab.icon}
                </motion.div>

                <motion.span
                  animate={{
                    width: isActive ? 'auto' : 0,
                    opacity: isActive ? 1 : 0,
                    marginLeft: isActive ? 8 : 0,
                  }}
                  className={cn(
                    'relative overflow-hidden text-xl font-semibold whitespace-nowrap transition-colors duration-300',
                    isActive ? tab.activeColor : 'text-nyte-offwhite',
                  )}
                >
                  {tab.label}

                  <AnimatePresence>
                    {isActive && shine && (
                      <motion.span
                        initial={{ left: '-120%' }}
                        animate={{ left: '120%' }}
                        transition={{
                          duration: 0.5,
                          ease: 'linear',
                        }}
                        className="absolute top-0 bottom-0 w-16 bg-linear-to-r from-transparent via-nyte-gold/25 to-transparent"
                      />
                    )}
                  </AnimatePresence>
                </motion.span>
              </div>
            </motion.div>
          </button>
        );
      })}
    </motion.div>
  );
};
