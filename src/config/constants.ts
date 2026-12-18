import type { DesignStyle, PageCategory, PricingPlan, SceneArtworkId } from '../types/index.ts';

export const BRAND_NAME = 'Pageframe';

/**
 * Verified male-only generated photographic assets.
 * Every human photograph across the platform strictly depicts adult men only.
 */
export const MALE_MEDIA = {
  heroFounder: '/src/assets/images/hero_male_founder_1797591376004.jpg',
  teamStudio: '/src/assets/images/male_team_studio_1797591377287.jpg',
  avatarTariq: '/src/assets/images/avatar_male_tariq_1797591376580.jpg',
  avatarDavid: '/src/assets/images/avatar_male_david_1797591379002.jpg',
  avatarHenrik: '/src/assets/images/avatar_male_henrik_1797591376950.jpg',
  avatarKenji: '/src/assets/images/avatar_male_kenji_1797591377142.jpg',
} as const;

export const MALE_AVATAR_LIST = [
  MALE_MEDIA.avatarTariq,
  MALE_MEDIA.avatarDavid,
  MALE_MEDIA.avatarHenrik,
  MALE_MEDIA.avatarKenji,
];

export const MALE_IMAGE_GALLERY: Array<{ id: string; label: string; url: string; alt: string; category: string }> = [
  {
    id: 'founder-desk',
    label: 'Male Founder at Studio Desk',
    url: MALE_MEDIA.heroFounder,
    alt: 'Male software founder working on a laptop in a bright navy and white architectural studio',
    category: 'Editorial',
  },
  {
    id: 'team-studio',
    label: 'Male Co-Founders Collaborating',
    url: MALE_MEDIA.teamStudio,
    alt: 'Two male product designers reviewing a landing page together in a modern office',
    category: 'Team',
  },
  {
    id: 'portrait-tariq',
    label: 'Executive Portrait — Tariq',
    url: MALE_MEDIA.avatarTariq,
    alt: 'Studio portrait of a male SaaS founder wearing a navy crewneck sweater',
    category: 'Portrait',
  },
  {
    id: 'portrait-david',
    label: 'Director Portrait — David',
    url: MALE_MEDIA.avatarDavid,
    alt: 'Studio portrait of a male agency director wearing a charcoal blazer and glasses',
    category: 'Portrait',
  },
  {
    id: 'portrait-henrik',
    label: 'Founder Portrait — Henrik',
    url: MALE_MEDIA.avatarHenrik,
    alt: 'Studio portrait of a male business executive in a slate-blue Oxford shirt',
    category: 'Portrait',
  },
  {
    id: 'portrait-kenji',
    label: 'Consultant Portrait — Kenji',
    url: MALE_MEDIA.avatarKenji,
    alt: 'Studio portrait of a male independent developer wearing a black knit polo',
    category: 'Portrait',
  },
];

export const SCENE_ARTWORK_OPTIONS: Array<{ id: SceneArtworkId; label: string; description: string }> = [
  { id: 'none', label: 'Use Photo / No Artwork', description: 'Display the chosen photograph or text-only layout' },
  { id: 'saas', label: 'SaaS Workspace Interface', description: 'Clean multi-panel analytics and workflow UI mockup' },
  { id: 'architecture', label: 'Architectural Residence', description: 'Minimalist modern building elevation illustration' },
  { id: 'mobile', label: 'Mobile App Showcase', description: 'Crisp phone interface frame for fintech and utility apps' },
  { id: 'hardware', label: 'Precision Hardware', description: 'Minimalist studio device rendering for product launches' },
  { id: 'culinary', label: 'Culinary Dining Menu', description: 'Editorial tasting-menu and table geometry visual' },
  { id: 'academy', label: 'Course & Curriculum Card', description: 'Structured syllabus and lesson progress layout' },
  { id: 'commerce', label: 'Catalog Product Grid', description: 'Minimalist storefront item showcase layout' },
  { id: 'conference', label: 'Event Stage & Schedule', description: 'Editorial keynote agenda and venue pass graphic' },
  { id: 'countdown', label: 'Launch Readiness Grid', description: 'Architectural release milestone card for coming soon pages' },
];

export const PAGE_CATEGORIES: PageCategory[] = [
  'Business Landing Pages',
  'SaaS Landing Pages',
  'Product Landing Pages',
  'App Landing Pages',
  'Real Estate Landing Pages',
  'Restaurant Landing Pages',
  'Educational Landing Pages',
  'Portfolio Landing Pages',
  'Agency Landing Pages',
  'E-commerce Landing Pages',
  'Personal Branding Landing Pages',
  'Event Landing Pages',
  'Lead Generation Landing Pages',
  'Coming Soon Pages',
];

export const DESIGN_STYLES: DesignStyle[] = [
  'Modern SaaS',
  'Minimal Editorial',
  'Bold Corporate Navy',
  'High-Contrast Dark',
  'Warm Hospitality',
  'Technical Precision',
];

export const COLOR_SCHEMES = [
  'Navy & Cobalt',
  'Midnight Violet',
  'Slate & Emerald',
  'Editorial Charcoal',
  'Espresso & Amber',
  'Obsidian & Steel',
];

export const PAGE_OBJECTIVES = [
  'Capture qualified leads & demo requests',
  'Drive free trial sign-ups',
  'Sell a single flagship product',
  'Grow an early-access waitlist',
  'Book consultation calls',
  'Register event attendees',
  'Increase app downloads',
  'Accept course enrollments',
];

export const DEFAULT_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For solo exploration',
    monthlyPrice: 0,
    aiLimit: 3,
    maxProjects: 3,
    premiumTemplates: false,
    advancedExport: false,
    seoTools: false,
    customBranding: false,
    description: 'Generate your first three landing pages with AI, customize core copy, and export clean HTML.',
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For freelancers and startups',
    monthlyPrice: 29,
    aiLimit: 50,
    maxProjects: 25,
    premiumTemplates: true,
    advancedExport: true,
    seoTools: true,
    customBranding: true,
    description: 'Unlock higher generation limits, all premium templates, SEO metadata tools, and ZIP source export.',
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'For agencies and teams',
    monthlyPrice: 79,
    aiLimit: 250,
    maxProjects: 150,
    premiumTemplates: true,
    advancedExport: true,
    seoTools: true,
    customBranding: true,
    description: 'Built for multi-brand client delivery with expanded quotas, advanced styling, and priority usage capacity.',
  },
];

export const SHEETS_SCHEMA_DOCS: Array<{ name: string; purpose: string; columns: string[] }> = [
  {
    name: 'Users',
    purpose: 'Registered user accounts, roles, status, plan, and salted scrypt password hashes.',
    columns: ['id', 'email', 'name', 'company', 'avatarUrl', 'passwordHash', 'role', 'status', 'plan', 'tokenVersion', 'resetTokenHash', 'resetTokenExpiresAt', 'createdAt', 'updatedAt', 'lastLoginAt'],
  },
  {
    name: 'LandingPages',
    purpose: 'Draft and published landing page JSON documents, slugs, theme, SEO metadata, and view counters.',
    columns: ['id', 'userId', 'title', 'slug', 'category', 'status', 'templateId', 'layoutVariant', 'themeJson', 'seoJson', 'sectionsJson', 'viewCount', 'publishedUrl', 'publishedAt', 'createdAt', 'updatedAt'],
  },
  {
    name: 'Templates',
    purpose: 'Admin-created or edited templates extending the 16 built-in starter templates.',
    columns: ['id', 'name', 'category', 'description', 'tier', 'featured', 'layoutVariant', 'previewScene', 'themeJson', 'seoJson', 'sectionsJson', 'createdBy', 'createdAt', 'updatedAt'],
  },
  {
    name: 'Categories',
    purpose: 'Taxonomy of the 14 supported landing page categories (seeded automatically).',
    columns: ['id', 'name', 'slug', 'description', 'sortOrder', 'active'],
  },
  {
    name: 'Subscriptions',
    purpose: 'Active user plan assignment, monthly AI generation quota, and external gateway reference.',
    columns: ['id', 'userId', 'userEmail', 'plan', 'status', 'provider', 'externalId', 'aiLimit', 'aiUsed', 'periodStart', 'periodEnd', 'updatedAt'],
  },
  {
    name: 'Payments',
    purpose: 'Verified external payment gateway transaction records (never populated by simulated clicks).',
    columns: ['id', 'userId', 'userEmail', 'plan', 'amountCents', 'currency', 'provider', 'externalRef', 'status', 'createdAt'],
  },
  {
    name: 'AIUsage',
    purpose: 'Audit log of every server-side Gemini AI generation request, latency, and outcome.',
    columns: ['id', 'userId', 'userEmail', 'action', 'model', 'category', 'promptTokens', 'outputTokens', 'durationMs', 'status', 'createdAt'],
  },
  {
    name: 'Enquiries',
    purpose: 'Contact form submissions, enterprise plan requests, and newsletter subscriptions.',
    columns: ['id', 'type', 'name', 'email', 'company', 'subject', 'message', 'status', 'createdAt', 'updatedAt'],
  },
  {
    name: 'AdminSettings',
    purpose: 'Key-value platform settings including editable homepage headline copy and pricing plan JSON.',
    columns: ['key', 'value', 'updatedAt', 'updatedBy'],
  },
  {
    name: 'Analytics',
    purpose: 'Pageview records captured whenever a visitor loads a published /p/:slug landing page.',
    columns: ['id', 'pageId', 'slug', 'eventType', 'referrer', 'userAgentHash', 'createdAt'],
  },
];

export const HOME_TESTIMONIALS = [
  {
    name: 'Tariq Mahmood',
    role: 'Founder',
    company: 'Kestrel Cloud',
    avatar: MALE_MEDIA.avatarTariq,
    quote: 'Before Pageframe, each feature launch waited ten days for frontend engineering. We now draft, refine copy in the editor, and publish a responsive release page in under forty minutes.',
    metric: '10 days to 40 min per launch page',
  },
  {
    name: 'David Okafor',
    role: 'Managing Director',
    company: 'Bramwell Studio',
    avatar: MALE_MEDIA.avatarDavid,
    quote: 'Our four-person agency exports clean, dependency-free HTML and CSS straight into client repositories. Regenerating a single weak FAQ or hero block saves hours of revision calls.',
    metric: '3.5 hrs saved per client draft',
  },
  {
    name: 'Henrik Lindholm',
    role: 'Head of Growth',
    company: 'Northline Logistics',
    avatar: MALE_MEDIA.avatarHenrik,
    quote: 'Storing projects, enquiries, and usage logs directly in our company Google Sheet let operations audit every campaign lead without provisioning another database vendor.',
    metric: '100% campaign leads in Google Sheets',
  },
  {
    name: 'Kenji Takahashi',
    role: 'Independent Consultant',
    company: 'Takahashi Advisory',
    avatar: MALE_MEDIA.avatarKenji,
    quote: 'I replaced a bloated website builder with a single exported Pageframe page. Load weight dropped sharply and my booking enquiry rate rose over the first quarter.',
    metric: 'Zero runtime bloat on exported pages',
  },
];

export const HOME_FAQS = [
  {
    question: 'Do I need to write HTML, CSS, or JavaScript to build a page?',
    answer: 'No. Enter your business details in the AI Generator or pick any of the 16 templates, then edit headlines, copy, colors, fonts, images, and section order inside the visual editor. When you are ready, export the complete HTML, CSS, and JavaScript source bundle.',
  },
  {
    question: 'How does the Google Sheets and Google Apps Script backend work?',
    answer: 'Pageframe ships with a complete Google Apps Script file (Code.gs) that automatically initializes 10 structured sheets inside your spreadsheet: Users, LandingPages, Templates, Categories, Subscriptions, Payments, AIUsage, Enquiries, AdminSettings, and Analytics. The server proxies authenticated requests over HTTPS using a shared secret stored only in server environment variables.',
  },
  {
    question: 'Can I regenerate just one section instead of rewriting the whole page?',
    answer: 'Yes. Both the AI Generator review screen and the Live Page Editor include per-section regeneration for the hero, features, how-it-works steps, testimonials, FAQ, CTA banner, and SEO metadata, leaving all your other edits untouched.',
  },
  {
    question: 'How are published URLs and payments handled?',
    answer: 'Real shareable /p/:slug URLs are created only after your Google Apps Script backend and hosting URL are configured—Pageframe never displays fake published links. Likewise, the billing module connects to an external checkout provider (such as Stripe, Paddle, or Lemon Squeezy) via server environment variables and never marks a payment complete without gateway verification.',
  },
  {
    question: 'How are user passwords and AI credentials stored?',
    answer: 'Passwords are never stored in plain text. The server hashes every password with Node scrypt and a unique random salt before writing to the Users sheet. All AI calls execute strictly on the server so keys are never shipped to the browser.',
  },
];

export const LOCAL_DRAFT_KEY = 'pageframe_editor_local_draft_v1';
