import Image from "next/image";

interface Props {
  name: string;
  href?: string | null;
  image?: string;
  imageIsPreoptimized?: boolean;
}

const SIZE = 320;

const Content = ({
  name,
  image,
  imageIsPreoptimized,
}: {
  name: string;
  image?: string;
  imageIsPreoptimized?: boolean;
}) =>
  image ? (
    <Image
      className="max-h-80 max-w-80"
      src={image}
      alt={name}
      title={name}
      width={SIZE}
      height={SIZE}
      unoptimized={imageIsPreoptimized}
    />
  ) : (
    <h5 className="text-center text-xl font-bold text-greenMain">{name}</h5>
  );

export const PartnerCard = ({
  name,
  href,
  image,
  imageIsPreoptimized,
}: Props) => (
  <article className="flex h-full w-full items-center justify-center overflow-hidden p-2 contrast:bg-[#FFFFFF]">
    {href ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="max-h-80 max-w-80"
      >
        <Content
          name={name}
          image={image}
          imageIsPreoptimized={imageIsPreoptimized}
        />
      </a>
    ) : (
      <div className="max-h-80 max-w-80">
        <Content
          name={name}
          image={image}
          imageIsPreoptimized={imageIsPreoptimized}
        />
      </div>
    )}
  </article>
);
