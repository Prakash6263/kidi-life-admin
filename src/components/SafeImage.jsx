import { useState } from 'react';

export default function SafeImage({
  src,
  alt,
  fallbackText = 'IMG',
  size = 42,
  radius = '10px',
  style = {},
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: 'var(--color-purple-50)',
          color: 'var(--color-purple-500)',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: 12,
          flexShrink: 0,
          ...style,
        }}
      >
        {fallbackText.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        objectFit: 'cover',
        background: '#f1f5f9',
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

