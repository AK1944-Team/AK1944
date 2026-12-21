import config from "@payload-config";
import type { Rally as PayloadRally } from "@/payload-types";
import { Rally } from "@/app/(client)/szlak-partyzancki/rajdy/_models/rally";
import { RallyData } from "@/app/(client)/szlak-partyzancki/rajdy/_models/rallyData";
import type { GalleryImage } from "@/types";
import { extractTextFromRichText } from "@/utils";
import { fetchCollection, fetchBySlug } from "./fetchPayloadCollection";
import { getPayload } from "payload";
import { getMediaUrl } from "@/utils/getMediaUrl";
import { getPayloadImage } from "@/utils/getPayloadImage";
import { unstable_cache } from "next/cache";
import {
  getPayloadCollectionCacheTag,
  PAYLOAD_GLOBAL_CACHE_TAG,
} from "@/dataAccess/cacheTags";

const mapPayloadRallyToRally = (rally: PayloadRally): Rally => {
  const media =
    typeof rally.featuredImage === "string" ? null : rally.featuredImage;
  const image = getPayloadImage(media);

  return {
    id: rally.id,
    slug: rally.slug || "",
    title: rally.title,
    date: rally.rallyDate || undefined,
    description: rally.description || undefined,
    imageUrl: image.src ?? undefined,
    imageIsPreoptimized: image.unoptimized,
  };
};

export const getRallies = async (options?: {
  limit?: number;
  page?: number;
  pagination?: boolean;
}): Promise<{ rallies: Rally[]; totalPages: number }> => {
  const { docs, error, totalPages } = await fetchCollection({
    collection: "rallies",
    query: {
      limit: options?.limit ?? 100,
      page: options?.page,
      pagination: options?.pagination,
      sort: "-rallyDate",
    },
  });

  if (error) {
    console.error("Error fetching rallies:", error);
    throw new Error(error);
  }

  return {
    rallies: docs.map(mapPayloadRallyToRally),
    totalPages: totalPages || 0,
  };
};

export const getRallyBySlug = async (slug: string): Promise<Rally | null> => {
  const { doc, error } = await fetchBySlug("rallies", slug);

  if (error) {
    console.error("Error fetching rally by slug:", error);
    throw new Error(error);
  }

  return doc ? mapPayloadRallyToRally(doc) : null;
};

const mapPayloadRallyToRallyData = (rally: PayloadRally): RallyData => {
  return {
    id: rally.id,
    slug: rally.slug || "",
    title: rally.title,
    date: rally.rallyDate || undefined,
    invite: rally.invite ? extractTextFromRichText(rally.invite) : undefined,
    purpose: rally.purpose || undefined,
    purposeList: rally.purposeList
      ?.map((item) => item.item || "")
      .filter(Boolean),
    rulesList: rally.rulesList?.map((item) => item.item || "").filter(Boolean),
    adviceList: rally.adviceList
      ?.map((item) => item.item || "")
      .filter(Boolean),
    rewards: rally.rewards?.map((item) => item.item || "").filter(Boolean),
    transportHeader: rally.transportHeader || undefined,
    transportList: rally.transportList
      ?.map((item) => item.item || "")
      .filter(Boolean),
    warning: rally.warning || undefined,
    programList: rally.programList
      ?.map((item) => item.item || "")
      .filter(Boolean),
    organizators: rally.organizators
      ?.map((item) => item.item || "")
      .filter(Boolean),
    partners: rally.partners?.map((item) => item.item || "").filter(Boolean),
    taskInfo: rally.taskInfo || undefined,
    tasks: rally.tasks?.map((item) => item.item || "").filter(Boolean),
  };
};

export const getRallyDataBySlug = async (
  slug: string,
): Promise<RallyData | null> => {
  const { doc, error } = await fetchBySlug("rallies", slug);

  if (error) {
    console.error("Error fetching rally data by slug:", error);
    throw new Error(error);
  }

  return doc ? mapPayloadRallyToRallyData(doc) : null;
};

export interface RallyRelationData {
  id: string;
  slug: string;
  title: string;
  date?: string;
  relation: PayloadRally["relation"] | null;
  images: GalleryImage[];
}

const mapPayloadRallyGalleryImages = (
  gallery: Exclude<PayloadRally["linkedGallery"], string> | null | undefined,
): GalleryImage[] => {
  return (gallery?.images || [])
    .map((item): GalleryImage | null => {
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
        alt: media.alt || gallery?.title || "",
      };
    })
    .filter((img): img is GalleryImage => img !== null);
};

const mapPayloadRallyToRelationData = (
  rally: PayloadRally,
): RallyRelationData => {
  const gallery =
    typeof rally.linkedGallery === "string" ? null : rally.linkedGallery;

  return {
    id: rally.id,
    slug: rally.slug || "",
    title: rally.title,
    date: rally.rallyDate || undefined,
    relation: rally.relation || null,
    images: mapPayloadRallyGalleryImages(gallery),
  };
};

export const getRallyRelationBySlug = async (
  slug: string,
): Promise<RallyRelationData | null> => {
  try {
    const result = await unstable_cache(
      async () => {
        const payload = await getPayload({ config });

        return payload.find({
          collection: "rallies",
          where: {
            slug: {
              equals: slug,
            },
          },
          limit: 1,
          depth: 2,
        });
      },
      [`rally-relation:${slug}`],
      {
        tags: [
          PAYLOAD_GLOBAL_CACHE_TAG,
          getPayloadCollectionCacheTag("rallies"),
          getPayloadCollectionCacheTag("galleries"),
          getPayloadCollectionCacheTag("media"),
        ],
        revalidate: 3600,
      },
    )();

    if (result.docs.length === 0) {
      return null;
    }

    return mapPayloadRallyToRelationData(result.docs[0]);
  } catch (error) {
    console.error("Error fetching rally relation by slug:", error);
    throw error;
  }
};
