import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import Sidebar from "@/Components/dashboard/Sidebar";
import Header from "@/Components/dashboard/Header";
import { ToastProvider } from "@/Components/dashboard/ToastProvider";

async function AuthGuard({ children }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth");
  }
  return children;
}

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      }
    >
      <AuthGuard>
        <ToastProvider>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:flex">
            <Suspense fallback={<div className="w-[300px] hidden md:block bg-white dark:bg-slate-950" />}>
              <Sidebar />
            </Suspense>
            <div className="min-w-0 flex-1 flex flex-col">
              <Suspense fallback={<div className="h-[72px] bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800" />}>
                <Header />
              </Suspense>
              <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />}>
                  {children}
                </Suspense>
              </main>
            </div>
          </div>
        </ToastProvider>
      </AuthGuard>
    </Suspense>
  );
}
