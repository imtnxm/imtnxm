/*
 * Slate Kitchen Renovations: business details in one place.
 *
 * Anything left empty ("" or []) is hidden from the site, so nothing unverified
 * is ever shown to visitors. Fill these in with real, provable facts only.
 */
window.SLATE_CONFIG = {
  businessName: "Slate Kitchen Renovations",

  // Contact. `phone` is digits only for the tap-to-call link (e.g. "0412345678"
  // or "+61412345678"). `phoneDisplay` is what people read (e.g. "0412 345 678").
  phone: "",
  phoneDisplay: "",
  email: "",

  // Compliance. Shown in the top bar, quote page and footer when set.
  licence: "",          // e.g. "QBCC 1234567"
  abn: "",              // e.g. "12 345 678 901"

  // Proof. Each one only appears once it has a value.
  rating: "",           // e.g. "4.9"
  reviewCount: "",      // e.g. "86"
  reviewsUrl: "",       // link to the Google Business Profile reviews
  yearsTrading: "",     // e.g. "12"
  kitchensCompleted: "",// e.g. "250"

  // Price anchor shown in the hero when set, e.g. "$24,900".
  // Only set this if Slate is happy to be held to it.
  priceFrom: "",

  // Real client reviews. The Reviews section and nav link appear when this has
  // at least one entry. Example entry:
  // { quote: "...", name: "Sarah M.", suburb: "Paddington", project: "Full renovation" }
  reviews: [],

  // Where finished quote requests are sent. Use a form service such as Formspree
  // (https://formspree.io/f/xxxxxxx) or your own endpoint that accepts JSON.
  // Until this is set, the quote form tells the visitor it is not connected
  // instead of pretending the enquiry was sent.
  formEndpoint: "",

  // Optional calendar link (Calendly, Cal.com, etc.) offered after a quote request.
  bookingUrl: "",

  // Optional Google Tag Manager container, e.g. "GTM-XXXXXXX".
  gtmId: ""
};
