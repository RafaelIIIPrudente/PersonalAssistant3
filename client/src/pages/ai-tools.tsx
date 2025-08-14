import { useQuery } from "@tanstack/react-query";
import { Brain, Edit, Tag, CalendarPlus, Star, Settings, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface AiAction {
  id: string;
  actionType: string;
  description: string;
  createdAt: string;
  entityId?: string;
}

const aiTools = [
  {
    icon: Edit,
    title: "Draft Assistant",
    description: "AI-powered email drafting",
    color: "bg-blue-100 text-blue-600",
    buttonColor: "bg-blue-600/10 text-blue-600 hover:bg-blue-600/20"
  },
  {
    icon: Tag,
    title: "Auto Categorize",
    description: "Smart email organization", 
    color: "bg-purple-100 text-purple-600",
    buttonColor: "bg-purple-600/10 text-purple-600 hover:bg-purple-600/20"
  },
  {
    icon: CalendarPlus,
    title: "Meeting Extractor",
    description: "Auto-schedule from emails",
    color: "bg-orange-100 text-orange-600", 
    buttonColor: "bg-orange-600/10 text-orange-600 hover:bg-orange-600/20"
  },
  {
    icon: Star,
    title: "Priority Scorer",
    description: "Intelligent email ranking",
    color: "bg-green-100 text-green-600",
    buttonColor: "bg-green-600/10 text-green-600 hover:bg-green-600/20"
  }
];

const actionTypeMap = {
  draft: { icon: Edit, color: "bg-blue-100 text-blue-600", label: "Draft" },
  schedule: { icon: CalendarPlus, color: "bg-green-100 text-green-600", label: "Schedule" },
  categorize: { icon: Tag, color: "bg-purple-100 text-purple-600", label: "Categorize" },
  prioritize: { icon: Star, color: "bg-orange-100 text-orange-600", label: "Prioritize" }
};

export default function AITools() {
  const { data: aiActions, isLoading: actionsLoading } = useQuery<AiAction[]>({
    queryKey: ["/api/ai/actions"],
  });

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4 sticky top-0 z-20">
        <h1 className="text-xl font-semibold text-gray-900">AI Tools</h1>
      </header>

      <main className="p-4 bg-gray-50 space-y-6">
        {/* AI Status */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI Assistant Status</h3>
                  <p className="text-sm text-gray-600">Active and learning</p>
                </div>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Processing Efficiency</span>
                <span className="font-medium text-gray-900">94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* AI Tools Grid */}
        <div className="grid grid-cols-2 gap-3">
          {aiTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <Card key={index}>
                <CardContent className="p-4 text-center">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${tool.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">{tool.title}</h4>
                  <p className="text-xs text-gray-600 mb-3">{tool.description}</p>
                  <Button 
                    size="sm" 
                    className={`w-full ${tool.buttonColor} transition-colors`}
                    variant="outline"
                  >
                    Use Tool
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent AI Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Recent AI Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {actionsLoading ? (
              <div className="text-center py-4">
                <div className="text-gray-600">Loading AI actions...</div>
              </div>
            ) : aiActions && aiActions.length > 0 ? (
              aiActions.map((action) => {
                const actionType = actionTypeMap[action.actionType as keyof typeof actionTypeMap] || actionTypeMap.draft;
                const Icon = actionType.icon;
                
                return (
                  <div key={action.id} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${actionType.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{action.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant="outline" className={`text-xs ${actionType.color} border-current`}>
                          {actionType.label}
                        </Badge>
                        <span className="text-xs text-gray-600">{formatTime(action.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-4">
                <div className="text-gray-600">No recent AI actions</div>
                <p className="text-sm text-gray-500 mt-1">AI actions will appear here as they're performed</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Settings */}
        <Button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-900 py-3 rounded-xl font-medium transition-colors">
          <Settings className="w-4 h-4 mr-2" />
          AI Settings & Preferences
        </Button>
      </main>
    </div>
  );
}
