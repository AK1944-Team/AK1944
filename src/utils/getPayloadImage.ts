import type { Media } from "@/payload-types";
import { getMediaUrl } from "@/utils/getMediaUrl";

type PayloadImageVariant = "icon" | "thumbnail" | "display";

export const getPayloadImage = (
  media: Media | null | undefined,
  variant: PayloadImageVariant = "thumbnail",
) => {
  const generatedUrl =
    variant === "display"
      ? (media?.sizes?.display?.url ?? media?.sizes?.contentThumbnail?.url)
      : variant === "icon"
        ? media?.sizes?.icon?.url
        : media?.sizes?.contentThumbnail?.url;

  return {
    src: getMediaUrl(generatedUrl ?? media?.url),
    unoptimized: Boolean(generatedUrl),
  };
};
