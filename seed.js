/* Zunsports — built-in seed data.
   Used by index.html (app.js) as a fallback when the Firebase database is
   empty or unreachable, and by admin.html (admin.js) for the one-click
   "Load seed data into database" action. Keep shapes in sync with the DB:
   /zunsports_v1/{settings,categories,banners,products,inquiries}          */

const SEED = {
  settings: {
    siteTitle: "Zunsports",
    tagline: "Sportswear Manufacturer & Exporter",
    announcement: "Private label sportswear from Sialkot, Pakistan — your logo, your brand.",
    heroTitle: "Premium Sportswear, Made in Sialkot",
    heroSubtitle: "Zunsports manufactures hoodies, football kits, tracksuits and training wear for brands worldwide — with your own private label.",
    whatsapp: "03044507018",
    email: "zunsports03@gmail.com",
    address: "Sialkot, Punjab, Pakistan",
    founder: "Muhammad Umer",
    aboutText: "Zunsports is a Sialkot-based sportswear manufacturer and exporter founded by Muhammad Umer. We produce private-label apparel for sports brands, clubs and shops around the world — cut, stitched and finished in Sialkot, the world's sporting-goods capital. Every order is checked piece by piece before dispatch, and prices are quoted on request based on your exact specification."
  },

  categories: [
    { id: "hoodies",   name: "Hoodies",               icon: "", blurb: "Pullover & zip-up fleece hoodies" },
    { id: "kits",      name: "Football Kits",         icon: "", blurb: "Full team kits with your badge & sponsor" },
    { id: "tracksuits",name: "Tracksuits & Jackets",  icon: "", blurb: "Tracksuits, softshell & training jackets" },
    { id: "training",  name: "Training Wear",         icon: "", blurb: "Tees, shorts, joggers & polos" }
  ],

  banners: [
    {
      id: "b1",
      title: "Your Brand. Your Label.",
      subtitle: "Private-label hoodies & sportswear manufactured in Sialkot — woven labels, printed logos, custom packaging.",
      ctaText: "Shop Products",
      ctaTarget: "#products",
      bg: "linear-gradient(120deg,#FDF9F7 0%,#F9ECEC 55%,#F5E3E3 100%)",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80"
    },
    {
      id: "b2",
      title: "Football Kits for Teams & Clubs",
      subtitle: "Complete kits — shirt, shorts & socks — with your club badge, numbers and sponsor prints.",
      ctaText: "View Football Kits",
      ctaTarget: "#products",
      bg: "linear-gradient(120deg,#F9ECEC 0%,#FDF9F7 60%,#F5E3E3 100%)",
      image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1600&q=80"
    },
    {
      id: "b3",
      title: "Small Orders, Big Quality",
      subtitle: "Start small, grow big. Trial orders welcome with full quality checking before dispatch.",
      ctaText: "Send an Inquiry",
      ctaTarget: "#contact",
      bg: "linear-gradient(120deg,#F5E3E3 0%,#FDF9F7 55%,#F9ECEC 100%)",
      image: "https://images.pexels.com/photos/27893064/pexels-photo-27893064.jpeg?auto=compress&cs=tinysrgb&w=1600"
    }
  ],

  products: [
    {
      id: "p1", name: "Pullover Hoodie", category: "hoodies",
      priceNote: "Price on request", moq: "", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80", featured: true, active: true,
      description: "Classic pullover hoodie in brushed fleece (350 GSM, 80/20 cotton-poly). Kangaroo pocket, ribbed cuffs and hem, drawstring hood. Your logo by print or embroidery, woven label included."
    },
    {
      id: "p2", name: "Zip-Up Hoodie", category: "hoodies",
      priceNote: "Price on request", moq: "", image: "https://images.pexels.com/photos/5825332/pexels-photo-5825332.jpeg?auto=compress&cs=tinysrgb&w=900", featured: true, active: true,
      description: "Full-zip hoodie in soft brushed fleece with metal zip, split kangaroo pockets and ribbed trims. Ideal for team warm-ups and casual ranges — private label ready."
    },
    {
      id: "p3", name: "Football Kit", category: "kits",
      priceNote: "Price on request", moq: "", image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80", featured: true, active: true,
      description: "Complete football kit — jersey, shorts and socks — in breathable interlock fabric. Sublimation or screen print with your badge, player names, numbers and sponsors."
    },
    {
      id: "p4", name: "Tracksuit", category: "tracksuits",
      priceNote: "Price on request", moq: "", image: "https://images.pexels.com/photos/6311316/pexels-photo-6311316.jpeg?auto=compress&cs=tinysrgb&w=900", featured: true, active: true,
      description: "Two-piece tracksuit (zip jacket + trouser) in durable tricot. Elastic waist with drawcord, zip pockets and tapered fit. Embroidery or print branding on chest and leg."
    },
    {
      id: "p5", name: "Softshell Jacket", category: "tracksuits",
      priceNote: "Price on request", moq: "", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80", featured: false, active: true,
      description: "Water-resistant softshell jacket with fleece lining, adjustable cuffs and hem. A premium outer layer for training staff, coaches and outdoor ranges."
    },
    {
      id: "p6", name: "Training T-Shirt", category: "training",
      priceNote: "Price on request", moq: "", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80", featured: false, active: true,
      description: "Lightweight dry-fit training tee with moisture-wicking finish and athletic cut. Print or heat-transfer logo; wide colour range available."
    },
    {
      id: "p7", name: "Training Shorts", category: "training",
      priceNote: "Price on request", moq: "", image: "https://greatnesswins.com/cdn/shop/files/core-tech-training-short-473713.jpg?width=900", featured: false, active: true,
      description: "Breathable training shorts in interlock / speedo fabric with elastic drawcord waist and side pockets. Matching shorts for kits and gym ranges."
    },
    {
      id: "p8", name: "Joggers", category: "training",
      priceNote: "Price on request", moq: "", image: "https://images.pexels.com/photos/33055598/pexels-photo-33055598.jpeg?auto=compress&cs=tinysrgb&w=900", featured: false, active: true,
      description: "Tapered fleece joggers with ribbed ankle cuffs, drawcord waist and deep pockets. Comfortable everyday and training fit — embroidery branding available."
    },
    {
      id: "p9", name: "Polo Shirt", category: "training",
      priceNote: "Price on request", moq: "", image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=80", featured: false, active: true,
      description: "Classic piqué polo with ribbed collar and cuffs, side vents and embroidered chest logo. Perfect for staff uniforms, golf and corporate sport ranges."
    }
  ]
};

/* FAQs shown on the storefront (static content, edited in code only). */
const FAQS = [
  { q: "Can I start with a small trial order?",
    a: "Yes — you can start with a small trial order to check the quality first, then scale up as your brand grows." },
  { q: "Can you put my own logo and label on the garments?",
    a: "Yes — private label is our speciality. We add your printed or embroidered logo, woven neck label, hang tags and custom packaging." },
  { q: "How do I get a price?",
    a: "Prices are quoted on request because they depend on fabric, GSM, sizes and branding. Add products to the inquiry basket and send it — we reply with a full quote." },
  { q: "Do you ship internationally?",
    a: "Yes, we export worldwide from Sialkot, Pakistan by air and sea courier, with tracking shared once your order is dispatched." },
  { q: "How long does production take?",
    a: "Samples usually take 7–10 days after approval. Bulk production timelines are confirmed with your quotation, depending on quantity and fabric." }
];
