/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import type { ImgHTMLAttributes } from "react";

type AssetImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  fill?: boolean;
  src: string;
};

export function AssetImage({ fill = false, ...props }: AssetImageProps) {
  return <img {...props} data-fill={fill ? "true" : undefined} />;
}
