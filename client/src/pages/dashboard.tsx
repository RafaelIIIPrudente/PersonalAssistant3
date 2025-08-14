import { useQuery } from "@tanstack/react-query";
import { Bot, Mail, AlertTriangle, Calendar, Check, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface DashboardStats {
  unread: number;
  priority: number;
  scheduled: number;
  total: number;
}

interface AiAction {
  id: string;
  actionType: string;
  description: string;
  createdAt: string;
}

export default function Dashboard() {
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: aiActions, isLoading: actionsLoading } = useQuery<AiAction[]>({
    queryKey: ["/api/ai/actions"],
  });

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">AI Assistant</h1>
              <p className="text-sm text-gray-600">{user?.name || "Loading..."}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-4 bg-gray-50 min-h-screen">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? "..." : stats?.unread || 0}
                  </p>
                  <p className="text-sm text-gray-600">Unread Emails</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {statsLoading ? "..." : stats?.priority || 0}
                  </p>
                  <p className="text-sm text-gray-600">High Priority</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Card */}
        <Card className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3 mb-3">
              <Bot className="w-8 h-8" />
              <h3 className="text-lg font-semibold">AI Insights</h3>
            </div>
            <p className="text-sm opacity-90 mb-3">
              You have {stats?.scheduled || 0} meetings scheduled for today. AI has processed {stats?.total || 0} emails and identified {stats?.priority || 0} high-priority items.
            </p>
            <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-white/20">
              View Details
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {actionsLoading ? (
              <div className="text-center text-gray-600 py-4">Loading activities...</div>
            ) : aiActions && aiActions.length > 0 ? (
              aiActions.slice(0, 3).map((action) => (
                <div key={action.id} className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${
                    action.actionType === 'draft' ? 'bg-green-100' :
                    action.actionType === 'schedule' ? 'bg-blue-100' :
                    'bg-orange-100'
                  }`}>
                    {action.actionType === 'draft' ? (
                      <Check className={`w-4 h-4 ${
                        action.actionType === 'draft' ? 'text-green-600' :
                        action.actionType === 'schedule' ? 'text-blue-600' :
                        'text-orange-600'
                      }`} />
                    ) : action.actionType === 'schedule' ? (
                      <Calendar className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Filter className="w-4 h-4 text-orange-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{action.description}</p>
                    <p className="text-xs text-gray-600">{formatTime(action.createdAt)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-600 py-4">No recent AI activity</div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
