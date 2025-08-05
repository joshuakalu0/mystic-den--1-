import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain,
  Sparkles,
  Shield,
  Zap,
  Wrench,
  Bug,
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
  FileText,
  Clock,
  BarChart3,
  Bot,
  Code,
  Target
} from "lucide-react";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { codeAnalysisService, AnalysisResult } from "@/lib/codeAnalysis";
import { aiCodeAnalysisService, AIAnalysisResult, AICodeSuggestion } from "@/lib/aiCodeAnalysis";

const suggestionTypeIcons = {
  fix: Bug,
  optimization: Zap,
  refactor: Wrench,
  explanation: Info
};

const suggestionTypeColors = {
  fix: "text-red-600",
  optimization: "text-orange-600",
  refactor: "text-blue-600",
  explanation: "text-purple-600"
};

export default function AICodeReview() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [aiAnalysisResult, setAIAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const repoFullName = searchParams.get('repo');
  const [owner, repo] = repoFullName?.split('/') || [];

  useEffect(() => {
    if (owner && repo) {
      runAnalysis();
    }
  }, [owner, repo]);

  const runAnalysis = async () => {
    if (!owner || !repo) return;

    setIsLoading(true);
    setError(null);

    try {
      // Run standard analysis
      const result = await codeAnalysisService.analyzeRepository(owner, repo);
      setAnalysisResult(result);

      // Run AI analysis on the first few files
      setIsAILoading(true);
      const files = await codeAnalysisService.getRepositoryFiles(owner, repo);
      const firstFile = files[0];
      
      if (firstFile) {
        const aiResult = await aiCodeAnalysisService.analyzeCodeWithAI(
          firstFile.content,
          firstFile.path,
          firstFile.language
        );
        setAIAnalysisResult(aiResult);
      }
    } catch (err) {
      console.error('Analysis failed:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsLoading(false);
      setIsAILoading(false);
    }
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.8) return "text-green-600";
    if (confidence >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 0.9) return "Very High";
    if (confidence >= 0.8) return "High";
    if (confidence >= 0.6) return "Medium";
    return "Low";
  };

  if (!repoFullName) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No repository selected
          </h3>
          <p className="text-muted-foreground">
            Please select a repository to analyze with AI-powered code review.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Brain className="w-8 h-8 text-purple-600" />
              AI Code Review
            </h1>
            <p className="text-muted-foreground mt-2">
              Analyzing {repoFullName} with AI-powered insights...
            </p>
          </div>
          
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Running AI-Powered Analysis
            </h3>
            <p className="text-muted-foreground">
              {isAILoading ? "AI is analyzing your code for deep insights..." : "Scanning repository structure..."}
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-destructive mb-2">
            AI Analysis Failed
          </h3>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={runAnalysis}>Try Again</Button>
        </div>
      </DashboardLayout>
    );
  }

  if (!analysisResult) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <Brain className="w-12 h-12 text-purple-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Ready for AI Analysis
          </h3>
          <p className="text-muted-foreground mb-6">
            Click the button below to start AI-powered code review
          </p>
          <Button onClick={runAnalysis} className="bg-purple-600 hover:bg-purple-700 text-white">
            <Brain className="w-4 h-4 mr-2" />
            Start AI Analysis
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Brain className="w-8 h-8 text-purple-600" />
              AI Code Review
            </h1>
            <p className="text-muted-foreground mt-2">
              AI-powered analysis results for {analysisResult.repository}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={runAnalysis} variant="outline">
              <Sparkles className="w-4 h-4 mr-2" />
              Re-analyze with AI
            </Button>
          </div>
        </div>

        {/* AI vs Standard Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Standard Analysis</CardTitle>
              <Code className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analysisResult.summary.overallScore}/100</div>
              <p className="text-xs text-muted-foreground">
                {analysisResult.totalIssues} issues found
              </p>
              <Progress value={analysisResult.summary.overallScore} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Analysis</CardTitle>
              <Brain className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {aiAnalysisResult?.codeQualityScore || 0}/100
              </div>
              <p className="text-xs text-muted-foreground">
                {aiAnalysisResult?.suggestions.length || 0} AI suggestions
              </p>
              <Progress value={aiAnalysisResult?.codeQualityScore || 0} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        {/* AI Summary */}
        {aiAnalysisResult && (
          <Card className="border-purple-200 bg-purple-50/50 dark:bg-purple-950/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-600">
                <Bot className="w-5 h-5" />
                AI Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground">{aiAnalysisResult.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Tabbed Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="ai-suggestions">
                  <Brain className="w-4 h-4 mr-1" />
                  AI Suggestions
                </TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-5 h-5 text-red-600" />
                        <h3 className="font-medium">Security</h3>
                      </div>
                      <div className="text-2xl font-bold">{analysisResult.issuesByCategory.security}</div>
                      <p className="text-sm text-muted-foreground">Issues found</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-5 h-5 text-orange-600" />
                        <h3 className="font-medium">Performance</h3>
                      </div>
                      <div className="text-2xl font-bold">{analysisResult.issuesByCategory.performance}</div>
                      <p className="text-sm text-muted-foreground">Optimizations</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Wrench className="w-5 h-5 text-blue-600" />
                        <h3 className="font-medium">Maintainability</h3>
                      </div>
                      <div className="text-2xl font-bold">{analysisResult.issuesByCategory.maintainability}</div>
                      <p className="text-sm text-muted-foreground">Improvements</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Bug className="w-5 h-5 text-purple-600" />
                        <h3 className="font-medium">Reliability</h3>
                      </div>
                      <div className="text-2xl font-bold">{analysisResult.issuesByCategory.reliability}</div>
                      <p className="text-sm text-muted-foreground">Bug risks</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Standard Recommendations */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Standard Recommendations</h3>
                  <div className="space-y-2">
                    {analysisResult.summary.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ai-suggestions" className="space-y-6">
                {aiAnalysisResult?.suggestions && aiAnalysisResult.suggestions.length > 0 ? (
                  <div className="space-y-4">
                    {aiAnalysisResult.suggestions.map((suggestion, index) => {
                      const TypeIcon = suggestionTypeIcons[suggestion.type];
                      
                      return (
                        <Card key={index} className="border-l-4 border-l-purple-500">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-2">
                                <TypeIcon className={`w-5 h-5 ${suggestionTypeColors[suggestion.type]}`} />
                                <h3 className="font-semibold">{suggestion.title}</h3>
                                <Badge variant="outline" className="text-xs capitalize">
                                  {suggestion.type}
                                </Badge>
                              </div>
                              <div className="text-right">
                                <div className={`text-sm font-medium ${getConfidenceColor(suggestion.confidence)}`}>
                                  {Math.round(suggestion.confidence * 100)}%
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {getConfidenceLabel(suggestion.confidence)}
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-muted-foreground mb-3">{suggestion.description}</p>
                            
                            {suggestion.code && (
                              <div className="bg-muted p-3 rounded mb-3">
                                <div className="text-xs text-muted-foreground mb-1">Current Code:</div>
                                <code className="text-sm font-mono">{suggestion.code}</code>
                              </div>
                            )}
                            
                            {suggestion.suggestedCode && (
                              <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded mb-3">
                                <div className="text-xs text-green-600 mb-1">Suggested Code:</div>
                                <code className="text-sm font-mono text-green-700 dark:text-green-300">
                                  {suggestion.suggestedCode}
                                </code>
                              </div>
                            )}
                            
                            <div className="flex items-start gap-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded">
                              <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-blue-700 dark:text-blue-300">{suggestion.reasoning}</p>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {isAILoading ? "Generating AI Suggestions..." : "No AI Suggestions"}
                    </h3>
                    <p className="text-muted-foreground">
                      {isAILoading ? "AI is analyzing your code..." : "AI analysis completed with no specific suggestions."}
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="security" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-600" />
                    Security Analysis
                  </h3>
                  {aiAnalysisResult?.securityRisks && (
                    <div className="space-y-3">
                      {aiAnalysisResult.securityRisks.map((risk, index) => (
                        <div key={index} className="flex items-start gap-2 p-3 border border-red-200 bg-red-50/50 dark:bg-red-950/20 rounded-lg">
                          <Shield className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{risk}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="performance" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-600" />
                    Performance Insights
                  </h3>
                  {aiAnalysisResult?.performanceInsights && (
                    <div className="space-y-3">
                      {aiAnalysisResult.performanceInsights.map((insight, index) => (
                        <div key={index} className="flex items-start gap-2 p-3 border border-orange-200 bg-orange-50/50 dark:bg-orange-950/20 rounded-lg">
                          <Zap className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{insight}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {aiAnalysisResult?.bugPredictions && aiAnalysisResult.bugPredictions.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Bug className="w-5 h-5 text-purple-600" />
                      Bug Predictions
                    </h3>
                    <div className="space-y-3">
                      {aiAnalysisResult.bugPredictions.map((prediction, index) => (
                        <div key={index} className="flex items-start gap-2 p-3 border border-purple-200 bg-purple-50/50 dark:bg-purple-950/20 rounded-lg">
                          <Bug className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{prediction}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
