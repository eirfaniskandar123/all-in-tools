import {
  ArrowLeftRight,
  Braces,
  Crop,
  Droplet,
  EyeOff,
  FileCode,
  FileImage,
  FileText,
  Frame,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  type LucideIcon,
  Maximize2,
  Minimize2,
  Palette,
  PenTool,
  RotateCw,
  Scissors,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  SwatchBook,
  ZoomIn,
} from "lucide-react";

export type Category = "optimize" | "convert" | "edit" | "create" | "code";

export interface Faq {
  q: string;
  a: string;
}

export interface ToolDef {
  slug: string;
  name: string;
  /** One line for cards and the mega menu. */
  short: string;
  category: Category;
  icon: LucideIcon;
  /** "live" tools are built; "soon" tools are listed but not clickable yet. */
  status: "live" | "soon";
  badge?: "popular" | "new";
  /** "image": uses the shared ToolShell at /[slug]. "custom": has its own route folder. */
  kind: "image" | "custom";
  /** Accepted input types for image tools. */
  accept?: string[];
  /** Page <title> and meta description. */
  title?: string;
  description?: string;
  /** Text under the tool: how-to steps and FAQ (also helps search and AdSense review). */
  howTo?: string[];
  faq?: Faq[];
  /** Tools suggested under "Continue with". */
  next?: string[];
}

export const CATEGORIES: { id: Category; label: string; blurb: string; featured: string; featuredText: string }[] = [
  {
    id: "optimize",
    label: "Optimize",
    blurb: "Make images smaller or the right size.",
    featured: "compress-image",
    featuredText: "Our most used tool. Files up to 80% smaller with no visible quality loss.",
  },
  {
    id: "convert",
    label: "Convert",
    blurb: "Change formats for the web, apps and print.",
    featured: "convert-to-webp",
    featuredText: "Web-ready images that are often 30% lighter than JPG.",
  },
  {
    id: "edit",
    label: "Edit",
    blurb: "Quick fixes without a photo editor.",
    featured: "remove-metadata",
    featuredText: "Strip GPS location and camera data before you share a photo.",
  },
  {
    id: "create",
    label: "Create",
    blurb: "Make new assets from your images.",
    featured: "icon-refactor",
    featuredText: "App icons, favicons and tab icons from one image.",
  },
  {
    id: "code",
    label: "Code",
    blurb: "Tools for developers and designers.",
    featured: "theme-studio",
    featuredText: "Build a colour theme once and export it for Tailwind, Bootstrap, shadcn, Flutter, SwiftUI and more.",
  },
];

const RASTER = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/avif"];
const ALL_IMAGES = [...RASTER, "image/svg+xml"];

const PRIVACY_FAQ: Faq = {
  q: "Are my images uploaded?",
  a: "No. PurpleTab processes every file in your browser. Nothing is sent to a server, and files are cleared when you close the tab.",
};

const ALL_TOOLS: ToolDef[] = [
  // ---------- Optimize ----------
  {
    slug: "compress-image",
    name: "Compress image",
    short: "Shrink JPG, PNG and WebP files without visible quality loss.",
    category: "optimize",
    icon: Minimize2,
    status: "live",
    badge: "popular",
    kind: "image",
    accept: ["image/jpeg", "image/png", "image/webp"],
    title: "Compress JPG, PNG and WebP images online, free",
    description:
      "Make images smaller without visible quality loss. Compress up to 50 JPG, PNG and WebP files at once, right in your browser.",
    howTo: [
      "Drop your JPG, PNG or WebP images.",
      "Pick a compression level, or set a target size per file.",
      "Download the smaller files one by one or as a ZIP.",
    ],
    faq: [
      {
        q: "How much smaller will my images get?",
        a: "Photos usually shrink by 50–80% at the Recommended level. Images that are already well optimized may not shrink; PurpleTab then keeps the original so a file never gets bigger.",
      },
      {
        q: "How is PNG compressed?",
        a: "PNGs are reduced to a smaller colour palette, which keeps transparency and sharp edges. Choose Light for the closest match to the original.",
      },
      PRIVACY_FAQ,
    ],
    next: ["resize-image", "convert-to-webp", "remove-metadata"],
  },
  {
    slug: "resize-image",
    name: "Resize image",
    short: "Set exact pixels, a percentage or a preset size.",
    category: "optimize",
    icon: Maximize2,
    status: "live",
    badge: "popular",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Resize images online by pixels or percentage, free",
    description: "Resize many images at once to exact pixels, a percentage or a maximum size. Free, private, in your browser.",
    howTo: ["Drop your images.", "Choose a size in pixels or a percentage.", "Download the resized images."],
    faq: [
      {
        q: "Will my images be stretched?",
        a: "Not while Keep aspect ratio is on: the image is scaled to fit inside the size you set. Turn it off to force exact dimensions.",
      },
      { q: "Can it make images bigger?", a: "Yes, but enlarging adds no detail, so big increases can look soft." },
      PRIVACY_FAQ,
    ],
    next: ["compress-image", "crop-image", "convert-to-webp"],
  },
  {
    slug: "crop-image",
    name: "Crop image",
    short: "Crop to a ratio like 1:1, 4:5 or 16:9.",
    category: "optimize",
    icon: Crop,
    status: "live",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Crop images to 1:1, 4:5, 16:9 and more, free",
    description: "Crop many images at once to a fixed aspect ratio, keeping the part you choose. Free and private.",
    howTo: ["Drop your images.", "Pick a ratio and which part to keep.", "Download the cropped images."],
    faq: [
      { q: "Which part of the image is kept?", a: "Choose a position on the 3 × 3 grid: centre, a side or a corner." },
      PRIVACY_FAQ,
    ],
    next: ["resize-image", "compress-image"],
  },
  {
    slug: "adjust-quality",
    name: "Adjust quality",
    short: "Brightness, contrast, sharpness and output quality in one place.",
    category: "optimize",
    icon: SlidersHorizontal,
    status: "soon",
    kind: "image",
  },
  {
    slug: "upscale-image",
    name: "Upscale image",
    short: "Enlarge small images up to 4x with AI.",
    category: "optimize",
    icon: ZoomIn,
    status: "soon",
    kind: "image",
  },

  // ---------- Convert ----------
  {
    slug: "convert-to-jpg",
    name: "Convert to JPG",
    short: "Turn PNG, WebP, AVIF, GIF or SVG into JPG.",
    category: "convert",
    icon: FileImage,
    status: "live",
    badge: "popular",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Convert PNG, WebP and SVG to JPG online, free",
    description: "Convert images to JPG in your browser. Transparent areas get the background colour you choose.",
    howTo: ["Drop your images.", "Pick the JPG quality and a background colour for transparent areas.", "Download your JPGs."],
    faq: [
      { q: "What happens to transparent areas?", a: "JPG has no transparency, so they are filled with the background colour you choose (white by default)." },
      PRIVACY_FAQ,
    ],
    next: ["compress-image", "resize-image"],
  },
  {
    slug: "convert-to-png",
    name: "Convert to PNG",
    short: "Lossless PNG with transparency kept.",
    category: "convert",
    icon: ImageIcon,
    status: "live",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Convert JPG, WebP and SVG to PNG online, free",
    description: "Convert images to lossless PNG in your browser. Transparency is kept.",
    howTo: ["Drop your images.", "Download your PNGs. There is nothing to set."],
    faq: [{ q: "Why is my PNG bigger than the JPG?", a: "PNG is lossless. Use Compress image afterwards to shrink it." }, PRIVACY_FAQ],
    next: ["compress-image", "resize-image"],
  },
  {
    slug: "convert-to-webp",
    name: "Convert to WebP",
    short: "Web-ready images, often 30% lighter than JPG.",
    category: "convert",
    icon: ArrowLeftRight,
    status: "live",
    badge: "new",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Convert images to WebP online, free",
    description: "Convert JPG, PNG and more to WebP for faster websites. Free, private and in your browser.",
    howTo: ["Drop your images.", "Pick a quality.", "Download your WebP files."],
    faq: [
      { q: "Do all browsers support WebP?", a: "All current browsers can show WebP images." },
      {
        q: "Why did I get PNG files?",
        a: "Safari can't create WebP files yet, so PurpleTab saves PNG instead and tells you. Chrome, Edge and Firefox create WebP.",
      },
      PRIVACY_FAQ,
    ],
    next: ["resize-image", "compress-image"],
  },
  {
    slug: "heic-to-jpg",
    name: "HEIC to JPG",
    short: "Open iPhone photos on any device.",
    category: "convert",
    icon: Smartphone,
    status: "soon",
    kind: "image",
  },
  {
    slug: "svg-to-png",
    name: "SVG to PNG",
    short: "Render vectors at any size with sharp edges.",
    category: "convert",
    icon: PenTool,
    status: "live",
    kind: "image",
    accept: ["image/svg+xml"],
    title: "Convert SVG to PNG at any size, free",
    description: "Render SVG files to sharp PNGs at 1x, 2x, 4x or an exact width. Free and private.",
    howTo: ["Drop your SVG files.", "Pick a scale or an exact width.", "Download sharp PNGs."],
    faq: [{ q: "Will the PNG be blurry?", a: "No. The SVG is drawn directly at the size you pick, so edges stay sharp." }, PRIVACY_FAQ],
    next: ["compress-image", "image-to-base64"],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    short: "Combine images into one PDF with page size and margins.",
    category: "convert",
    icon: FileText,
    status: "soon",
    kind: "image",
  },

  // ---------- Edit ----------
  {
    slug: "rotate-image",
    name: "Rotate & flip",
    short: "Fix sideways photos, one by one or all at once.",
    category: "edit",
    icon: RotateCw,
    status: "live",
    kind: "image",
    accept: ALL_IMAGES,
    title: "Rotate and flip images online, free",
    description: "Rotate images by 90°, 180° or 270° and flip them, in bulk and in your browser.",
    howTo: ["Drop your images.", "Pick a rotation and flip.", "Download the fixed images."],
    faq: [
      {
        q: "My photo shows sideways in some apps but not others. Why?",
        a: "Phones store rotation as hidden metadata that some apps ignore. PurpleTab bakes the rotation into the pixels, so it looks right everywhere.",
      },
      PRIVACY_FAQ,
    ],
    next: ["crop-image", "compress-image"],
  },
  {
    slug: "add-watermark",
    name: "Add watermark",
    short: "Text or logo, with position and opacity.",
    category: "edit",
    icon: Droplet,
    status: "soon",
    kind: "image",
  },
  {
    slug: "add-border",
    name: "Add border",
    short: "Padding, rounded corners and a background colour.",
    category: "edit",
    icon: Frame,
    status: "soon",
    kind: "image",
  },
  {
    slug: "blur-image",
    name: "Blur & pixelate",
    short: "Hide faces, number plates or private details.",
    category: "edit",
    icon: EyeOff,
    status: "soon",
    kind: "image",
  },
  {
    slug: "remove-metadata",
    name: "Remove metadata",
    short: "Strip camera, date and GPS location data.",
    category: "edit",
    icon: ShieldCheck,
    status: "live",
    badge: "new",
    kind: "image",
    accept: ["image/jpeg", "image/png", "image/webp"],
    title: "Remove EXIF and GPS data from photos, free",
    description: "See and remove hidden photo data such as GPS location, camera and date before you share. Free and private.",
    howTo: [
      "Drop your photos. PurpleTab shows what hidden data each one has.",
      "Click Remove metadata.",
      "Download clean copies that are safe to share.",
    ],
    faq: [
      {
        q: "What is removed?",
        a: "All EXIF, XMP and IPTC data: GPS location, camera and lens, date and time, software and comments. The image pixels are kept.",
      },
      {
        q: "Will my photo turn sideways?",
        a: "No. The rotation stored in the metadata is applied to the pixels before the metadata is removed.",
      },
      PRIVACY_FAQ,
    ],
    next: ["compress-image", "resize-image"],
  },
  {
    slug: "remove-background",
    name: "Remove background",
    short: "Cut out the subject in one click.",
    category: "edit",
    icon: Scissors,
    status: "soon",
    kind: "image",
  },

  // ---------- Create ----------
  {
    slug: "icon-refactor",
    name: "Icon Refactor",
    short: "App icons, favicons and tab icons from one image.",
    category: "create",
    icon: Shapes,
    status: "live",
    kind: "custom",
    title: "Icon Refactor: app icons, favicons and tab icons from one image",
    description:
      "Turn one image into icons for iOS and Android apps, favicons, tab bars, toolbars, notifications and avatars, with code snippets and a ZIP.",
  },
  {
    slug: "social-media-sizes",
    name: "Social media sizes",
    short: "Instagram, YouTube, X and LinkedIn sizes in one export.",
    category: "create",
    icon: LayoutGrid,
    status: "soon",
    kind: "image",
  },
  {
    slug: "collage",
    name: "Collage",
    short: "Arrange photos in a grid with spacing and borders.",
    category: "create",
    icon: LayoutDashboard,
    status: "soon",
    kind: "image",
  },
  {
    slug: "color-palette",
    name: "Color palette",
    short: "Pull the main colours from an image with HEX and RGB codes.",
    category: "create",
    icon: Palette,
    status: "soon",
    kind: "image",
  },

  // ---------- Code ----------
  {
    slug: "theme-studio",
    name: "Theme Studio",
    short: "One colour theme, exported for Tailwind, Bootstrap, shadcn, Flutter, SwiftUI and more.",
    category: "code",
    icon: SwatchBook,
    status: "live",
    badge: "new",
    kind: "custom",
    title: "Theme Studio: colour themes for Tailwind, Bootstrap, shadcn, Flutter and SwiftUI",
    description:
      "Build a colour theme once, preview it in light and dark, check contrast, and export it for Tailwind, Bootstrap, shadcn/ui, CSS, SCSS, Flutter, SwiftUI, Jetpack Compose and Android.",
  },
  {
    slug: "svg-optimizer",
    name: "SVG optimizer",
    short: "Minify SVG files and clean up editor junk.",
    category: "code",
    icon: FileCode,
    status: "soon",
    kind: "image",
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    short: "Get a data URI, CSS background or HTML snippet.",
    category: "code",
    icon: Braces,
    status: "live",
    kind: "custom",
    title: "Image to Base64: data URI, CSS and HTML snippets",
    description: "Convert an image to a Base64 data URI and copy it as CSS, HTML or JSON. Free and in your browser.",
  },
];

/** Tools shown on the site. */
export const TOOLS = ALL_TOOLS.filter((t) => t.status === "live");
export const LIVE_TOOLS = TOOLS;
/** Planned tools (roadmap). Not listed anywhere on the site until they are built. */
export const PLANNED_TOOLS = ALL_TOOLS.filter((t) => t.status === "soon");

export function getTool(slug: string): ToolDef | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function toolsIn(category: Category): ToolDef[] {
  return TOOLS.filter((t) => t.category === category);
}

export function toolHref(t: ToolDef): string {
  return `/${t.slug}`;
}

export const BADGE_LABEL: Record<NonNullable<ToolDef["badge"]> | "soon", string> = {
  popular: "Popular",
  new: "New",
  soon: "Soon",
};
