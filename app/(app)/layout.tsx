import { Sidebar } from "@/components/shell/sidebar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-6 md:px-10 md:py-9">{children}</main>
    </div>
  );
}
