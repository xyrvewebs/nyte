import type { ComponentType } from "react";

type IconGridItem = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
};

export function IconGrid({ items }: { items: readonly IconGridItem[] }) {
  return (
    <ul className="mt-16 divide-y divide-nyte-border border-t border-nyte-border sm:grid sm:grid-cols-2 sm:gap-x-12 sm:divide-y-0 sm:border-t-0">
      {items.map(({ icon: Icon, title, description }) => (
        <li key={title} className="flex gap-5 py-6 sm:border-t sm:border-nyte-border sm:py-7">
          <Icon className="h-6 w-6 flex-none text-nyte-gold" />
          <div>
            <h3 className="font-display text-lg text-nyte-offwhite">{title}</h3>
            <p className="mt-1.5 text-sm text-nyte-muted">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
