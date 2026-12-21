import config from "@payload-config";
import type { Gallery } from "@/payload-types";
import type { GalleryData, GalleryImage } from "@/types";
import { getMediaUrl } from "@/utils/getMediaUrl";
import { getPayload } from "payload";
import { unstable_cache } from "next/cache";
import {
  getPayloadCollectionCacheTag,
  PAYLOAD_GLOBAL_CACHE_TAG,
} from "@/dataAccess/cacheTags";

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);

  const months = [
    "stycznia",
    "lutego",
    "marca",
    "kwietnia",
    "maja",
    "czerwca",
    "lipca",
    "sierpnia",
    "września",
    "października",
    "listopada",
    "grudnia",
  ];

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  return `${day} ${month}, ${year}`;
};

const mapGalleryImages = (gallery: Gallery): GalleryImage[] => {
  return (gallery.images || [])
    .map((item): GalleryImage | null => {
      // When hasMany is true, item is directly string | Media (not wrapped in { image: ... })
      const media = typeof item === "string" ? null : item;

      if (!media) return null;

      const displayUrl = media.sizes?.display?.url;
      const thumbnailUrl = media.sizes?.galleryThumbnail?.url;
      const imageUrl = getMediaUrl(displayUrl ?? media.url);

      if (!imageUrl) return null;

      return {
        src: imageUrl,
        srcIsPreoptimized: Boolean(displayUrl),
        thumbnailSrc: getMediaUrl(thumbnailUrl ?? media.url) ?? undefined,
        thumbnailIsPreoptimized: Boolean(thumbnailUrl),
        alt: media.alt || gallery.title,
      };
    })
    .filter((img): img is GalleryImage => img !== null);
};

const mapGalleryToGalleryData = (gallery: Gallery): GalleryData => {
  let link: string | undefined;

  if (gallery.sourceType === "news" && gallery.sourceNews) {
    const newsDoc =
      typeof gallery.sourceNews === "object" ? gallery.sourceNews : null;
    const slug = newsDoc?.slug;
    if (slug) link = `/archiwum/${slug}`;
  } else if (gallery.sourceType === "rally" && gallery.sourceRally) {
    const rallyDoc =
      typeof gallery.sourceRally === "object" ? gallery.sourceRally : null;
    const slug = rallyDoc?.slug;
    if (slug) link = `/rajdy/${slug}`;
  }

  return {
    id: gallery.id,
    subtitle: gallery.title,
    date: formatDate(gallery.publishedAt || gallery.createdAt),
    images: mapGalleryImages(gallery),
    link,
    sourceType: gallery.sourceType ?? undefined,
  };
};

type GetGalleriesParams = {
  limit?: number;
  page?: number;
  pagination?: boolean;
};

export const getGalleries = async ({
  limit = 4,
  page = 1,
  pagination = true,
}: GetGalleriesParams = {}): Promise<{
  galleries: GalleryData[];
  totalPages: number;
}> => {
  try {
    const result = await unstable_cache(
      async () => {
        const payload = await getPayload({ config });

        return payload.find({
          collection: "galleries",
          limit,
          page: pagination ? page : undefined,
          pagination,
          sort: "-publishedAt",
          depth: 2,
        });
      },
      [`galleries:${limit}:${page}:${pagination}`],
      {
        tags: [
          PAYLOAD_GLOBAL_CACHE_TAG,
          getPayloadCollectionCacheTag("galleries"),
        ],
        revalidate: 3600,
      },
    )();

    const galleries = result.docs.map(mapGalleryToGalleryData);
    const totalPages = result.totalPages || 1;

    return { galleries, totalPages };
  } catch (error) {
    console.error("Error fetching galleries:", error);
    throw error;
  }
};

export interface NewsGallery {
  title: string;
  date: string;
  images: GalleryImage[];
}

const mapGalleryToNewsGallery = (gallery: Gallery): NewsGallery => {
  return {
    title: gallery.title,
    date: formatDate(gallery.publishedAt || gallery.createdAt),
    images: mapGalleryImages(gallery),
  };
};

export const getGalleryByNewsId = async (
  newsId: string,
): Promise<NewsGallery | null> => {
  try {
    const result = await unstable_cache(
      async () => {
        const payload = await getPayload({ config });

        return payload.find({
          collection: "galleries",
          where: {
            sourceNews: {
              equals: newsId,
            },
          },
          limit: 1,
          depth: 2,
        });
      },
      [`gallery-news:${newsId}`],
      {
        tags: [
          PAYLOAD_GLOBAL_CACHE_TAG,
          getPayloadCollectionCacheTag("galleries"),
          getPayloadCollectionCacheTag("news"),
        ],
        revalidate: 3600,
      },
    )();

    if (result.docs.length === 0) {
      return null;
    }

    return mapGalleryToNewsGallery(result.docs[0]);
  } catch (error) {
    console.error(`Error fetching gallery for news ${newsId}:`, error);
    return null;
  }
};
