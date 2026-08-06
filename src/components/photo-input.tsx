"use client";

import { useState } from "react";
import { CameraIcon, UploadIcon } from "@/components/icons";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/gif,image/webp";

export function PhotoInput({
  onFileSelected,
}: {
  onFileSelected: (file: File | null) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setPreview(selected ? URL.createObjectURL(selected) : null);
    onFileSelected(selected);
  }

  return (
    <div className="space-y-3">
      <div className="flex min-h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-stone-200 dark:border-stone-800">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Selected preview"
            className="max-h-64 w-full object-contain"
          />
        ) : (
          <span className="px-4 text-center text-sm text-stone-500">
            No photo selected yet
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-stone-200 dark:border-stone-800 px-3 py-2 text-center text-sm text-stone-700 dark:text-stone-300 transition-colors hover:border-amber-500/50">
          <CameraIcon />
          Take photo
          <input
            type="file"
            accept={ACCEPTED_TYPES}
            capture="environment"
            onChange={handleChange}
            className="hidden"
          />
        </label>
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-stone-200 dark:border-stone-800 px-3 py-2 text-center text-sm text-stone-700 dark:text-stone-300 transition-colors hover:border-amber-500/50">
          <UploadIcon />
          Upload photo
          <input
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleChange}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
