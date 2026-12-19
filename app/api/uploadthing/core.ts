


import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const f = createUploadthing();

export const ourFileRouter = {
  profilePhoto: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 5,
    },
  })
    .middleware(async () => {
      const user = await getCurrentUser();
      if (!user) throw new UploadThingError("Unauthorized");

      const existingCount = await prisma.photo.count({
        where: { userId: user.id },
      });

      if (existingCount >= 5) {
        throw new UploadThingError("You can upload a maximum of 5 photos.");
      }

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const currentCount = await prisma.photo.count({
        where: { userId: metadata.userId },
      });

      // Enforce max 5 even if multiple files are uploaded in one batch
      if (currentCount >= 5) {
        return { skipped: true as const };
      }

      const photo = await prisma.photo.create({
        data: {
          userId: metadata.userId,
          url: file.ufsUrl,
          fileKey: file.key,
          order: currentCount,
        },
        select: {
          id: true,
          url: true,
          fileKey: true,
          order: true,
        },
      });

      return { skipped: false as const, photo };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;


