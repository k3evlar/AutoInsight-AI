import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Brain,
  Award,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

interface ClassificationResult {
  problem_type: "classification";
  best_model: string;
  accuracy: number;
  logistic_regression_accuracy?: number;
  random_forest_accuracy?: number;
  top_features: Record<string, number>;
}

interface ClusteringResult {
  problem_type: "clustering";
  algorithm: string;
  n_clusters: number;
  cluster_distribution: Record<string, number>;
}

type MLResult = ClassificationResult | ClusteringResult;

export default function MLInsightsPage() {
  const navigate = useNavigate();
  const [mlResult, setMlResult] = useState<MLResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMLResults = async () => {
      const fileId = localStorage.getItem('file_id');
      
      if (!fileId) {
        setError('No file ID found. Please upload a file first.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/ml-run?file_id=${fileId}`, {
          method: 'POST',
        });

        const data = await response.json();

        if (response.ok) {
          setMlResult(data);
          console.log('ML results loaded:', data);
        } else {
          setError('Failed to run ML analysis');
        }
      } catch (err) {
        setError('Error connecting to backend');
        console.error('Error fetching ML results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMLResults();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Running ML analysis...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !mlResult) {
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
          title="Machine Learning Insights"
          description="AI-powered analysis of your data, explained in plain English."
          actions={
            <Button onClick={() => navigate('/reports')}>
              Generate Report
              <ArrowRight className="w-4 h-4" />
            </Button>
          }
        />

        {/* ML Approach Explanation */}
        <SectionCard className="mb-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Analysis Approach: {mlResult.problem_type === 'classification' ? 'Supervised Classification' : 'Unsupervised Clustering'}
              </h3>
              <p className="text-muted-foreground">
                {mlResult.problem_type === 'classification' 
                  ? 'Your dataset contains a target variable, so we applied supervised learning to predict outcomes using multiple classification algorithms.'
                  : 'No target variable detected. We applied unsupervised learning to discover natural groupings and patterns in your data.'
                }
              </p>
            </div>
          </div>
        </SectionCard>

        {/* Classification Results */}
        {mlResult.problem_type === 'classification' && (
          <div className="space-y-6">
            {/* Best Model Card */}
            <SectionCard>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-success/10 text-success shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Best Model</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Algorithm</span>
                      <span className="font-medium text-foreground">{mlResult.best_model}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Accuracy</span>
                      <span className="font-medium text-success text-lg">{(mlResult.accuracy * 100).toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Model Comparison */}
            {mlResult.logistic_regression_accuracy && mlResult.random_forest_accuracy && (
              <SectionCard>
                <h3 className="text-lg font-semibold text-foreground mb-4">Model Comparison</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Logistic Regression</span>
                      <span className="text-sm font-medium text-foreground">{(mlResult.logistic_regression_accuracy * 100).toFixed(2)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${mlResult.logistic_regression_accuracy * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Random Forest</span>
                      <span className="text-sm font-medium text-foreground">{(mlResult.random_forest_accuracy * 100).toFixed(2)}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-success h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${mlResult.random_forest_accuracy * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Top Features */}
            {Object.keys(mlResult.top_features).length > 0 && (
              <SectionCard>
                <h3 className="text-lg font-semibold text-foreground mb-4">Top Features</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  These features have the most influence on the model's predictions:
                </p>
                <div className="space-y-3">
                  {Object.entries(mlResult.top_features).map(([feature, importance]) => (
                    <div key={feature}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">{feature}</span>
                        <span className="text-sm text-muted-foreground">{(importance * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${importance * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* Clustering Results */}
        {mlResult.problem_type === 'clustering' && (
          <div className="space-y-6">
            {/* Clustering Info Card */}
            <SectionCard>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Clustering Analysis</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Algorithm</span>
                      <span className="font-medium text-foreground">{mlResult.algorithm}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Clusters Identified</span>
                      <span className="font-medium text-primary text-lg">{mlResult.n_clusters}</span>
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Cluster Distribution */}
            <SectionCard>
              <h3 className="text-lg font-semibold text-foreground mb-4">Cluster Distribution</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your data has been automatically grouped into {mlResult.n_clusters} clusters based on similar patterns:
              </p>
              <div className="space-y-3">
                {Object.entries(mlResult.cluster_distribution).map(([cluster, count]) => {
                  const totalSamples = Object.values(mlResult.cluster_distribution).reduce((a, b) => a + b, 0);
                  const percentage = (count / totalSamples) * 100;
                  return (
                    <div key={cluster}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-foreground">Cluster {parseInt(cluster) + 1}</span>
                        <span className="text-sm text-muted-foreground">{count.toLocaleString()} samples ({percentage.toFixed(1)}%)</span>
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
          </div>
        )}

        {/* Explanation Note */}
        <div className="mt-8 p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">How to interpret these insights:</strong> {
              mlResult.problem_type === 'classification'
                ? 'The model has been trained to predict outcomes based on your data. Higher accuracy means better predictions. Top features show which variables have the most influence on the predictions.'
                : 'The clustering algorithm has identified natural groupings in your data without any predefined labels. Each cluster represents a group of similar data points that share common characteristics.'
            }
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
