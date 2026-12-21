import Image, { type ImageProps } from "next/image";
import { type Media } from "@/payload-types";
import { DEFAULT_IMAGE } from "@/utils/constants";
import { getPayloadImage } from "@/utils/getPayloadImage";

interface FeaturedImageProps extends Omit<ImageProps, "src" | "alt"> {
  featuredImage?: string | null | Media;
  fallbackAlt: string;
  variant?: "thumbnail" | "display";
}

export const FeaturedImage = ({
  featuredImage,
  fallbackAlt,
  variant = "thumbnail",
  ...props
}: FeaturedImageProps) => {
  const media =
    featuredImage && typeof featuredImage === "object" ? featuredImage : null;

  const { src, unoptimized } = getPayloadImage(media, variant);

  return (
    <Image
      {...props}
      src={src ?? DEFAULT_IMAGE}
      alt={media?.alt || fallbackAlt}
      unoptimized={unoptimized}
    />
  );
};