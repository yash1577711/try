import { useLocation } from "wouter";
import { Link } from "wouter";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 pb-safe">
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-around py-3">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.id} href={item.path}>
                <button className={cn(
                  "flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-200 relative",
                  "hover:scale-110 active:scale-95",
                  isActive ? "bg-pink-50" : "hover:bg-gray-50"
                )}>
                  {isActive && (
                    <div className="absolute -top-1 w-8 h-1 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full" />
                  )}
                  <i className={cn(
                    item.icon,
                    "text-lg transition-all duration-200",
                    isActive ? "text-pink-600 scale-110" : "text-gray-400"
                  )} />
                  <span className={cn(
                    "text-xs font-medium transition-all duration-200",
                    isActive ? "text-pink-600" : "text-gray-400"
                  )}>
                    {item.name}
                  </span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
