import { AppHeader } from "@/components/app-header";
import { OutfitCritique } from "@/components/outfit-critique";

export default function OutfitPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="flex flex-col items-center gap-6 px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="mb-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Outfit critique
          </h1>
          <p className="mb-6 text-sm text-stone-500">
            Upload a photo and get a styling critique — plus 5 XP for playing
            along.
          </p>
        </div>
        <OutfitCritique />
      </main>
    </div>
  );
}
