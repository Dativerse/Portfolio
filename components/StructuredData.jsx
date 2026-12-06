import { audience, checkpoint, seo, site } from "@/data/site";

/**
 * schema.org JSON-LD describing the site, the person and the service, so search
 * engines understand who Dat is, what Dativerse offers and how to get in touch.
 */
export default function StructuredData() {
  const url = `${site.url}/`;
  const ids = { website: `${url}#website`, person: `${url}#person`, org: `${url}#organization` };

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url,
        name: site.brand,
        description: seo.description,
        inLanguage: "en",
        publisher: { "@id": ids.org },
      },
      {
        "@type": "Person",
        "@id": ids.person,
        name: site.name,
        jobTitle: site.role,
        url,
        email: `mailto:${site.email}`,
        sameAs: [site.linkedin],
        knowsAbout: seo.topics,
        worksFor: { "@id": ids.org },
      },
      {
        "@type": "Organization",
        "@id": ids.org,
        name: site.brand,
        url,
        logo: `${site.url}/apple-touch-icon.png`,
        image: `${site.url}/og-image.png`,
        slogan: seo.tagline,
        description: seo.description,
        email: site.email,
        founder: { "@id": ids.person },
        sameAs: [site.linkedin],
        knowsAbout: seo.topics,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          email: site.email,
          url: site.booking.url,
          availableLanguage: ["English"],
        },
        makesOffer: checkpoint.items.map((item) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: item.title, description: item.body },
        })),
        audience: audience.items.map((item) => ({ "@type": "Audience", audienceType: item.title })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Escape "<" so the JSON can never close the <script> tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
