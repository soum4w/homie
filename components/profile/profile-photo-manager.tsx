"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useUploadThing } from "@/lib/uploadthing";
import { deleteProfilePhotoAction } from "@/actions/profile.actions";
import { MAX_PROFILE_PHOTOS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export interface ProfilePhoto {
  id: string;
  url: string;
}

export function ProfilePhotoManager({
  initialPhotos,
}: {
  initialPhotos: ProfilePhoto[];
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState<ProfilePhoto[]>(initialPhotos);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { startUpload, isUploading } = useUploadThing("profilePhoto", {
    onClientUploadComplete: (res) => {
      setError(null);
      const added: ProfilePhoto[] = res.flatMap((r) =>
        r.serverData && !r.serverData.skipped
          ? [{ id: r.serverData.photo.id, url: r.serverData.photo.url }]
          : []
      );
      setPhotos((prev) => [...prev, ...added].slice(0, MAX_PROFILE_PHOTOS));
      router.refresh();
    },
    onUploadError: (err) => {
      setError(err.message);
    },
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = MAX_PROFILE_PHOTOS - photos.length;
    if (remaining <= 0) {
      setError(`Maximum ${MAX_PROFILE_PHOTOS} photos allowed.`);
      return;
    }

    setError(null);
    await startUpload(files.slice(0, remaining));
    e.target.value = "";
  }

  async function handleRemove(photoId: string) {
    if (photos.length <= 1) {
      setError("You must keep at least 1 photo on your profile.");
      return;
    }

    setError(null);
    setDeletingId(photoId);
    const res = await deleteProfilePhotoAction(photoId);
    setDeletingId(null);

    if (res.error) {
      setError(res.error);
      return;
    }

    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Photos</p>
          <p className="text-xs text-muted-foreground">
            Keep at least 1 photo, up to {MAX_PROFILE_PHOTOS} photos (max 4MB each).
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
          disabled={isUploading || photos.length >= MAX_PROFILE_PHOTOS}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading
            ? "Uploading..."
            : `Add photo (${photos.length}/${MAX_PROFILE_PHOTOS})`}
        </Button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="relative aspect-square overflow-hidden rounded-xl border bg-muted"
          >
            <Image
              src={photo.url}
              alt="Your profile photo"
              fill
              className="object-cover"
            />
            {photos.length > 1 && (
              <button
                type="button"
                disabled={deletingId === photo.id}
                onClick={() => handleRemove(photo.id)}
                aria-label="Remove photo"
                className="absolute right-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white hover:bg-black disabled:opacity-50"
              >
                {deletingId === photo.id ? "..." : "×"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
