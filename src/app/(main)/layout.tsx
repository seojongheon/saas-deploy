import { createClient } from "@/src/data/api/supabase/server";
import { TopNavBar } from "@/src/presentation/components/common/TopNavBar";
import { Footer } from "@/src/presentation/components/common/Footer";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="bg-background text-on-background antialiased flex flex-col min-h-screen">
      <TopNavBar user={user} />
      {children}
      <Footer />
    </div>
  );
}
