'use client';

import Image from 'next/image';

type BougainvilleaVariant = '01' | '02' | '03' | '04' | '05' | '06';

export function BougainvilleaAccent(props: {
  variant: BougainvilleaVariant;
  className?: string;
  imgClassName?: string;
  alt?: string;
  swayDuration?: string;
  swayDelay?: string;
  originClassName?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none select-none ${props.className ?? ''}`}>
      <Image
        src={`/bougainvillea-flowers_${props.variant}.webp`}
        alt={props.alt ?? ''}
        width={720}
        height={720}
        sizes="(max-width: 768px) 55vw, 650px"
        loading="lazy"
        decoding="async"
        style={{
          animationDuration: props.swayDuration ?? '7.5s',
          animationDelay: props.swayDelay ?? '0s',
        }}
        className={`animate-bougainvillea-sway h-full w-full object-contain ${props.originClassName ?? 'origin-top-left'} ${props.imgClassName ?? ''}`}
      />
    </div>
  );
}
