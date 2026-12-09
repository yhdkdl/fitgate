/**
 * Utilities and presets for gym tenant landing page customization.
 * Supports hero banner copy & cover photography, section/program card photography,
 * operating hours, and mapping between API JSON payloads and frontend state.
 */

export type LandingImageSlot =
  | "hero"
  | "program_strength"
  | "program_cardio"
  | "program_coaching"
  | "program_ai_plans"
  | "about";

export type ProgramImageKey = "strength" | "cardio" | "coaching" | "ai_plans";

export interface GymLandingCustomization {
  heroMotto?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  heroImagePreset?: string;
  customHeroImage?: string;
  aboutImage?: string;
  programImages?: Partial<Record<ProgramImageKey, string>>;
  operatingHours?: string;
  announcement?: string;
}

export interface BackendLandingCustomization {
  hero_motto?: string;
  hero_subtitle?: string;
  operating_hours?: string;
  hero_image_preset?: string;
  hero_image?: string;
  about_image?: string;
  program_images?: Partial<Record<ProgramImageKey, string>>;
}

export interface ImagePreset {
  id: string;
  name: string;
  url: string;
}

export const HERO_IMAGE_PRESETS: ImagePreset[] = [
  {
    id: "modern-iron",
    name: "Modern Strength & Machines",
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "power-lifting",
    name: "Powerlifting & Barbells",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "functional-hiit",
    name: "Functional HIIT & Agility",
    url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "coaching-focus",
    name: "Personal Coaching & Dumbbells",
    url: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "discipline-athletic",
    name: "Athletic Conditioning",
    url: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
  },
];

export const DEFAULT_PROGRAM_IMAGES: Record<ProgramImageKey, string> = {
  strength:
    "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80",
  cardio:
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80",
  coaching:
    "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80",
  ai_plans:
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80",
};

export const DEFAULT_ABOUT_IMAGE =
  "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=80";

export interface LandingPhotoSlotMeta {
  slot: LandingImageSlot;
  title: string;
  sectionLabel: string;
  programKey?: ProgramImageKey;
}

export const SECTION_PHOTO_SLOTS: LandingPhotoSlotMeta[] = [
  {
    slot: "program_strength",
    programKey: "strength",
    title: "Strength & Hypertrophy",
    sectionLabel: "Programs card 1",
  },
  {
    slot: "program_cardio",
    programKey: "cardio",
    title: "Cardio & Fat Loss",
    sectionLabel: "Programs card 2",
  },
  {
    slot: "program_coaching",
    programKey: "coaching",
    title: "Trainer Coaching & Metrics",
    sectionLabel: "Programs card 3",
  },
  {
    slot: "program_ai_plans",
    programKey: "ai_plans",
    title: "AI Workout Plans",
    sectionLabel: "Programs card 4",
  },
  {
    slot: "about",
    title: "About & Facility Manifesto",
    sectionLabel: "About banner photo",
  },
];

export interface ColorPreset {
  name: string;
  hex: string;
}

export const BRAND_COLOR_PRESETS: ColorPreset[] = [
  { name: "Electric Lime", hex: "#A3E635" },
  { name: "FitGate Blue", hex: "#2563EB" },
  { name: "Crimson Flame", hex: "#E11D48" },
  { name: "Blaze Orange", hex: "#F97316" },
  { name: "Emerald Energy", hex: "#10B981" },
  { name: "Cyber Violet", hex: "#8B5CF6" },
  { name: "Golden Power", hex: "#F59E0B" },
];

const STORAGE_PREFIX = "fitgate_gym_landing_customization_";

export function getGymLandingCustomization(
  subdomainOrId?: string | null
): GymLandingCustomization {
  if (typeof window === "undefined" || !window.localStorage) {
    return {};
  }
  const key = `${STORAGE_PREFIX}${subdomainOrId || "default"}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveGymLandingCustomization(
  subdomainOrId: string | null | undefined,
  customization: GymLandingCustomization
): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  const key = `${STORAGE_PREFIX}${subdomainOrId || "default"}`;
  try {
    window.localStorage.setItem(key, JSON.stringify(customization));
  } catch {
    // Ignore storage quota errors
  }
}

export function fromBackendLandingCustomization(
  raw?: BackendLandingCustomization | null
): GymLandingCustomization {
  if (!raw || typeof raw !== "object") return {};
  return {
    heroMotto: raw.hero_motto || undefined,
    heroSubtitle: raw.hero_subtitle || undefined,
    operatingHours: raw.operating_hours || undefined,
    heroImagePreset: raw.hero_image_preset || undefined,
    customHeroImage: raw.hero_image || undefined,
    aboutImage: raw.about_image || undefined,
    programImages: raw.program_images ? { ...raw.program_images } : undefined,
  };
}

export function toBackendLandingCustomization(
  custom: GymLandingCustomization
): BackendLandingCustomization {
  return {
    hero_motto: custom.heroMotto?.trim() || "",
    hero_subtitle: custom.heroSubtitle?.trim() || "",
    operating_hours: custom.operatingHours?.trim() || "",
    hero_image_preset: custom.heroImagePreset?.trim() || "modern-iron",
    hero_image: custom.customHeroImage?.trim() || "",
    about_image: custom.aboutImage?.trim() || "",
    program_images: {
      strength: custom.programImages?.strength?.trim() || "",
      cardio: custom.programImages?.cardio?.trim() || "",
      coaching: custom.programImages?.coaching?.trim() || "",
      ai_plans: custom.programImages?.ai_plans?.trim() || "",
    },
  };
}

export function mergeLandingCustomization(
  local: GymLandingCustomization,
  server?: BackendLandingCustomization | null
): GymLandingCustomization {
  const serverMapped = fromBackendLandingCustomization(server);
  const hasServerData = Boolean(server && Object.keys(server).length > 0);
  if (!hasServerData) {
    return local;
  }
  return {
    ...local,
    ...serverMapped,
    programImages: {
      ...(local.programImages || {}),
      ...(serverMapped.programImages || {}),
    },
  };
}

export function resolveHeroImage(
  customization: GymLandingCustomization,
  fallbackPresetId = "modern-iron"
): string {
  if (customization.customHeroImage && customization.customHeroImage.trim()) {
    return customization.customHeroImage.trim();
  }
  if (customization.heroImagePreset) {
    const matched = HERO_IMAGE_PRESETS.find(
      (p) => p.id === customization.heroImagePreset
    );
    if (matched) return matched.url;
  }
  const defaultPreset = HERO_IMAGE_PRESETS.find(
    (p) => p.id === fallbackPresetId
  );
  return defaultPreset?.url || HERO_IMAGE_PRESETS[0].url;
}

export function resolveProgramImage(
  customization: GymLandingCustomization,
  key: ProgramImageKey
): string {
  const custom = customization.programImages?.[key];
  if (custom && custom.trim()) {
    return custom.trim();
  }
  return DEFAULT_PROGRAM_IMAGES[key];
}

export function resolveAboutImage(
  customization: GymLandingCustomization
): string {
  if (customization.aboutImage && customization.aboutImage.trim()) {
    return customization.aboutImage.trim();
  }
  return DEFAULT_ABOUT_IMAGE;
}
