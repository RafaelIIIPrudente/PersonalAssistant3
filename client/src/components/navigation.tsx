import { Link, useLocation } from "wouter";
import { BarChart3, Mail, Calendar, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { path: "/", icon: BarChart3, label: "Dashboard" },
  { path: "/emails", icon: Mail, label: "Emails" },
  { path: "/calendar", icon: Calendar, label: "Calendar" },
  { path: "/ai-tools", icon: Sparkles, label: "AI Tools" },
];

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 z-10">
      <div className="flex items-center justify-around py-2">
        {navigationItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          
          return (
            <Link key={path} href={path}>
              <button
                className={cn(
                  "flex flex-col items-center py-2 px-3 transition-colors",
                  isActive 
                    ? "text-blue-600" 
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <Icon className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
