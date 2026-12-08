export interface ClinicTreatment {
  id: string;
  index: string;
  title: string;
  category: 'Preventive' | 'Cosmetic' | 'Restorative & Surgical' | 'Orthodontics';
  duration: string;
  summary: string;
  clinicalFocus: string;
}

export interface StudioMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ModelShowcaseItem {
  id: 'anatomy' | 'implant' | 'operatory';
  label: string;
  glbPath: string;
  posterPath: string;
  title: string;
  description: string;
  polyBudget: string;
}

export const CLINIC_INFO = {
  name: 'Enamel Dental Studio',
  logoSrc: '/assets/aistudio/image_edd640a0.png',
  domain: 'https://enameldentalstudio.pk',
  address: '151-A-8 Broadway Commercial, DHA Phase 8, Lahore, Pakistan',
  shortAddress: '151-A-8 Broadway Commercial, DHA Phase 8, Lahore',
  hours: 'Mon–Sat, 12pm – 8pm',
  hoursDetail: 'Afternoon & evening clinical sessions Monday through Saturday',
  phoneDisplay: '0302-2444333',
  phoneHref: 'tel:+923022444333',
  whatsappUrl: 'https://wa.me/923022444333',
  instagramHandle: '@enamel.dentalstudio',
  instagramUrl: 'https://www.instagram.com/enamel.dentalstudio/',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Enamel+Dental+Studio+151-A-8+Broadway+DHA+Phase+8+Lahore',
  preparedBy: 'Corvaprime International',
  preparedByUrl: 'https://corvaprime.com',
} as const;

export const CLINIC_IMAGES = {
  hero: {
    src: '/assets/images/hero-consultation-suite.jpg',
    alt: 'Enamel Dental Studio private consultation suite in DHA Phase 8 Lahore with warm travertine desk and natural daylight',
    width: 1408,
    height: 792,
  },
  operatory: {
    src: '/assets/images/operatory-3d-scanner.jpg',
    alt: 'Enamel Dental Studio modern dental operatory with ergonomic chair and digital 3D intraoral scanner',
    width: 1200,
    height: 900,
  },
  veneers: {
    src: '/assets/images/cosmetic-porcelain-veneers.jpg',
    alt: 'Translucent ceramic porcelain dental veneers and natural enamel shade guide on honed travertine stone',
    width: 1200,
    height: 900,
  },
  implant: {
    src: '/assets/images/titanium-implant-crown.jpg',
    alt: 'Precision machined titanium dental implant fixture paired with monolithic zirconia crown',
    width: 1200,
    height: 900,
  },
  poster3d: {
    src: '/assets/images/tooth-anatomy-3d-poster.jpg',
    alt: '3D anatomical cross-section of natural enamel tooth and titanium dental implant',
    width: 1200,
    height: 900,
  },
} as const;

export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '12pm – 8pm',
    label: 'Mon–Sat Clinical Hours',
    detail: 'Afternoon and evening appointments at Broadway Commercial',
  },
  {
    value: '9 Core',
    label: 'Dental Disciplines',
    detail: 'Preventive check-ups, cosmetic veneers, implants, and endodontics',
  },
  {
    value: '3D Digital',
    label: 'Intraoral Scanning',
    detail: 'Optical impressions and guided implant planning under one roof',
  },
  {
    value: 'DHA Ph 8',
    label: '151-A-8 Broadway',
    detail: 'Dedicated patient parking right on Broadway Commercial, Lahore',
  },
];

export const TREATMENTS: ClinicTreatment[] = [
  {
    id: 'general-checkups',
    index: '01',
    title: 'General Check-ups',
    category: 'Preventive',
    duration: '30 min',
    summary:
      'Comprehensive oral examinations, digital low-dose diagnostics, and early caries screening tailored to preserve natural enamel.',
    clinicalFocus: 'Digital bitewing review & gum health mapping',
  },
  {
    id: 'scaling-cleaning',
    index: '02',
    title: 'Scaling & Cleaning',
    category: 'Preventive',
    duration: '45 min',
    summary:
      'Gentle ultrasonic biofilm removal, subgingival calculus scaling, and warm airflow polishing for stain-free enamel clarity.',
    clinicalFocus: 'Ultrasonic scaling & mineral enamel polish',
  },
  {
    id: 'fillings-restorations',
    index: '03',
    title: 'Fillings & Restorations',
    category: 'Restorative & Surgical',
    duration: '45 min',
    summary:
      'Mercury-free nano-hybrid composite restorations shade-matched layer by layer to replicate natural tooth translucency.',
    clinicalFocus: 'Biomimetic bonding & occlusal precision',
  },
  {
    id: 'cosmetic-dentistry',
    index: '04',
    title: 'Cosmetic Dentistry',
    category: 'Cosmetic',
    duration: '2 visits',
    summary:
      'Ultra-thin hand-layered porcelain veneers, composite edge bonding, and digital smile design calibrated to facial proportions.',
    clinicalFocus: 'Minimal-prep ceramic veneers & smile architecture',
  },
  {
    id: 'teeth-whitening',
    index: '05',
    title: 'Teeth Whitening',
    category: 'Cosmetic',
    duration: '60 min',
    summary:
      'Desensitizing in-clinic whitening protocols engineered to lift deep intrinsic staining without post-treatment sensitivity.',
    clinicalFocus: 'Enamel-safe pH-balanced whitening gel',
  },
  {
    id: 'consultations',
    index: '06',
    title: 'Consultations',
    category: 'Preventive',
    duration: '30 min',
    summary:
      'Unhurried 1-on-1 diagnostic consultations covering treatment sequencing, transparent fee breakdowns, and 3D visual previews.',
    clinicalFocus: 'Written treatment roadmap & diagnostic review',
  },
  {
    id: 'dental-implants',
    index: '07',
    title: 'Dental Implants',
    category: 'Restorative & Surgical',
    duration: 'Guided staged',
    summary:
      'Biocompatible titanium implant fixtures paired with custom-milled monolithic zirconia crowns for lifelike bite strength.',
    clinicalFocus: '3D-guided fixture placement & zirconia prosthetics',
  },
  {
    id: 'orthodontics',
    index: '08',
    title: 'Orthodontics',
    category: 'Orthodontics',
    duration: '6–18 mos',
    summary:
      'Clear aligner therapy and precision ceramic brackets designed around digital intraoral scans for predictable tooth movement.',
    clinicalFocus: '3D scan aligner staging & bite alignment',
  },
  {
    id: 'root-canal-treatment',
    index: '09',
    title: 'Root Canal Treatment',
    category: 'Restorative & Surgical',
    duration: '60–75 min',
    summary:
      'Calm, rotary-assisted endodontic therapy under profound local anesthesia to save compromised teeth comfortably.',
    clinicalFocus: 'Apex-located rotary cleaning & 3D obturation',
  },
];

export const MODELS_3D: ModelShowcaseItem[] = [
  {
    id: 'anatomy',
    label: 'Tooth & Enamel Anatomy',
    glbPath: '/assets/3d/tooth-enamel-anatomy.glb',
    posterPath: '/assets/images/tooth-anatomy-3d-poster.jpg',
    title: 'Enamel, Dentin & Endodontic Cross-Section',
    description:
      'Inspect how translucent outer enamel shields inner dentin and root canal pathways. Drag to orbit or separate layers with the exploded anatomy control.',
    polyBudget: '32.6 KB glTF Binary',
  },
  {
    id: 'implant',
    label: 'Dental Implant & Zirconia',
    glbPath: '/assets/3d/dental-implant-assembly.glb',
    posterPath: '/assets/images/titanium-implant-crown.jpg',
    title: 'Titanium Fixture, Abutment & Zirconia Crown',
    description:
      'Examine the three-stage restorative implant architecture used at Enamel Dental Studio—from threaded titanium root to custom ceramic crown.',
    polyBudget: '38.4 KB glTF Binary',
  },
  {
    id: 'operatory',
    label: 'Operatory Suite Preview',
    glbPath: '/assets/3d/operatory-chair-preview.glb',
    posterPath: '/assets/images/operatory-3d-scanner.jpg',
    title: 'Ergonomic Suite & Overhead Clinical Rig',
    description:
      'Explore the spatial ergonomics of our DHA Phase 8 operatory chair and illumination arm designed for relaxed afternoon and evening visits.',
    polyBudget: '20.6 KB glTF Binary',
  },
];
