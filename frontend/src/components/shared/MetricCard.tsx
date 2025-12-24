import { ReactNode, CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle?: string;
  badge?: {
    text: string;
    variant: "success" | "warning" | "destructive" | "info";
  };
  className?: string;
  style?: CSSProperties;
}

export function MetricCard({
  title,
  value,
  icon,
  subtitle,
  badge,
  className,
  style,
}: MetricCardProps) {
  const badgeClasses = {
    success: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success",
    warning: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning",
    destructive: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive",
    info: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary",
  };

  return (
    <div className={cn("bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5", className)} style={style}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-foreground">{value}</p>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
          {badge && (
            <div className="mt-3">
              <span className={badgeClasses[badge.variant]}>{badge.text}</span>
            </div>
          )}
        </div>
        <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}
