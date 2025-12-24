import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Download,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Calendar,
  BarChart3,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface InsightsResponse {
  insights: string[];
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const [insights, setInsights] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);

  useEffect(() => {
    const fetchInsights = async () => {
      const storedFileId = localStorage.getItem('file_id');
      setFileId(storedFileId);
      
      if (!storedFileId) {
        setError('No file ID found. Please upload a file first.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/insights?file_id=${storedFileId}`);
        const data: InsightsResponse = await response.json();

        if (response.ok) {
          setInsights(data.insights);
          console.log('Insights loaded:', data.insights);
        } else {
          setError('Failed to load insights');
        }
      } catch (err) {
        setError('Error connecting to backend');
        console.error('Error fetching insights:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  const handleDownloadReport = () => {
    if (fileId) {
      window.location.href = `http://localhost:8000/download-report?file_id=${fileId}`;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading insights...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || insights.length === 0) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-destructive mb-4">{error || 'No insights available'}</p>
            <Button onClick={() => navigate('/upload')}>Back to Upload</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Insight Report"
          description="Your comprehensive analysis summary, ready for export and sharing."
          actions={
            <div className="flex gap-3">
              <Button variant="outline">
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
              <Button>
                <FileText className="w-4 h-4" />
                Download TXT
              </Button>
            </div>
          }
        />

        {/* Report Header */}
        <SectionCard className="mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foreground">AutoInsight AI Analysis Report</h2>
                <p className="text-muted-foreground">Comprehensive data analysis summary</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              Generated on {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </SectionCard>

        {/* Key Insights */}
        <SectionCard
          title="Key Insights"
          description="AI-generated insights from your data analysis"
          className="mb-6"
        >
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
                <p className="text-foreground">{insight}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Summary Stats */}
        <SectionCard title="Analysis Summary">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-primary">{insights.length}</p>
              <p className="text-sm text-muted-foreground mt-1">Key Insights Generated</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-success">✓</p>
              <p className="text-sm text-muted-foreground mt-1">Analysis Complete</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/50">
              <p className="text-3xl font-bold text-foreground">{new Date().toLocaleDateString()}</p>
              <p className="text-sm text-muted-foreground mt-1">Report Date</p>
            </div>
          </div>
        </SectionCard>

        {/* Export Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 p-6 bg-muted rounded-xl">
          <p className="text-muted-foreground text-center sm:text-left">
            Export your complete analysis for sharing with stakeholders
          </p>
          <div className="flex gap-3">
            <Button size="lg" onClick={handleDownloadReport} disabled={!fileId}>
              <Download className="w-4 h-4" />
              Download Report (PDF)
            </Button>
            <Button variant="outline" size="lg" disabled={!fileId}>
              <FileText className="w-4 h-4" />
              Export as TXT
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
