import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { MetricCard } from "@/components/shared/MetricCard";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import {
  Rows3,
  Columns3,
  AlertTriangle,
  Copy,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

interface HealthData {
  rows: number;
  columns: number;
  missing_cells: number;
  missing_percentage: number;
  duplicate_rows: number;
  memory_mb: number;
  health_score: number;
}

export default function DataHealthPage() {
  const navigate = useNavigate();
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHealthData = async () => {
      const fileId = localStorage.getItem('file_id');
      
      if (!fileId) {
        setError('No file ID found. Please upload a file first.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/health-data?file_id=${fileId}`);
        const data = await response.json();

        if (response.ok) {
          setHealthData(data);
          console.log('Health data loaded:', data);
        } else {
          setError('Failed to load health data');
        }
      } catch (err) {
        setError('Error connecting to backend');
        console.error('Error fetching health data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHealthData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading health data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !healthData) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-destructive mb-4">{error || 'No data available'}</p>
            <Button onClick={() => navigate('/upload')}>Back to Upload</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const metrics = [
    {
      title: "Total Rows",
      value: healthData.rows.toLocaleString(),
      icon: <Rows3 className="w-5 h-5" />,
      subtitle: "Data records in your file",
    },
    {
      title: "Total Columns",
      value: healthData.columns.toString(),
      icon: <Columns3 className="w-5 h-5" />,
      subtitle: "Data fields detected",
    },
    {
      title: "Missing Data",
      value: `${healthData.missing_percentage.toFixed(1)}%`,
      icon: <AlertTriangle className="w-5 h-5" />,
      subtitle: "Cells with empty values",
      badge: { 
        text: healthData.missing_percentage > 30 ? "High" : healthData.missing_percentage > 10 ? "Moderate" : "Low", 
        variant: (healthData.missing_percentage > 30 ? "destructive" : healthData.missing_percentage > 10 ? "warning" : "success") as const 
      },
    },
    {
      title: "Duplicate Rows",
      value: healthData.duplicate_rows.toString(),
      icon: <Copy className="w-5 h-5" />,
      subtitle: "Potential duplicate rows",
      badge: { 
        text: healthData.duplicate_rows > 0 ? "Found" : "None", 
        variant: (healthData.duplicate_rows > 0 ? "warning" : "success") as const 
      },
    },
  ];

  const issues = [
    {
      type: "warning",
      title: "High missing values in 'Revenue' column",
      description: "23% of values are missing. Consider data imputation or removal.",
      icon: AlertCircle,
    },
    {
      type: "warning",
      title: "Mixed data types in 'Date' column",
      description: "Contains both date strings and numeric values. Needs standardization.",
      icon: AlertCircle,
    },
    {
      type: "success",
      title: "No critical duplicates detected",
      description: "Your dataset has minimal duplicate entries.",
      icon: CheckCircle,
    },
    {
      type: "error",
      title: "Invalid entries in 'Email' column",
      description: "142 entries don't match valid email format.",
      icon: XCircle,
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Data Health Overview"
          description="This section summarizes the overall health and reliability of your dataset."
          actions={
            <Button onClick={() => navigate('/cleaning')}>
              Proceed to Cleaning
              <ArrowRight className="w-4 h-4" />
            </Button>
          }
        />

        {/* Quality Score */}
        <div className="mb-8">
          <SectionCard>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-muted"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${healthData.health_score * 3.52} 352`}
                    className="text-primary transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-3xl font-bold text-foreground">{Math.round(healthData.health_score)}</span>
                    <span className="text-muted-foreground">/100</span>
                  </div>
                </div>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-semibold text-foreground">Data Quality Score</h3>
                </div>
                <p className="text-muted-foreground mb-4">
                  Your dataset is in good condition with a few areas that need attention.
                  Address the warnings below to improve data quality.
                </p>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">Good Quality</span>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Metric Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {metrics.map((metric, index) => (
            <MetricCard
              key={index}
              {...metric}
              className="animate-slide-up"
            />
          ))}
        </div>

        {/* Issues List */}
        <SectionCard
          title="Data Quality Issues"
          description="Detected issues that may affect your analysis"
        >
          <div className="space-y-3">
            {issues.map((issue, index) => {
              const bgColors = {
                success: "bg-success/5 border-success/20",
                warning: "bg-warning/5 border-warning/20",
                error: "bg-destructive/5 border-destructive/20",
              };
              const iconColors = {
                success: "text-success",
                warning: "text-warning",
                error: "text-destructive",
              };
              
              return (
                <div
                  key={index}
                  className={`flex items-start gap-4 p-4 rounded-lg border ${bgColors[issue.type as keyof typeof bgColors]} animate-fade-in`}
                >
                  <issue.icon
                    className={`w-5 h-5 mt-0.5 shrink-0 ${iconColors[issue.type as keyof typeof iconColors]}`}
                  />
                  <div>
                    <h4 className="font-medium text-foreground">{issue.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {issue.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}
