import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import {
  Download,
  ArrowRight,
  Trash2,
  Edit3,
  Copy,
  AlertTriangle,
  CheckCircle,
  MessageCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CleaningReport {
  original_rows: number;
  final_rows: number;
  missing_values_fixed: number;
  duplicates_detected: number;
  outliers_detected: number;
  columns_fixed: string[];
}

export default function CleaningPage() {
  const navigate = useNavigate();
  const [cleaningReport, setCleaningReport] = useState<CleaningReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCleanData = async () => {
    const fileId = localStorage.getItem('file_id');
    
    if (!fileId) {
      setError('No file ID found. Please upload a file first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:8000/clean-data?file_id=${fileId}`, {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        setCleaningReport(data);
        console.log('Cleaning report:', data);
      } else {
        setError('Failed to clean data');
      }
    } catch (err) {
      setError('Error connecting to backend');
      console.error('Error cleaning data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const fileId = localStorage.getItem('file_id');
    if (fileId) {
      window.location.href = `http://localhost:8000/download-cleaned?file_id=${fileId}`;
    }
  };

  const cleaningStats = cleaningReport ? [
    {
      icon: Trash2,
      label: "Rows Removed",
      before: cleaningReport.original_rows.toLocaleString(),
      after: cleaningReport.final_rows.toLocaleString(),
      change: `${cleaningReport.final_rows - cleaningReport.original_rows}`,
    },
    {
      icon: Edit3,
      label: "Missing Values Fixed",
      before: cleaningReport.missing_values_fixed.toLocaleString(),
      after: "0",
      change: `-${cleaningReport.missing_values_fixed}`,
    },
    {
      icon: Copy,
      label: "Duplicates Removed",
      before: (cleaningReport.duplicates_removed || 0).toLocaleString(),
      after: "0",
      change: cleaningReport.duplicates_removed === 0 ? "None" : `-${cleaningReport.duplicates_removed}`,
    },
    {
      icon: AlertTriangle,
      label: "Outliers Capped",
      before: (cleaningReport.outliers_capped || 0).toLocaleString(),
      after: "Within bounds",
      change: cleaningReport.outliers_capped === 0 ? "None" : `${cleaningReport.outliers_capped} capped`,
    },
  ] : [
    {
      icon: Trash2,
      label: "Rows Removed",
      before: "-",
      after: "-",
      change: "-",
    },
    {
      icon: Edit3,
      label: "Missing Values Fixed",
      before: "-",
      after: "-",
      change: "-",
    },
    {
      icon: Copy,
      label: "Duplicates Detected",
      before: "-",
      after: "-",
      change: "-",
    },
    {
      icon: AlertTriangle,
      label: "Outliers Detected",
      before: "-",
      after: "-",
      change: "-",
    },
  ];

  const sampleData = [
    { id: 1, name: "Acme Corp", revenue: "$125,400", date: "2024-01-15", status: "Active" },
    { id: 2, name: "TechFlow Inc", revenue: "$89,200", date: "2024-01-16", status: "Active" },
    { id: 3, name: "DataPrime", revenue: "$201,800", date: "2024-01-17", status: "Pending" },
    { id: 4, name: "CloudNine", revenue: "$156,300", date: "2024-01-18", status: "Active" },
    { id: 5, name: "InnovateTech", revenue: "$78,900", date: "2024-01-19", status: "Inactive" },
  ];

  const getStatusBadge = (status: string) => {
    if (status === "Active") {
      return "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success";
    }
    if (status === "Pending") {
      return "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning";
    }
    return "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive";
  };

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Data Cleaning & Preparation"
          description="Clean your data using AI-powered techniques and see improvements."
          actions={
            <div className="flex gap-3">
              {!cleaningReport ? (
                <Button onClick={handleCleanData} disabled={loading}>
                  {loading ? 'Cleaning...' : 'Clean Data'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={handleDownload}>
                    <Download className="w-4 h-4" />
                    Download Cleaned Dataset
                  </Button>
                  <Button variant="outline" onClick={() => {
                    const fileId = localStorage.getItem('file_id');
                    navigate(`/chat?fileId=${fileId}`);
                  }}>
                    <MessageCircle className="w-4 h-4" />
                    Chat with AI
                  </Button>
                  <Button onClick={() => navigate('/insights')}>
                    View Insights
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          }
        />

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive">{error}</p>
          </div>
        )}

        {!cleaningReport && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Click "Clean Data" to start the cleaning process.</p>
          </div>
        )}

        {(cleaningReport || loading) && (
          <>
            {/* Cleaning Summary */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cleaningStats.map((stat, index) => (
            <SectionCard key={index} className="animate-slide-up">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-semibold text-foreground">
                      {stat.after}
                    </span>
                    <span className="text-sm text-success font-medium">
                      {stat.change}
                    </span>
                  </div>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>

        {/* Before/After Comparison */}
        {cleaningReport && (
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <SectionCard title="Raw Data Summary">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Total Rows</span>
                <span className="font-medium text-foreground">{cleaningReport.original_rows.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Missing Values</span>
                <span className="font-medium text-destructive">{cleaningReport.missing_values_fixed.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Duplicates</span>
                <span className="font-medium text-warning">{(cleaningReport.duplicates_removed || 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Outliers</span>
                <span className="font-medium text-warning">{(cleaningReport.outliers_capped || 0).toLocaleString()}</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Cleaned Data Summary">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Total Rows</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{cleaningReport.final_rows.toLocaleString()}</span>
                  <CheckCircle className="w-4 h-4 text-success" />
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Missing Values</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-success">0</span>
                  <CheckCircle className="w-4 h-4 text-success" />
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground">Columns Fixed</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-success">{cleaningReport.columns_fixed.length}</span>
                  <CheckCircle className="w-4 h-4 text-success" />
                </div>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground">Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success">Cleaned</span>
              </div>
            </div>
          </SectionCard>
        </div>
        )}

        {/* Data Preview Table */}
        {cleaningReport && (
        <SectionCard
          title="Cleaned Data Preview"
          description="Sample of your cleaned dataset"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sampleData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.id}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.revenue}</TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>
                      <span className={getStatusBadge(row.status)}>
                        {row.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>
        )}
        </>
        )}
      </div>
    </DashboardLayout>
  );
}
