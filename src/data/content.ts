// Route coordinates preserve the original camera choreography as the journey grows.
export const routeLength = 1.3;
export const chapters = [
  {
    title: "One person",
    p: 0,
    stop: 0,
    line: "Systems thinking from database schema to final pixel. I co-founded ThreeDot to build AI agents, hospitality software, and automation that work together.",
  },
  {
    title: "Software as we know it is dead",
    p: 0.15,
    stop: 0.211,
    line: "A dashboard asks you to act. An agent can do the work, draft the invoice, and stop exactly where your approval matters.",
  },
  {
    title: "A new frame of mind",
    p: 0.3,
    stop: 0.386,
    line: "Keep the data local. Give each agent only the access it needs. Make the next decision easy to see.",
  },
  {
    title: "The work",
    p: 0.5,
    stop: 0.528,
    line: "Three systems built for real operations.",
  },
  {
    title: "Sattva Homes",
    p: 0.7,
    stop: 0.791,
    line: "An interactive home configurator. Compare exterior finishes, then lift the roof to explore the layout.",
  },
  {
    title: "Services & current work",
    p: 0.9,
    stop: 0.991,
    line: "At ThreeDot, I’m building AI agents, hotel revenue software and automation for day-to-day operations.",
  },
  {
    title: "What’s next",
    p: 1.075,
    stop: 1.129,
    line: "Open for select builds & collaborations · 2026",
  },
  {
    title: "Shipped",
    p: 1.184,
    stop: routeLength,
    line: "After hours, I build tools for learning and computer vision. I also study market structure and trade forex and crypto.",
  },
].map((c) => ({ ...c, p: c.p / routeLength, stop: c.stop / routeLength }));
export const services = [
  [
    "AI & voice agents",
    "I build agents that handle calls, draft invoices and ask for approval before taking sensitive actions.",
  ],
  [
    "Full-stack products",
    "I design and ship web products from database to interface, including pricing tools and interactive 3D configurators.",
  ],
  [
    "Business automation",
    "I connect finance, people and operations tools so teams can review exceptions and spend less time on repeat tasks.",
  ],
  [
    "Local AI & vision",
    "I build camera analytics and self-hosted AI workflows that keep inference on your own hardware.",
  ],
];
export const finishes = ["Limestone", "Terracotta", "Graphite"];
export const email = "vatsalrvachhani46@gmail.com";
export const profiles = [
  ["GitHub", "https://github.com/igl2105"],
  ["TC Universal", "https://github.com/TCUNIVERSAL"],
  ["X", "https://x.com/VatsalVach36230"],
];
export const projects = [
  {
    name: "RevFlow",
    short: "RevFlow",
    category: "Hospitality · SaaS · AI",
    p: 0.528 / routeLength,
    summary:
      "A hotel revenue management system that works without a property management system integration.",
    detail:
      "An autonomous research agent tracks market trends. A deterministic rate engine weighs those signals against hotel pricing rules to recommend a rate. MongoDB and Redis support the workflow.",
    stack: "MongoDB · Redis · Pricing engine",
    href: "https://revflow-ai.vercel.app/",
    art: "/images/revflow.webp",
    caption: "Rate intelligence · Illustrative hotel data",
    alt: "RevFlow recommends ₹5,800 for a deluxe room, compared with the current ₹5,200 rate and a ₹5,500 market median.",
  },
  {
    name: "Autonomous Finance & Voice Agents",
    short: "Finance & Voice Agents",
    category: "MCP · Automation · Guardrails",
    p: 0.596 / routeLength,
    summary:
      "Enterprise agents that prepare work for review and keep permissions narrow.",
    detail:
      "A Zoho Books agent drafts double-entry invoices through zoho-mcp. Read-only accounts limit discovery, and a human approves the draft. Separate workflows handle Zoho People milestones and outbound voice calls with Vapi and Supabase.",
    stack: "Zoho Books · MCP · Vapi · Supabase",
    art: "/images/agents.svg",
  },
  {
    name: "Local Edge Vision Monitor",
    short: "Edge Vision Monitor",
    category: "Computer vision · Local AI",
    p: 0.662 / routeLength,
    summary:
      "A self-hosted arrival monitor for hotel entrances and reception desks.",
    detail:
      "Apple Silicon runs detection locally and records arrivals with timestamps. The system uses YOLOv8, YOLO26n and NVIDIA PeopleNet without sending frames to a cloud inference service.",
    stack: "YOLOv8 · YOLO26n · NVIDIA PeopleNet",
    art: "/images/vision.webp",
    caption: "Simulated luggage theft · Illustrative detections",
    alt: "Staged hotel lobby scene with two people and a suitcase marked for review.",
  },
];
export const experiments = [
  ["RAG Python Tutor", "https://github.com/igl2105/RAG-Based-Python-Tutor"],
  ["Business Card Scanner", "https://github.com/igl2105/Card-Scanner-"],
  ["IntelliTest AI", "https://github.com/igl2105/IntelliTest-AI"],
];
export const stack = [
  "Python",
  "TypeScript / JavaScript",
  "React",
  "Vite",
  "Node.js",
  "MongoDB",
  "Redis",
  "Supabase",
  "MySQL",
  "MCP",
  "YOLO / MediaPipe",
  "Vapi",
  "Docker",
  "Self-hosted AI",
];
export const chapterAt = (p: number) =>
  chapters.reduce((i, c, j) => (p >= c.p ? j : i), 0);
export const projectAt = (p: number) =>
  p * routeLength < 0.562 ? 0 : p * routeLength < 0.629 ? 1 : 2;
