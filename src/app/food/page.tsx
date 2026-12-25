import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { FoodScan } from "@/components/food-scan";

export default async function FoodPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="flex flex-col items-center gap-6 px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="mb-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Food scanner
          </h1>
          <p className="mb-6 text-sm text-stone-500">
            Upload a meal photo for a rough calorie and macro estimate, plus 5
            XP. Never use it to check for allergens or to dose medication.
          </p>
        </div>
        <FoodScan />
      </main>
    </div>
  );
}
