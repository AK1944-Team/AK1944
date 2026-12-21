import type { Media } from "@/payload-types";
import { getPayloadImage } from "./getPayloadImage";

const media: Media = {
  id: "media-1",
  createdAt: "",
  updatedAt: "",
  url: "/media/original.jpg",
  sizes: {
    icon: { url: "/media/icon.jpg" },
    contentThumbnail: { url: "/media/thumbnail.jpg" },
    display: { url: "/media/display.jpg" },
  },
};

describe("getPayloadImage", () => {
  it("uses the generated content thumbnail by default", () => {
    expect(getPayloadImage(media)).toEqual({
      src: "https://cms.ak1944.pl/media/thumbnail.jpg",
      unoptimized: true,
    });
  });

  it("uses the generated display image when requested", () => {
    expect(getPayloadImage(media, "display")).toEqual({
      src: "https://cms.ak1944.pl/media/display.jpg",
      unoptimized: true,
    });
  });

  it("falls back to the content thumbnail if no display image exists", () => {
    expect(
      getPayloadImage(
        {
          ...media,
          sizes: {
            contentThumbnail: media.sizes?.contentThumbnail,
          },
        },
        "display",
      ),
    ).toEqual({
      src: "https://cms.ak1944.pl/media/thumbnail.jpg",
      unoptimized: true,
    });
  });

  it("uses the generated icon when requested", () => {
    expect(getPayloadImage(media, "icon")).toEqual({
      src: "https://cms.ak1944.pl/media/icon.jpg",
      unoptimized: true,
    });
  });

  it("falls back to the original and keeps Next optimization enabled", () => {
    expect(
      getPayloadImage({
        id: "legacy-media",
        createdAt: "",
        updatedAt: "",
        url: "/media/legacy.jpg",
      }),
    ).toEqual({
      src: "https://cms.ak1944.pl/media/legacy.jpg",
      unoptimized: false,
    });
  });
});
