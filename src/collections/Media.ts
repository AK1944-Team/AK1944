import type { CollectionConfig } from "payload";
import { revalidatePayloadCollection } from "@/utils/revalidatePayloadCollection";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Plik multimedialny",
    plural: "Media",
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [
      async () => {
        await revalidatePayloadCollection("media");
      },
    ],
    afterDelete: [
      async () => {
        await revalidatePayloadCollection("media");
      },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "Tekst alternatywny",
    },
  ],
  upload: {
    imageSizes: [
      {
        name: "icon",
        width: 128,
        height: 128,
        fit: "inside",
        withoutEnlargement: true,
      },
      {
        name: "contentThumbnail",
        width: 640,
        height: 640,
        fit: "inside",
        withoutEnlargement: true,
      },
      {
        name: "galleryThumbnail",
        width: 640,
        height: 640,
        fit: "cover",
        withoutEnlargement: true,
      },
      {
        name: "display",
        width: 1920,
        height: 1440,
        fit: "inside",
        withoutEnlargement: true,
      },
    ],
  },
};
