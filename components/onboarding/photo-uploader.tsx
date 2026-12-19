


"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useUploadThing } from "@/lib/uploadthing";
import { deleteOnboardingPhotoAction } from "@/actions/onboarding.actions";
import { Button } from "@/components/ui/button";

export interface UploadedPhoto {
  id: string;
  url: string;
}

export function PhotoUploader({
  initialPhotos,
}: {
  initialPhotos: UploadedPhoto[];
}) {
  const [photos, setPhotos] = useState<UploadedPhoto[]>(initialPhotos);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { startUpload, isUploading } = useUploadThing("profilePhoto", {
      onClientUploadComplete: (res) => {
        setUploadError(null);
        const added: UploadedPhoto[] = res.flatMap((r) =>
          r.serverData && !r.serverData.skipped
            ? [{ id: r.serverData.photo.id, url: r.serverData.photo.url }]
            : []
        );
  
        setPhotos((prev) => [...prev, ...added].slice(0, 5));
      },
      onUploadError: (err) => {
        setUploadError(err.message);
      },
    });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = 5 - photos.length;
    if (remaining <= 0) {
      setUploadError("Maximum 5 photos allowed.");
      return;
    }

    setUploadError(null);
    await startUpload(files.slice(0, remaining));
    e.target.value = "";
  }

  async function handleRemove(photoId: string) {
    setDeletingId(photoId);
    const res = await deleteOnboardingPhotoAction(photoId);
    if (res.error) {
      setUploadError(res.error);
    } else {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    }
    setDeletingId(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">
            Photos <span className="text-destructive">*</span>
          </p>
          <p className="text-xs text-muted-foreground">
            Upload at least 1 photo (max 5, up to 4MB each).
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading || photos.length >= 5}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading ? "Uploading..." : `Add photo (${photos.length}/5)`}
        </Button>
      </div>

      {uploadError && (
        <p className="text-xs text-destructive">{uploadError}</p>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative aspect-square overflow-hidden rounded-lg border bg-muted"
            >
              <Image
                src={photo.url}
                alt="Profile photo"
                fill
                className="object-cover"
              />
              <button
                type="button"
                disabled={deletingId === photo.id}
                onClick={() => handleRemove(photo.id)}
                className="absolute right-1 top-1 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white hover:bg-black"
              >
                {deletingId === photo.id ? "..." : "×"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

