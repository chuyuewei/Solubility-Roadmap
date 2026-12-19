import type { SVGProps } from "react";

interface Props extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function ProjectMark({
  size = 24,
  ...props
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 34"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 2 29 9 16 16 3 9Z" />

      <path
        d="M3 13 16 20 29 13V17L16 24 3 17Z"
        opacity=".6"
      />

      <path d="M3 21 16 28 29 21V25L16 32 3 25Z" />
    </svg>
  );
}
