type WaveDividerProps = {
  inverted?: boolean;
  color?: string;
  className?: string;
};

/**
 * Minimal architectural hairline separator across inner pages.
 * @param props - Optional direction and styling classes.
 * @returns Crisp horizontal hairline divider element.
 */
export function WaveDivider(props: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`h-px w-full ${
        props.inverted
          ? 'bg-gradient-to-l from-[#0D2D40]/18 via-[#356963]/16 to-transparent'
          : 'bg-gradient-to-r from-[#0D2D40]/18 via-[#356963]/16 to-transparent'
      } ${props.className ?? ''}`}
    />
  );
}
