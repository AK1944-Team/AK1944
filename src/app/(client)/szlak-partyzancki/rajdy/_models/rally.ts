export type Rally = {
  id: string;
  slug?: string;
  title: string;
  date?: string;
  description?: string;
  imageUrl?: string;
  imageIsPreoptimized?: boolean;
  relation?: string[];
  images?: SliderImage[];
};

export interface SliderImage {
  src: string;
  alt: string;
}
