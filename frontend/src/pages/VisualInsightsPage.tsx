import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

interface NumericStats {
  min: number;
  max: number;
  mean: number;
  median: number;
}

interface EdaData {
  numeric_columns: Record<string, NumericStats>;
  categorical_columns: Record<string, Record<string, number>>;
  correlations: Record<string, Record<string, number>>;
}

export default function VisualInsightsPage() {
  const navigate = useNavigate();
  const [edaData, setEdaData] = useState<EdaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEdaData = async () => {
      const fileId = localStorage.getItem('file_id');
      
      if (!fileId) {
        setError('No file ID found. Please upload a file first.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/eda-data?file_id=${fileId}`);
        const data = await response.json();

        if (response.ok) {
          setEdaData(data);
          console.log('EDA data loaded:', data);
        } else {
          setError('Failed to load EDA data');
        }
      } catch (err) {
        setError('Error connecting to backend');
        console.error('Error fetching EDA data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEdaData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading EDA data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !edaData) {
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

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <PageHeader
          title="Visual Insights & EDA"
          description="Automated exploratory data analysis showing patterns, trends, and relationships in your data."
          actions={
            <Button onClick={() => navigate('/ml')}>
              View ML Insights
              <ArrowRight className="w-4 h-4" />
            </Button>
          }
        />

        {/* Numeric Columns Stats */}
        {Object.keys(edaData.numeric_columns).length > 0 && (
          <>
            <h3 className="text-lg font-semibold text-foreground mb-4">Numeric Column Statistics</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {Object.entries(edaData.numeric_columns).map(([colName, stats]) => (
                <SectionCard key={colName} className="animate-slide-up">
                  <h4 className="font-medium text-foreground mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    {colName}
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Min</span>
                      <span className="font-medium text-foreground">{stats.min.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Max</span>
                      <span className="font-medium text-foreground">{stats.max.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Mean</span>
                      <span className="font-medium text-foreground">{stats.mean.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Median</span>
                      <span className="font-medium text-foreground">{stats.median.toFixed(2)}</span>
                    </div>
                  </div>
                </SectionCard>
              ))}
            </div>
          </>
        )}

        {/* Categorical Columns */}
        {Object.keys(edaData.categorical_columns).length > 0 && (
          <>
            <h3 className="text-lg font-semibold text-foreground mb-4">Categorical Column Distribution</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {Object.entries(edaData.categorical_columns).map(([colName, counts]) => (
                <SectionCard key={colName} className="animate-slide-up">
                  <h4 className="font-medium text-foreground mb-4">{colName}</h4>
                  <div className="space-y-2">
                    {Object.entries(counts).map(([value, count]) => {
                      const maxCount = Math.max(...Object.values(counts));
                      const percentage = (count / maxCount) * 100;
                      return (
                        <div key={value}>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-muted-foreground truncate">{value}</span>
                            <span className="text-sm font-medium text-foreground">{count}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all duration-300" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              ))}
            </div>
          </>
        )}

        {/* Correlation Matrix */}
        {Object.keys(edaData.correlations).length > 0 && (
          <>
            <h3 className="text-lg font-semibold text-foreground mb-4">Correlation Matrix</h3>
            <SectionCard className="mb-8">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium text-foreground">Column</th>
                      {Object.keys(Object.values(edaData.correlations)[0] || {}).map(col => (
                        <th key={col} className="text-center py-3 px-4 font-medium text-foreground">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(edaData.correlations).map(([col1, correlations]) => (
                      <tr key={col1} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4 font-medium text-foreground">{col1}</td>
                        {Object.entries(correlations).map(([col2, value]) => {
                          const color = value > 0.5 ? 'text-success' : value < -0.5 ? 'text-destructive' : 'text-muted-foreground';
                          return (
                            <td key={col2} className={`py-3 px-4 text-center font-medium ${color}`}>
                              {value.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
