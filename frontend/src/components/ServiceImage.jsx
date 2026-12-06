import React from 'react'

const IMAGE_ROOT = '/images/passenger/'

/** Small, local, offline-safe illustration header for a passenger service. */
export default function ServiceImage({ name, alt, caption, compact = false }) {
  return (
    <figure className={`rs-service-image${compact ? ' rs-service-image-compact' : ''}`}>
      <img src={`${IMAGE_ROOT}${name}.svg`} alt={alt} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
