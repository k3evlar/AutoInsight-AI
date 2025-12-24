import { ReactNode, CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
  style?: CSSProperties;
}

export function SectionCard({
  title,
  description,
  children,
  className,
  actions,
  style,
}: SectionCardProps) {
  return (
    <div className={cn("bg-card rounded-xl p-6 border border-border shadow-sm", className)} style={style}>
      {(title || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
