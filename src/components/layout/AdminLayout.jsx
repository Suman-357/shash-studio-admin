import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import {
  useBatchesQuery,
  useRegistrationsQuery,
  useInquiriesQuery,
  useStatsQuery,
  useCreateBatchMutation,
  useUpdateBatchMutation,
  useRescheduleBatchMutation,
  useRescheduleStudentMutation,
  useTogglePaymentMutation,
  useSectionsQuery,
  useCreateSectionMutation,
  useSpecialEventsQuery,
  useCreateSpecialEventMutation,
  useUpdateSpecialEventMutation,
  useDeleteSpecialEventMutation,
  useSubscriptionsQuery
} from "../../hooks/useAdminQueries";

export const AdminLayout = ({ onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const [adminUser] = useState(() => {
    const saved = localStorage.getItem("shash_admin_user");
    return saved
      ? JSON.parse(saved)
      : { name: "Sushmitha (Sushii)", email: "admin@shashstudios.com", role: "Superadmin" };
  });

  // TanStack Queries (via Axios Instance)
  const { data: batches = [] } = useBatchesQuery();
  const { data: registrations = [] } = useRegistrationsQuery();
  const { data: inquiries = [] } = useInquiriesQuery();
  const { data: backendStats } = useStatsQuery();
  const { data: sections = [] } = useSectionsQuery();
  const { data: specialEvents = [] } = useSpecialEventsQuery();
  const { data: subscriptionsData } = useSubscriptionsQuery();
  const activeSubscriptionsCount = subscriptionsData?.stats?.activeCount || 0;

  // TanStack Mutations
  const createBatchMutation = useCreateBatchMutation();
  const updateBatchMutation = useUpdateBatchMutation();
  const rescheduleBatchMutation = useRescheduleBatchMutation();
  const rescheduleStudentMutation = useRescheduleStudentMutation();
  const togglePaymentMutation = useTogglePaymentMutation();
  const createSectionMutation = useCreateSectionMutation();
  const createSpecialEventMutation = useCreateSpecialEventMutation();
  const updateSpecialEventMutation = useUpdateSpecialEventMutation();
  const deleteSpecialEventMutation = useDeleteSpecialEventMutation();

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F6F4ED] font-sans text-[#131A15]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 rounded-2xl bg-[#1C3325] px-5 py-3.5 text-white shadow-2xl border border-white/20 animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle2 className="h-5 w-5 text-[#7EE0B6] shrink-0" />
          <span className="text-[13.5px] font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Fixed Collapsible Sidebar (Does not scroll with page) */}
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        batchesCount={batches.length}
        specialEventsCount={specialEvents.length}
        bookingsCount={registrations.length}
        subscriptionsCount={activeSubscriptionsCount}
        inquiriesCount={inquiries.length}
      />

      {/* Right Column: Fixed Navbar + Independent Scrollable Page Content */}
      <div className="flex flex-1 flex-col h-screen min-w-0 overflow-hidden">
        {/* Fixed Navbar (Does not scroll with page) */}
        <Navbar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          adminUser={adminUser}
          onLogout={onLogout}
        />

        {/* Scrollable Page Body (Only this area scrolls!) */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1400px] w-full mx-auto">
            <Outlet
              context={{
                batches,
                registrations,
                inquiries,
                backendStats,
                sections,
                specialEvents,
                createBatchMutation,
                updateBatchMutation,
                rescheduleBatchMutation,
                rescheduleStudentMutation,
                togglePaymentMutation,
                createSectionMutation,
                createSpecialEventMutation,
                updateSpecialEventMutation,
                deleteSpecialEventMutation,
                showToast
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

