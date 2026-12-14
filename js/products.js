"use strict";

// Update these shop settings before publishing. Use international digits for
// WhatsApp, including the country code (91 for India), without a plus sign.
const STORE = {
  whatsappNumber: "919888284249",
  upiId: "",
  upiQrImage: "",
};

// Sample listings. Replace them with your designs before accepting orders.
// Keep each id unique and stable. Prices are whole rupees.
const PRODUCTS = [
  {
    id: "1",
    name: "Botanical relief panel",
    type: "3D",
    price: 1499,
    formats: ["STL", "RLF"],
    dimensions: "300 × 220 mm",
    uses: "Decorative panels and wall art. Confirm usage terms before ordering.",
    description: "Layered petals and leaves create a sculpted relief for a decorative panel.",
    image: "images/floral.svg",
    alt: "Illustrated botanical relief with layered petals on a walnut panel",
    featured: true,
  },
  {
    id: "2",
    name: "Geometric lattice screen",
    type: "2D",
    price: 649,
    formats: ["DXF", "SVG"],
    dimensions: "600 × 400 mm",
    uses: "Decorative screens and cabinet inserts. Confirm usage terms before ordering.",
    description: "A repeating diamond and petal pattern for flat cutting projects.",
    image: "images/lattice.svg",
    alt: "Illustrated diamond lattice cut into a pale plywood panel",
    featured: true,
  },
  {
    id: "3",
    name: "Contour wave engraving",
    type: "2D",
    price: 449,
    formats: ["DXF", "SVG"],
    dimensions: "360 × 250 mm",
    uses: "Engraved signs and decorative panels. Confirm usage terms before ordering.",
    description: "Parallel curves form a flowing contour pattern for surface engraving.",
    image: "images/wave.svg",
    alt: "Illustrated parallel contour waves engraved in a warm wood panel",
    featured: true,
  },
];
