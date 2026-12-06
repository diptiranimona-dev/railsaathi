import React from 'react'

const LINKS = [
  { title: 'Freight Operations Information System', tag: 'FOIS', description: 'Official freight operations portal. Access and data visibility depend on railway permissions.', href: 'https://fois.indianrail.gov.in/' },
  { title: 'Dedicated Freight Corridor Corporation', tag: 'DFCCIL', description: 'Dedicated freight corridor projects, infrastructure and official updates.', href: 'https://dfccil.com/' },
  { title: 'Indian Railways', tag: 'RAILWAYS', description: 'Official Indian Railways information and railway zone resources.', href: 'https://indianrailways.gov.in/' },
  { title: 'CONCOR', tag: 'CONTAINER', description: 'Containerised rail logistics and multimodal freight services.', href: 'https://concorindia.co.in/' },
]

const sectors = ['Coal & power', 'Steel & minerals', 'Cement', 'Food grains', 'Fertiliser', 'Containers', 'Automobiles', 'Petroleum']
const photo = 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1800&q=85'

export default function IndustryMode({ onOpenMap = () => {} }) {
  return (
    <div className="rs-industry-page">
      <header className="rs-industry-hero rs-industry-hero-v2">
        <div className="rs-industry-hero-copy">
          <p className="rs-industry-eyebrow">RAILSAATHI · FREIGHT & LOGISTICS</p>
          <h1>Industry <em>Mode</em></h1>
          <p className="rs-industry-lead">A dedicated workspace for freight rail, industrial corridors, commodities and logistics resources across India.</p>
          <div className="rs-industry-actions">
            <button type="button" onClick={onOpenMap}>Explore RailSaathi route map <span aria-hidden="true">↗</span></button>
            <a href="https://fois.indianrail.gov.in/" target="_blank" rel="noreferrer">Open official FOIS <span aria-hidden="true">↗</span></a>
          </div>
          <p className="rs-industry-data-note"><span aria-hidden="true">●</span> Verified data only — no invented live cargo or train figures.</p>
        </div>
        <div className="rs-industry-hero-image">
          <img src={photo} alt="Railway tracks and freight rail infrastructure" loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/passenger/freight.svg" }} />
          <span>INDUSTRIAL RAIL NETWORK · INDIA</span>
        </div>
      </header>

      <section className="rs-industry-section" aria-labelledby="industry-sectors-title">
        <div className="rs-industry-section-heading"><div><span>01 / FREIGHT LANDSCAPE</span><h2 id="industry-sectors-title">What moves by rail</h2></div><p>Common freight categories, not live consignment data.</p></div>
        <div className="rs-industry-sector-grid">{sectors.map((sector, index) => <div className="rs-industry-sector" key={sector}><span>{String(index + 1).padStart(2, '0')}</span><strong>{sector}</strong></div>)}</div>
      </section>

      <section className="rs-industry-map-section" aria-labelledby="industry-map-title">
        <div className="rs-industry-map-copy"><span>02 / GEOGRAPHY</span><h2 id="industry-map-title">India’s rail geography</h2><p>Use this map to orient yourself around Indian regions and major industrial areas. It is a general map, not a live train or freight-tracking layer.</p><button type="button" onClick={onOpenMap}>Open interactive RailSaathi train map <span aria-hidden="true">→</span></button><small>Map tiles © OpenStreetMap contributors.</small></div>
        <div className="rs-industry-map-frame"><iframe title="Map of India" src="https://www.openstreetmap.org/export/embed.html?bbox=68.1%2C6.5%2C97.5%2C35.8&layer=mapnik" loading="lazy" referrerPolicy="no-referrer" /></div>
      </section>

      <section className="rs-industry-section" aria-labelledby="industry-data-title">
        <div className="rs-industry-section-heading"><div><span>03 / AUTHORITATIVE SOURCES</span><h2 id="industry-data-title">Freight & industry resources</h2></div><p>Open the responsible official source for operational information.</p></div>
        <div className="rs-industry-resource-grid">{LINKS.map((item) => <article className="rs-industry-resource" key={item.tag}><span className="rs-industry-resource-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><a href={item.href} target="_blank" rel="noreferrer">Visit official source <span aria-hidden="true">↗</span></a></article>)}</div>
      </section>

      <aside className="rs-industry-truth" role="note"><strong>About live freight details</strong><p>Train-by-train cargo, tonnage, consignor/consignee and company manifests are not present in RailSaathi’s current passenger database. This page does not simulate them. Such details should appear here only after a verified, authorised data integration is connected.</p></aside>
    </div>
  )
}
