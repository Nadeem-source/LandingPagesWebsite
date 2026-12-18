import { MALE_AVATAR_LIST, MALE_MEDIA } from '../config/constants.ts';
import { THEME_PRESETS } from '../styles/tokens.ts';
import type {
  LandingPageData,
  LayoutVariant,
  PageCategory,
  PageSection,
  SceneArtworkId,
  SectionType,
} from '../types/index.ts';
import { createId, slugify } from './sanitize.ts';

export function categoryDefaultScene(category: PageCategory): SceneArtworkId {
  switch (category) {
    case 'SaaS Landing Pages':
      return 'saas';
    case 'Real Estate Landing Pages':
      return 'architecture';
    case 'App Landing Pages':
      return 'mobile';
    case 'Product Landing Pages':
      return 'hardware';
    case 'Restaurant Landing Pages':
      return 'culinary';
    case 'Educational Landing Pages':
      return 'academy';
    case 'E-commerce Landing Pages':
      return 'commerce';
    case 'Event Landing Pages':
      return 'conference';
    case 'Coming Soon Pages':
      return 'countdown';
    default:
      return 'none';
  }
}

export function createDefaultSection(type: SectionType): PageSection {
  switch (type) {
    case 'hero':
      return {
        id: createId('sec'),
        type: 'hero',
        label: 'Hero',
        visible: true,
        brandName: 'Your Brand',
        kicker: 'Built for clarity',
        heading: 'Write a clear headline that states your core outcome',
        subheading: 'Explain who this offer serves, what problem it removes, and what happens when a visitor clicks the primary button.',
        primaryCtaText: 'Get Started',
        primaryCtaHref: '#contact',
        secondaryCtaText: 'See How It Works',
        secondaryCtaHref: '#features',
        imageUrl: MALE_MEDIA.heroFounder,
        imageAlt: 'Male founder working at a studio desk with a laptop',
        sceneId: 'none',
      };
    case 'logos':
      return {
        id: createId('sec'),
        type: 'logos',
        label: 'Trusted By',
        visible: true,
        heading: 'Trusted by independent teams and growing companies',
        logos: ['Northline', 'Harborstone', 'Kestrel Cloud', 'Bramwell', 'Alderbrook'],
      };
    case 'features':
      return {
        id: createId('sec'),
        type: 'features',
        label: 'Features',
        visible: true,
        kicker: 'Capabilities',
        heading: 'Focused tools without unnecessary complexity',
        subheading: 'Replace scattered spreadsheets and slow handoffs with one predictable workflow.',
        features: [
          { id: createId('ft'), meta: '01', title: 'Fast setup', description: 'Configure your first campaign in minutes with structured defaults.' },
          { id: createId('ft'), meta: '02', title: 'Clear reporting', description: 'Review every response and conversion milestone in one table.' },
          { id: createId('ft'), meta: '03', title: 'Direct ownership', description: 'Export clean assets or keep records inside your own workspace.' },
          { id: createId('ft'), meta: '04', title: 'Responsive output', description: 'Every block adapts cleanly across desktop, tablet, and mobile screens.' },
        ],
      };
    case 'howItWorks':
      return {
        id: createId('sec'),
        type: 'howItWorks',
        label: 'How It Works',
        visible: true,
        kicker: 'Process',
        heading: 'Three clear steps from start to launch',
        steps: [
          { id: createId('st'), number: '01', title: 'Define the brief', description: 'Share your goals, target audience, and timeline in a short intake.' },
          { id: createId('st'), number: '02', title: 'Review the draft', description: 'Inspect the layout, headline hierarchy, and supporting copy together.' },
          { id: createId('st'), number: '03', title: 'Publish with confidence', description: 'Go live on your preferred domain and measure qualified responses.' },
        ],
      };
    case 'stats':
      return {
        id: createId('sec'),
        type: 'stats',
        label: 'Metrics',
        visible: true,
        heading: 'Measured results from recent deployments',
        stats: [
          { id: createId('ms'), value: '48 hrs', label: 'Turnaround window', context: 'Average time from brief to reviewable page' },
          { id: createId('ms'), value: '99.9%', label: 'Delivery reliability', context: 'Across scheduled production releases' },
          { id: createId('ms'), value: '140+', label: 'Active client teams', context: 'Operating across commercial regions' },
        ],
      };
    case 'testimonials':
      return {
        id: createId('sec'),
        type: 'testimonials',
        label: 'Testimonials',
        visible: true,
        kicker: 'Customer feedback',
        heading: 'What teams say after switching',
        testimonials: [
          {
            id: createId('tm'),
            quote: 'The onboarding process was direct and transparent. Our team cut review cycles in half within the first month.',
            author: 'Daniel Brooks',
            role: 'Operations Director',
            company: 'Northline Freight',
            avatarUrl: MALE_AVATAR_LIST[0],
          },
          {
            id: createId('tm'),
            quote: 'Every deliverable arrived clean, legible, and ready for production without hidden dependencies.',
            author: 'Samuel Boateng',
            role: 'Partner',
            company: 'Bramwell Group',
            avatarUrl: MALE_AVATAR_LIST[1],
          },
        ],
      };
    case 'pricing':
      return {
        id: createId('sec'),
        type: 'pricing',
        label: 'Pricing',
        visible: true,
        kicker: 'Plans',
        heading: 'Straightforward pricing with clear limits',
        pricingTiers: [
          {
            id: createId('pr'),
            name: 'Starter',
            audience: 'For individuals',
            price: '$19',
            cadence: '/ month',
            description: 'Essential features to launch and validate your first offer.',
            features: ['Up to 3 active projects', 'Standard templates', 'Email support'],
            ctaText: 'Choose Starter',
          },
          {
            id: createId('pr'),
            name: 'Growth',
            audience: 'For expanding teams',
            price: '$59',
            cadence: '/ month',
            description: 'Expanded capacity and full customization for recurring campaigns.',
            highlighted: true,
            features: ['Up to 25 active projects', 'All layout variants', 'Priority response window'],
            ctaText: 'Choose Growth',
          },
        ],
      };
    case 'faq':
      return {
        id: createId('sec'),
        type: 'faq',
        label: 'FAQ',
        visible: true,
        kicker: 'Questions',
        heading: 'Common questions answered',
        faqs: [
          { id: createId('fq'), question: 'How quickly can we get started?', answer: 'Most teams complete initial setup in under one business day once project details are approved.' },
          { id: createId('fq'), question: 'Can we update content later?', answer: 'Yes. Every heading, section, and visual asset remains editable at any time.' },
        ],
      };
    case 'cta':
      return {
        id: createId('sec'),
        type: 'cta',
        label: 'Call to Action',
        visible: true,
        heading: 'Ready to move your next launch forward?',
        subheading: 'Book a quick walkthrough or request a tailored proposal with our team.',
        primaryCtaText: 'Request a Demo',
        primaryCtaHref: '#contact',
      };
    case 'contact':
      return {
        id: createId('sec'),
        type: 'contact',
        label: 'Contact',
        visible: true,
        kicker: 'Contact',
        heading: 'Start a conversation',
        subheading: 'Send your details and we will respond within one business day.',
        contactEmail: 'hello@company.example',
        contactPhone: '+1 (555) 234-8910',
        contactAddress: 'Suite 400, 120 Market Street',
        primaryCtaText: 'Send Enquiry',
      };
    case 'footer':
      return {
        id: createId('sec'),
        type: 'footer',
        label: 'Footer',
        visible: true,
        brandName: 'Your Brand',
        footerNote: `© ${new Date().getFullYear()} Your Brand. All rights reserved.`,
      };
  }
}

export function normalizeLayoutVariant(raw: unknown): LayoutVariant {
  const allowed: LayoutVariant[] = [
    'split-right',
    'split-left',
    'centered-dark',
    'editorial-minimal',
    'asymmetric-bento',
    'bold-navy',
  ];
  return allowed.includes(raw as LayoutVariant) ? (raw as LayoutVariant) : 'split-right';
}

export function resolveThemeByName(name?: string) {
  const lower = String(name || '').toLowerCase();
  const found = THEME_PRESETS.find((p) => p.name.toLowerCase() === lower || lower.includes(p.name.toLowerCase().split(' ')[0]));
  return found ? { ...found.theme } : { ...THEME_PRESETS[0].theme };
}

export interface GeneratedPagePayload {
  title?: string;
  brandName?: string;
  recommendedLayout?: string;
  recommendedTheme?: string;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string;
    ogTitle?: string;
    ogDescription?: string;
  };
  hero?: {
    kicker?: string;
    heading?: string;
    subheading?: string;
    primaryCtaText?: string;
    secondaryCtaText?: string;
  };
  logos?: string[];
  features?: {
    kicker?: string;
    heading?: string;
    subheading?: string;
    items?: Array<{ title: string; description: string; meta?: string }>;
  };
  howItWorks?: {
    kicker?: string;
    heading?: string;
    steps?: Array<{ number?: string; title: string; description: string }>;
  };
  stats?: {
    heading?: string;
    items?: Array<{ value: string; label: string; context: string }>;
  };
  testimonials?: {
    heading?: string;
    items?: Array<{ quote: string; author: string; role: string; company: string }>;
  };
  faqs?: {
    heading?: string;
    items?: Array<{ question: string; answer: string }>;
  };
  cta?: {
    heading?: string;
    subheading?: string;
    primaryCtaText?: string;
  };
  contact?: {
    heading?: string;
    subheading?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
}

export function buildLandingPageFromAi(
  raw: GeneratedPagePayload,
  input: { businessName: string; category: PageCategory; colorScheme: string; ctaText: string; contactDetails: string }
): LandingPageData {
  const brand = raw.brandName || input.businessName || 'New Landing Page';
  const title = raw.title || `${brand} — ${input.category.replace(' Landing Pages', '')}`;
  const theme = resolveThemeByName(raw.recommendedTheme || input.colorScheme);
  const layoutVariant = normalizeLayoutVariant(raw.recommendedLayout);
  if (layoutVariant === 'centered-dark' || layoutVariant === 'bold-navy') {
    theme.darkHero = true;
  }
  const sceneId = categoryDefaultScene(input.category);

  const sections: PageSection[] = [
    {
      id: createId('sec'),
      type: 'hero',
      label: 'Hero',
      visible: true,
      brandName: brand,
      kicker: raw.hero?.kicker || input.category,
      heading: raw.hero?.heading || `${brand}: Clear, measurable results`,
      subheading: raw.hero?.subheading || '',
      primaryCtaText: raw.hero?.primaryCtaText || input.ctaText || 'Get Started',
      primaryCtaHref: '#contact',
      secondaryCtaText: raw.hero?.secondaryCtaText || 'Explore Features',
      secondaryCtaHref: '#features',
      imageUrl: sceneId === 'none' ? MALE_MEDIA.heroFounder : '',
      imageAlt: `${brand} founder reviewing product plan at a desk`,
      sceneId,
    },
    ...(raw.logos && raw.logos.length > 0
      ? [{
          id: createId('sec'),
          type: 'logos' as const,
          label: 'Trusted By',
          visible: true,
          heading: `Trusted by teams working with ${brand}`,
          logos: raw.logos.slice(0, 6),
        }]
      : []),
    {
      id: createId('sec'),
      type: 'features',
      label: 'Features',
      visible: true,
      kicker: raw.features?.kicker || 'Key benefits',
      heading: raw.features?.heading || `Why teams choose ${brand}`,
      subheading: raw.features?.subheading || '',
      features: (raw.features?.items || []).slice(0, 6).map((item, idx) => ({
        id: createId('ft'),
        meta: item.meta || String(idx + 1).padStart(2, '0'),
        title: item.title,
        description: item.description,
      })),
    },
    {
      id: createId('sec'),
      type: 'howItWorks',
      label: 'How It Works',
      visible: true,
      kicker: raw.howItWorks?.kicker || 'Process',
      heading: raw.howItWorks?.heading || 'How it works',
      steps: (raw.howItWorks?.steps || []).slice(0, 4).map((s, idx) => ({
        id: createId('st'),
        number: s.number || String(idx + 1).padStart(2, '0'),
        title: s.title,
        description: s.description,
      })),
    },
    ...(raw.stats?.items?.length
      ? [{
          id: createId('sec'),
          type: 'stats' as const,
          label: 'Metrics',
          visible: true,
          heading: raw.stats.heading || 'Key highlights',
          stats: raw.stats.items.slice(0, 3).map((st) => ({
            id: createId('ms'),
            value: st.value,
            label: st.label,
            context: st.context,
          })),
        }]
      : []),
    {
      id: createId('sec'),
      type: 'testimonials',
      label: 'Testimonials',
      visible: true,
      kicker: 'Customer perspectives',
      heading: raw.testimonials?.heading || 'What customers say',
      testimonials: (raw.testimonials?.items || []).slice(0, 3).map((t, idx) => ({
        id: createId('tm'),
        quote: t.quote,
        author: t.author,
        role: t.role,
        company: t.company,
        avatarUrl: MALE_AVATAR_LIST[idx % MALE_AVATAR_LIST.length],
      })),
    },
    {
      id: createId('sec'),
      type: 'faq',
      label: 'FAQ',
      visible: true,
      kicker: 'Questions',
      heading: raw.faqs?.heading || 'Frequently asked questions',
      faqs: (raw.faqs?.items || []).slice(0, 6).map((fq) => ({
        id: createId('fq'),
        question: fq.question,
        answer: fq.answer,
      })),
    },
    {
      id: createId('sec'),
      type: 'cta',
      label: 'Call to Action',
      visible: true,
      heading: raw.cta?.heading || `Ready to work with ${brand}?`,
      subheading: raw.cta?.subheading || '',
      primaryCtaText: raw.cta?.primaryCtaText || input.ctaText || 'Get Started',
      primaryCtaHref: '#contact',
    },
    {
      id: createId('sec'),
      type: 'contact',
      label: 'Contact',
      visible: true,
      kicker: 'Contact',
      heading: raw.contact?.heading || `Contact ${brand}`,
      subheading: raw.contact?.subheading || 'Share a brief message and our team will follow up.',
      contactEmail: raw.contact?.email || (input.contactDetails.includes('@') ? input.contactDetails : ''),
      contactPhone: raw.contact?.phone || '',
      contactAddress: raw.contact?.address || (!input.contactDetails.includes('@') ? input.contactDetails : ''),
      primaryCtaText: input.ctaText || 'Send Message',
    },
    {
      id: createId('sec'),
      type: 'footer',
      label: 'Footer',
      visible: true,
      brandName: brand,
      footerNote: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
    },
  ];

  return {
    title,
    slug: slugify(brand),
    category: input.category,
    status: 'draft',
    layoutVariant,
    theme,
    seo: {
      title: raw.seo?.title || title,
      description: raw.seo?.description || raw.hero?.subheading || '',
      keywords: raw.seo?.keywords || '',
      ogTitle: raw.seo?.ogTitle || raw.seo?.title || title,
      ogDescription: raw.seo?.ogDescription || raw.seo?.description || '',
    },
    sections,
  };
}
