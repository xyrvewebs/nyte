"use client";

import ExpandableEventCard from "@/components/watermelon/expandable-event-card";
import { Badge } from "@/components/ui/badge";
import { placeholderImageDataUri } from "@/lib/placeholder-image";
import { cn } from "@/lib/cn";

type City = {
  name: string;
  status: "live" | "soon";
  tagline: string;
  description: string;
};

export function CityCard({ city }: { city: City }) {
  return (
    <div className="relative">
      <ExpandableEventCard
        imageSrc={placeholderImageDataUri(city.name, 480, 320)}
        title={city.name}
        description={city.tagline}
        content={
          <div className="space-y-4">
            <p>{city.description}</p>
            <p className={cn("text-xs font-medium uppercase tracking-wider", city.status === "live" ? "text-primary" : "text-muted-foreground")}>
              {city.status === "live" ? "Live now" : "Coming soon"}
            </p>
          </div>
        }
      />
      <div className="pointer-events-none absolute right-3 top-3">
        <Badge variant={city.status === "live" ? "promo" : "neutral"}>
          {city.status === "live" ? "Live" : "Soon"}
        </Badge>
      </div>
    </div>
  );
}
