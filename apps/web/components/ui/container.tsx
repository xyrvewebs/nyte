import { cn } from "@/lib/cn";

type ContainerSize = "default" | "narrow";

const SIZE_CLASSES: Record<ContainerSize, string> = {
  default: "max-w-6xl",
  narrow: "max-w-3xl",
};

export function Container({
  className,
  children,
  size = "default",
}: {
  className?: string;
  children: React.ReactNode;
  size?: ContainerSize;
}) {
  return (
    <div className={cn("mx-auto w-full px-6", SIZE_CLASSES[size], className)}>{children}</div>
  );
}
