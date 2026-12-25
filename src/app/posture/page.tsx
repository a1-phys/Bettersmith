import { AppHeader } from "@/components/app-header";
import { PostureCheck } from "@/components/posture-check";

export default function PosturePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="flex flex-col items-center gap-6 px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="mb-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Posture check
          </h1>
          <p className="mb-6 text-sm text-stone-500">
            Stand facing the camera or from the side, take a photo, and get
            general feedback, plus 5 XP. It isn&apos;t a medical assessment. If
            you have pain or an injury, see a GP or physiotherapist.
          </p>
        </div>
        <PostureCheck />
      </main>
    </div>
  );
}
