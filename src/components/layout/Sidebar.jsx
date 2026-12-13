import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Sparkles,
  Clock,
  Users,
  Repeat,
  ShoppingCart,
  Images,
  MessageSquare,
  Settings,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import logo from "../../assets/logo.png";

export const Sidebar = ({
  isSidebarOpen,
  setIsSidebarOpen,
  batchesCount = 0,
  specialEventsCount = 0,
  bookingsCount = 0,
  subscriptionsCount = 0,
  inquiriesCount = 0
}) => {
  const navItems = [
    { to: "/", label: "Executive Overview", icon: LayoutDashboard, end: true },
    { to: "/special-events", label: "Special Events", icon: Sparkles, count: specialEventsCount },
    { to: "/batches", label: "Batches & Time Slots", icon: Clock, count: batchesCount },
    { to: "/bookings", label: "Student Rosters", icon: Users, count: bookingsCount },
    { to: "/subscriptions", label: "Subscriptions", icon: Repeat, count: subscriptionsCount },
    { to: "/products", label: "Store & Equipment", icon: ShoppingCart },
    { to: "/gallery", label: "Gallery & Photos", icon: Images },
    { to: "/inquiries", label: "Inbound Leads", icon: MessageSquare, count: inquiriesCount },
    { to: "/settings", label: "Site Settings", icon: Settings }
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col shrink-0 border-r border-[#E2DDD2] bg-[#FDFBF7] transition-all duration-300 ease-in-out md:static ${
        isSidebarOpen ? "w-64 translate-x-0" : "-translate-x-full md:w-20 md:translate-x-0"
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#E2DDD2] px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <img src={logo} alt="SHASH Studios" className="h-10 w-10 shrink-0 object-contain rounded-lg" />
          {isSidebarOpen && (
            <div className="whitespace-nowrap transition-opacity duration-200">
              <span className="font-sans text-[16px] font-extrabold text-[#1C3325] block leading-tight">
                SHASH Studios
              </span>
              <span className="text-[9.5px] uppercase font-bold tracking-widest text-[#C26D38] block">
                Command Center
              </span>
            </div>
          )}
        </div>

        {/* Mobile close button */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setIsSidebarOpen(false)}
          className="h-8 w-8 md:hidden"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => {
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              title={!isSidebarOpen ? item.label : undefined}
              className={({ isActive }) =>
                `group flex w-full items-center rounded-xl p-3 text-[13.5px] font-semibold transition-all duration-200 sidebar-link ${
                  isActive
                    ? "active-item !bg-[#1C3325] !text-white shadow-md shadow-[#1C3325]/25"
                    : "text-[#4A554E] hover:!bg-[#E6F0EB] hover:!text-[#1C3325]"
                } ${isSidebarOpen ? "justify-between" : "justify-center"}`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <IconComponent
                      className={`sidebar-icon h-[19px] w-[19px] shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? "!text-[#4ADE80]" : "text-[#5C665F] group-hover:!text-[#1C3325]"
                      }`}
                    />
                    {isSidebarOpen && (
                      <span
                        className={`sidebar-label whitespace-nowrap transition-colors ${
                          isActive ? "!text-white font-bold" : "text-[#3D4740] group-hover:!text-[#1C3325]"
                        }`}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>

                  {isSidebarOpen && item.count !== undefined && (
                    <Badge
                      variant="secondary"
                      className={`shrink-0 transition-colors ${
                        isActive
                          ? "!bg-white/25 !text-white border-transparent"
                          : "bg-[#EDE8DE] text-[#1C3325] group-hover:bg-white"
                      }`}
                    >
                      {item.count}
                    </Badge>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Footer / Toggle Mini Trigger */}
      <div className="border-t border-[#E2DDD2] p-3">
        {isSidebarOpen ? (
          <div className="rounded-2xl bg-[#EFECE3]/70 p-3.5 border border-[#E2DDD2]">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#1C3325]">
              <span>Mysuru Lineage</span>
              <span className="text-[#0E6848]">● Online</span>
            </div>
            <p className="mt-1 text-[11px] text-[#5C665F] leading-tight">
              stay healthy and stay happy
            </p>
          </div>
        ) : (
          <div className="flex justify-center text-xs text-[#0E6848]">
            ●
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
          className="mt-3 w-full text-[12px] text-muted-foreground hover:text-foreground"
        >
          {isSidebarOpen ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          {isSidebarOpen && <span>Collapse Sidebar</span>}
        </Button>
      </div>
    </aside>
  );
};
