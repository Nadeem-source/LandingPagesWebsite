export type PageCategory =
  | 'Business Landing Pages'
  | 'SaaS Landing Pages'
  | 'Product Landing Pages'
  | 'App Landing Pages'
  | 'Real Estate Landing Pages'
  | 'Restaurant Landing Pages'
  | 'Educational Landing Pages'
  | 'Portfolio Landing Pages'
  | 'Agency Landing Pages'
  | 'E-commerce Landing Pages'
  | 'Personal Branding Landing Pages'
  | 'Event Landing Pages'
  | 'Lead Generation Landing Pages'
  | 'Coming Soon Pages';

export type LayoutVariant =
  | 'split-right'
  | 'split-left'
  | 'centered-dark'
  | 'editorial-minimal'
  | 'asymmetric-bento'
  | 'bold-navy';

export type FontPairingId =
  | 'jakarta-dm'
  | 'editorial-serif'
  | 'compact-sans'
  | 'modern-grotesk';

export type DesignStyle =
  | 'Modern SaaS'
  | 'Minimal Editorial'
  | 'Bold Corporate Navy'
  | 'High-Contrast Dark'
  | 'Warm Hospitality'
  | 'Technical Precision';

export type SceneArtworkId =
  | 'none'
  | 'saas'
  | 'architecture'
  | 'mobile'
  | 'hardware'
  | 'culinary'
  | 'academy'
  | 'commerce'
  | 'conference'
  | 'countdown';

export type SectionType =
  | 'hero'
  | 'logos'
  | 'features'
  | 'howItWorks'
  | 'stats'
  | 'testimonials'
  | 'pricing'
  | 'faq'
  | 'cta'
  | 'contact'
  | 'footer';

export interface PageTheme {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  darkHero: boolean;
  fontPairing: FontPairingId;
  borderRadius: 'sharp' | 'medium' | 'soft';
}

export interface PageSeo {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  meta?: string;
}

export interface StepItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatarUrl: string;
}

export interface PricingTierItem {
  id: string;
  name: string;
  audience: string;
  price: string;
  cadence: string;
  description: string;
  highlighted?: boolean;
  features: string[];
  ctaText: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PageSection {
  id: string;
  type: SectionType;
  label: string;
  visible: boolean;
  kicker?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  imageUrl?: string;
  imageAlt?: string;
  sceneId?: SceneArtworkId;
  brandName?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  logos?: string[];
  features?: FeatureItem[];
  steps?: StepItem[];
  stats?: StatItem[];
  testimonials?: TestimonialItem[];
  pricingTiers?: PricingTierItem[];
  faqs?: FaqItem[];
  footerNote?: string;
}

export interface LandingPageData {
  id?: string;
  userId?: string;
  title: string;
  slug: string;
  category: PageCategory;
  status: 'draft' | 'published';
  templateId?: string;
  layoutVariant: LayoutVariant;
  theme: PageTheme;
  seo: PageSeo;
  sections: PageSection[];
  viewCount?: number;
  publishedUrl?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateItem {
  id: string;
  name: string;
  category: PageCategory;
  description: string;
  tier: 'free' | 'premium';
  featured: boolean;
  isRecent?: boolean;
  source?: 'builtin' | 'sheets';
  layoutVariant: LayoutVariant;
  previewScene: SceneArtworkId;
  theme: PageTheme;
  seo: PageSeo;
  sections: PageSection[];
  createdAt?: string;
}

export interface GeneratorInput {
  businessName: string;
  category: PageCategory;
  productName: string;
  targetAudience: string;
  description: string;
  objective: string;
  colorScheme: string;
  designStyle: DesignStyle;
  brandSlogan: string;
  contactDetails: string;
  ctaText: string;
}

export type AiToolKind =
  | 'headlines'
  | 'ctas'
  | 'layout'
  | 'seo'
  | 'design';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  company: string;
  avatarUrl: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  plan: 'free' | 'pro' | 'business' | string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface SubscriptionRecord {
  id: string;
  userId: string;
  userEmail: string;
  plan: string;
  status: string;
  provider: string;
  externalId?: string;
  aiLimit: number;
  aiUsed: number;
  periodStart?: string;
  periodEnd?: string;
  updatedAt?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  aiLimit: number;
  maxProjects: number;
  premiumTemplates: boolean;
  advancedExport: boolean;
  seoTools: boolean;
  customBranding: boolean;
  description: string;
}

export interface AIUsageRecord {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  model: string;
  category: string;
  promptTokens: number;
  outputTokens: number;
  durationMs: number;
  status: string;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  type: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: 'new' | 'resolved' | string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  activeUsers: number;
  totalPages: number;
  publishedPages: number;
  draftPages: number;
  customTemplates: number;
  totalAiCalls: number;
  openEnquiries: number;
  totalViews: number;
  paidSubscriptions: number;
}

export interface BackendStatus {
  aiConfigured: boolean;
  sheetsConfigured: boolean;
  hostingConfigured: boolean;
  appUrl: string;
  paymentConfigured: boolean;
  paymentProvider: string;
  emailConfigured: boolean;
}

export interface PublicSiteSettings {
  site_name: string;
  hero_headline: string;
  hero_subheadline: string;
  announcement_text: string;
  support_email: string;
  plans: PricingPlan[];
}
