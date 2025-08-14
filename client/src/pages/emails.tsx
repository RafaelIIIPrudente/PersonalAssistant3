import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Filter, Plus, Sparkles, Calendar as CalendarIcon, Paperclip, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import EmailCard from "@/components/email-card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Email {
  id: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  content: string;
  priority: "high" | "medium" | "low";
  category: string;
  isRead: boolean;
  hasAiDraft: boolean;
  hasMeeting: boolean;
  receivedAt: string;
}

const categories = [
  { key: "all", label: "All" },
  { key: "high", label: "High Priority" },
  { key: "meetings", label: "Meetings" },
  { key: "updates", label: "Updates" },
];

const priorityColors = {
  high: "border-l-red-500 bg-red-50",
  medium: "border-l-orange-500 bg-orange-50", 
  low: "border-l-green-500 bg-green-50"
};

const priorityBadgeColors = {
  high: "bg-red-100 text-red-800",
  medium: "bg-orange-100 text-orange-800",
  low: "bg-green-100 text-green-800"
};

export default function Emails() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: emails, isLoading } = useQuery<Email[]>({
    queryKey: ["/api/emails", selectedCategory === "all" ? undefined : selectedCategory],
  });

  const processMutation = useMutation({
    mutationFn: (emailId: string) => apiRequest("POST", `/api/emails/${emailId}/process`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/emails"] });
      toast({
        title: "Email processed",
        description: "AI has categorized and analyzed the email",
      });
    },
    onError: () => {
      toast({
        title: "Processing failed",
        description: "Unable to process email with AI",
        variant: "destructive",
      });
    },
  });

  const draftMutation = useMutation({
    mutationFn: ({ emailId, tone }: { emailId: string; tone: string }) =>
      apiRequest("POST", `/api/emails/${emailId}/draft`, { tone }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/emails"] });
      toast({
        title: "Draft generated",
        description: "AI has created a response draft",
      });
    },
    onError: (error) => {
      toast({
        title: "Draft failed",
        description: "Unable to generate AI draft: " + error.message,
        variant: "destructive",
      });
    },
  });

  const filteredEmails = emails?.filter(email => 
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.fromName.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h`;
    return `${Math.floor(diffMins / 1440)}d`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleGenerateDraft = (emailId: string) => {
    draftMutation.mutate({ emailId, tone: "formal" });
  };

  const handleProcessEmail = (emailId: string) => {
    processMutation.mutate(emailId);
  };

  return (
    <div className="pb-20">
      {/* Header with Search */}
      <header className="bg-white border-b border-gray-200 p-4 sticky top-0 z-20">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Emails</h1>
            <Button variant="ghost" size="icon">
              <Filter className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-0 focus-visible:ring-2 focus-visible:ring-blue-500/20"
            />
          </div>
        </div>
      </header>

      <main className="p-4 bg-gray-50">
        {/* Category Filters */}
        <div className="flex space-x-2 mb-4 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category.key}
              variant={selectedCategory === category.key ? "default" : "outline"}
              size="sm"
              className={`whitespace-nowrap ${
                selectedCategory === category.key 
                  ? "bg-blue-600 text-white" 
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => setSelectedCategory(category.key)}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Email List */}
        <div className="space-y-2">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="text-gray-600">Loading emails...</div>
            </div>
          ) : filteredEmails.length > 0 ? (
            filteredEmails.map((email) => (
              <Card key={email.id} className={`border-l-4 ${priorityColors[email.priority]}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {getInitials(email.fromName)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{email.fromName}</p>
                        <p className="text-sm text-gray-600 truncate">{email.fromEmail}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className={priorityBadgeColors[email.priority]}>
                        {email.priority.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-gray-500">{formatTime(email.receivedAt)}</span>
                    </div>
                  </div>
                  
                  <h4 className="font-medium text-gray-900 mb-1">{email.subject}</h4>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {email.content.substring(0, 120)}...
                  </p>
                  
                  {/* Email Actions/Badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 flex-wrap">
                      {email.hasAiDraft && (
                        <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI Draft Ready
                        </Badge>
                      )}
                      
                      {email.hasMeeting && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          Meeting Detected
                        </Badge>
                      )}
                      
                      {!email.hasAiDraft && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-6 px-2 text-green-700 hover:bg-green-50"
                          onClick={() => handleGenerateDraft(email.id)}
                          disabled={draftMutation.isPending}
                        >
                          <Sparkles className="w-3 h-3 mr-1" />
                          Generate Draft
                        </Button>
                      )}
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-600">No emails found</div>
              <p className="text-sm text-gray-500 mt-1">
                {searchQuery ? "Try adjusting your search" : "Your inbox is empty"}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <Button className="fixed bottom-24 right-4 w-14 h-14 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 z-10">
        <Plus className="w-6 h-6" />
      </Button>
    </div>
  );
}
