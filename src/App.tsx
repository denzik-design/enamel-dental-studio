import { lazy, Suspense, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import ClinicImage from './components/ClinicImage';
import {
  CLINIC_IMAGES,
  CLINIC_INFO,
  STUDIO_METRICS,
  TREATMENTS,
  type ClinicTreatment,
} from './data/clinicData';

// Code-split the Three.js 3D viewer chunk so initial HTML/CSS/JS paint stays sub-second
const DentalStudio3DViewer = lazy(() => import('./components/DentalStudio3DViewer'));

type TreatmentCategoryFilter = 'All' | ClinicTreatment['category'];

const CATEGORY_FILTERS: TreatmentCategoryFilter[] = [
  'All',
  'Preventive',
  'Cosmetic',
  'Restorative & Surgical',
  'Orthodontics',
];

const TIME_SLOTS = [
  '12:00 PM – 2:00 PM',
  '2:00 PM – 4:30 PM',
  '4:30 PM – 6:30 PM',
  '6:30 PM – 8:00 PM',
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<TreatmentCategoryFilter>('All');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState<string>(TREATMENTS[0].title);
  const [preferredDay, setPreferredDay] = useState('Monday – Saturday');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[2]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<{
    name: string;
    phone: string;
    treatment: string;
    day: string;
    slot: string;
    whatsappHref: string;
  } | null>(null);

  const visibleTreatments = useMemo(() => {
    if (selectedCategory === 'All') return TREATMENTS;
    return TREATMENTS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const handleSelectTreatmentForBooking = (treatmentTitle: string) => {
    setSelectedTreatment(treatmentTitle);
    setSubmittedBooking(null);
    const target = document.getElementById('appointment');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookingSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = patientName.trim();
    const cleanedPhone = patientPhone.replace(/[^\d+\-\s]/g, '').trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name so our reception team can reserve your slot.');
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10+ digit contact or WhatsApp number (e.g. 0302-2444333).');
      return;
    }

    setFormError(null);
    const messageLines = [
      `Hello Enamel Dental Studio,`,
      `I would like to book an appointment at 151-A-8 Broadway Commercial, DHA Phase 8, Lahore.`,
      `Name: ${trimmedName}`,
      `Phone: ${cleanedPhone}`,
      `Treatment: ${selectedTreatment}`,
      `Preferred Window: ${preferredDay}, ${preferredSlot}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappHref = `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(messageLines)}`;
    setSubmittedBooking({
      name: trimmedName,
      phone: cleanedPhone,
      treatment: selectedTreatment,
      day: preferredDay,
      slot: preferredSlot,
      whatsappHref,
    });
  };

  return (
    <div className="min-h-screen bg-[#111728] text-[#F6EFE2] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#E4C37A] focus:text-[#111728] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract on Midnight Navy */}
      <header className="border-b border-[#2B3552] bg-[#111728]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Emblem + Single-line Wordmark linking cleanly to / */}
          <a
            href="/"
            className="inline-flex items-center gap-3 text-[#F6EFE2] whitespace-nowrap shrink-0"
          >
            <img
              src={CLINIC_INFO.logoSrc}
              alt=""
              width={40}
              height={40}
              aria-hidden="true"
              className="w-9 h-9 rounded-md object-cover object-[50%_28%] border border-[#2B3552]"
            />
            <span className="font-display text-xl lg:text-2xl font-semibold tracking-tight text-[#F6EFE2]">
              Enamel Dental Studio
            </span>
          </a>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C8C0B4]"
          >
            <a
              href="#treatments"
              className="hover:text-[#E4C37A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Treatments
            </a>
            <a
              href="#interactive-3d"
              className="hover:text-[#E4C37A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              3D Studio
            </a>
            <a
              href="#clinic-visit"
              className="hover:text-[#E4C37A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              DHA Phase 8
            </a>
            <a
              href="#appointment"
              className="hover:text-[#E4C37A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <a
              href="#appointment"
              className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#E4C37A] text-[#111728] hover:bg-[#EDD08E] transition-colors whitespace-nowrap shrink-0"
            >
              Book Visit
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Hero Split Section on Midnight Navy Matching Logo */}
        <section aria-labelledby="hero-heading" className="py-12 lg:py-20 bg-[#111728]">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="flex items-center gap-4 mb-5">
                  <img
                    src={CLINIC_INFO.logoSrc}
                    alt="Enamel Dental Studio DHA Phase 8 Lahore logo"
                    width={96}
                    height={96}
                    fetchPriority="high"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-contain bg-[#111728] border border-[#2B3552] shrink-0"
                  />
                  <p className="text-sm font-medium text-[#E4C37A] leading-snug">
                    151-A-8 Broadway Commercial
                    <span className="block text-[#DCA785]">DHA Phase 8, Lahore, Pakistan</span>
                  </p>
                </div>

                <h1
                  id="hero-heading"
                  className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold text-[#F6EFE2] leading-[1.08] tracking-tight text-balance mb-5"
                >
                  Restorative &amp; cosmetic dentistry crafted around natural enamel
                </h1>
                <p className="text-base text-[#C8C0B4] leading-relaxed max-w-[54ch] mb-8">
                  Calm, precision dental care in DHA Phase 8—combining porcelain smile design,
                  guided dental implants, orthodontics, and preventive hygiene in afternoon and
                  evening clinical hours ({CLINIC_INFO.hours}).
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={CLINIC_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp 0302-2444333 to book at Enamel Dental Studio"
                    className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold rounded-lg bg-[#E4C37A] text-[#111728] hover:bg-[#EDD08E] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp {CLINIC_INFO.phoneDisplay}</span>
                  </a>

                  <a
                    href="#treatments"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#F6EFE2] hover:text-[#E4C37A] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore 9 Treatments</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-[#2B3552] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#C8C0B4]">
                  <span>{CLINIC_INFO.hours}</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={CLINIC_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#E4C37A] hover:text-[#F6EFE2] underline underline-offset-4 transition-colors"
                  >
                    Directions on Google Maps
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={CLINIC_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#E4C37A] transition-colors"
                  >
                    {CLINIC_INFO.instagramHandle}
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[320px] lg:min-h-[460px] rounded-xl overflow-hidden border border-[#2B3552] bg-[#182036]">
                  <ClinicImage
                    src={CLINIC_IMAGES.hero.src}
                    alt={CLINIC_IMAGES.hero.alt}
                    width={CLINIC_IMAGES.hero.width}
                    height={CLINIC_IMAGES.hero.height}
                    priority
                    fallbackLabel="Enamel Dental Studio · DHA Phase 8 Consultation Suite"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Studio Metrics Strip */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#2B3552] rounded-xl bg-[#182036] divide-y sm:divide-y-0 sm:divide-x divide-[#2B3552]">
              {STUDIO_METRICS.map((metric) => (
                <div key={metric.label} className="p-6">
                  <p className="font-display text-2xl font-semibold text-[#F6EFE2] tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-sm font-semibold text-[#E4C37A] mt-1">{metric.label}</p>
                  <p className="text-xs text-[#C8C0B4] mt-1.5 leading-relaxed">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Treatments Section on Warm Champagne Ivory Canvas */}
        <section
          id="treatments"
          aria-labelledby="treatments-heading"
          className="py-16 lg:py-24 border-t border-[#DDD3C2] bg-[#FAF6EE] text-[#111728]"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-[#7E581E] mb-2">
                  Comprehensive Clinical Care
                </p>
                <h2
                  id="treatments-heading"
                  className="text-3xl lg:text-4xl font-semibold text-[#111728] leading-tight text-balance"
                >
                  Nine specialized treatments under one DHA Phase 8 roof
                </h2>
              </div>

              {/* Functional Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter dental treatments by discipline"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#F3ECE0] border border-[#DDD3C2] rounded-lg self-start"
              >
                {CATEGORY_FILTERS.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#111728] text-[#FAF6EE]'
                          : 'text-[#434959] hover:text-[#111728]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric Visual Spotlight Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch">
              <div className="lg:col-span-7 rounded-xl border border-[#DDD3C2] bg-[#F3ECE0] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
                <div className="sm:col-span-6 min-h-[240px]">
                  <ClinicImage
                    src={CLINIC_IMAGES.veneers.src}
                    alt={CLINIC_IMAGES.veneers.alt}
                    width={CLINIC_IMAGES.veneers.width}
                    height={CLINIC_IMAGES.veneers.height}
                    fallbackLabel="Cosmetic Porcelain Veneers & Shade Guide"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-6 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#434959] mb-2">
                      <span className="font-semibold text-[#7E581E]">Cosmetic Dentistry</span>
                      <span aria-hidden="true">·</span>
                      <span>Smile Architecture</span>
                    </div>
                    <h3 className="text-2xl font-semibold text-[#111728] leading-snug mb-3">
                      Translucent ceramics matched to natural enamel
                    </h3>
                    <p className="text-sm text-[#434959] leading-relaxed">
                      Minimal-prep porcelain veneers and pH-balanced whitening designed to enhance
                      facial harmony without opaque or artificial brightness.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTreatmentForBooking('Cosmetic Dentistry')}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111728] hover:text-[#7E581E] underline underline-offset-4 transition-colors self-start cursor-pointer"
                  >
                    <span>Book Cosmetic Consultation</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-[#DDD3C2] bg-[#F3ECE0] overflow-hidden flex flex-col justify-between">
                <div className="h-48 sm:h-52">
                  <ClinicImage
                    src={CLINIC_IMAGES.implant.src}
                    alt={CLINIC_IMAGES.implant.alt}
                    width={CLINIC_IMAGES.implant.width}
                    height={CLINIC_IMAGES.implant.height}
                    fallbackLabel="Titanium Dental Implants & Zirconia Crowns"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#434959] mb-2">
                      <span className="font-semibold text-[#7E581E]">Implantology</span>
                      <span aria-hidden="true">·</span>
                      <span>Zirconia Prosthetics</span>
                    </div>
                    <h3 className="text-xl font-semibold text-[#111728] mb-2">
                      Precision Titanium Implants
                    </h3>
                    <p className="text-sm text-[#434959] leading-relaxed">
                      3D-guided implant placement paired with custom monolithic zirconia crowns for
                      lasting function.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTreatmentForBooking('Dental Implants')}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111728] hover:text-[#7E581E] underline underline-offset-4 transition-colors self-start cursor-pointer"
                  >
                    <span>Request Implant Assessment</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Editorial Numbered Treatment Directory */}
            <div className="border-[#DDD3C2] divide-y divide-[#DDD3C2] bg-[#FFFFFF] rounded-xl border">
              {visibleTreatments.map((treatment) => (
                <article
                  key={treatment.id}
                  className="p-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center hover:bg-[#FAF6EE] transition-colors"
                >
                  <div className="lg:col-span-4 flex items-baseline gap-4">
                    <span className="text-sm font-semibold text-[#7E581E] tabular-nums shrink-0">
                      {treatment.index}.
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold text-[#111728]">{treatment.title}</h3>
                      <p className="text-xs text-[#434959] mt-1">
                        {treatment.category} <span aria-hidden="true">·</span>{' '}
                        <span className="tabular-nums">{treatment.duration}</span>
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <p className="text-sm text-[#434959] leading-relaxed">{treatment.summary}</p>
                    <p className="text-xs font-semibold text-[#7E581E] mt-1.5">
                      Clinical focus: {treatment.clinicalFocus}
                    </p>
                  </div>

                  <div className="lg:col-span-2 flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => handleSelectTreatmentForBooking(treatment.title)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#111728] text-[#111728] hover:bg-[#111728] hover:text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book Consultation
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Lazy-Loaded Interactive 3D Dental Showcase (Midnight Navy & Gold) */}
        <Suspense
          fallback={
            <section
              id="interactive-3d"
              className="py-16 lg:py-24 border-t border-[#2B3552] bg-[#111728]"
            >
              <div className="max-w-[1200px] mx-auto px-6">
                <div className="rounded-xl border border-[#2B3552] bg-[#182036] p-8 text-center">
                  <p className="text-sm font-medium text-[#F6EFE2]">
                    Preparing 3D Dental Showcase...
                  </p>
                </div>
              </div>
            </section>
          }
        >
          <DentalStudio3DViewer />
        </Suspense>

        {/* Clinic Space, Location & Hours (151-A-8 Broadway Commercial, DHA Phase 8) */}
        <section
          id="clinic-visit"
          aria-labelledby="clinic-visit-heading"
          className="py-16 lg:py-24 border-t border-[#DDD3C2] bg-[#F3ECE0] text-[#111728]"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#DDD3C2] bg-[#FAF6EE] min-h-[320px]">
                <ClinicImage
                  src={CLINIC_IMAGES.operatory.src}
                  alt={CLINIC_IMAGES.operatory.alt}
                  width={CLINIC_IMAGES.operatory.width}
                  height={CLINIC_IMAGES.operatory.height}
                  fallbackLabel="Enamel Dental Studio Operatory Suite · DHA Phase 8"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-8 bg-[#FAF6EE] border border-[#DDD3C2] rounded-xl p-8">
                <div>
                  <p className="text-sm font-semibold text-[#7E581E] mb-2">
                    Visit the Studio in Lahore
                  </p>
                  <h2
                    id="clinic-visit-heading"
                    className="text-3xl font-semibold text-[#111728] leading-tight text-balance mb-4"
                  >
                    151-A-8 Broadway Commercial, DHA Phase 8
                  </h2>
                  <p className="text-sm text-[#434959] leading-relaxed mb-6">
                    Located directly on Broadway Commercial in DHA Phase 8, our ground-accessible
                    suites offer private patient parking, digital 3D intraoral scanning, and calm
                    afternoon-to-evening scheduling.
                  </p>

                  <dl className="space-y-4 border-t border-[#DDD3C2] pt-5 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#7E581E] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-semibold text-[#111728]">Clinic Address</dt>
                        <dd className="text-[#434959]">{CLINIC_INFO.address}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-[#7E581E] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-semibold text-[#111728]">Clinic Hours</dt>
                        <dd className="text-[#434959]">
                          {CLINIC_INFO.hours} · {CLINIC_INFO.hoursDetail}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-[#7E581E] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-semibold text-[#111728]">Phone &amp; WhatsApp Desk</dt>
                        <dd className="text-[#434959]">
                          <a
                            href={CLINIC_INFO.phoneHref}
                            className="font-semibold text-[#111728] hover:text-[#7E581E] underline underline-offset-4 tabular-nums"
                          >
                            {CLINIC_INFO.phoneDisplay}
                          </a>
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#DDD3C2]">
                  <a
                    href={CLINIC_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#111728] text-[#FAF6EE] hover:bg-[#1D2640] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>Open Google Maps</span>
                  </a>

                  <a
                    href={CLINIC_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp 0302-2444333 for Enamel Dental Studio reception"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#111728] text-[#111728] hover:bg-[#111728] hover:text-[#FAF6EE] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp {CLINIC_INFO.phoneDisplay}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Appointment Request & Direct WhatsApp Conversion Section (Midnight Navy + Gold) */}
        <section
          id="appointment"
          aria-labelledby="appointment-heading"
          className="py-16 lg:py-24 border-t border-[#2B3552] bg-[#111728] text-[#F6EFE2]"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5">
                <div className="mb-6">
                  <img
                    src={CLINIC_INFO.logoSrc}
                    alt="Enamel Dental Studio crest"
                    width={144}
                    height={144}
                    loading="lazy"
                    className="w-32 h-32 rounded-xl object-contain border border-[#2B3552] bg-[#111728]"
                  />
                </div>
                <p className="text-sm font-medium text-[#E4C37A] mb-2">
                  Appointments &amp; Consultations
                </p>
                <h2
                  id="appointment-heading"
                  className="text-3xl lg:text-4xl font-semibold text-[#F6EFE2] leading-tight text-balance mb-4"
                >
                  Reserve your afternoon or evening session
                </h2>
                <p className="text-sm text-[#C8C0B4] leading-relaxed mb-8">
                  Select your treatment and preferred window between 12pm and 8pm, Monday through
                  Saturday. You can confirm directly with our front desk via WhatsApp or call{' '}
                  <a
                    href={CLINIC_INFO.phoneHref}
                    className="text-[#E4C37A] underline underline-offset-4 font-semibold tabular-nums"
                  >
                    {CLINIC_INFO.phoneDisplay}
                  </a>
                  .
                </p>

                <div className="space-y-4 border-t border-[#2B3552] pt-6 text-sm text-[#C8C0B4]">
                  <div>
                    <p className="font-semibold text-[#F6EFE2]">Location</p>
                    <p>{CLINIC_INFO.address}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#F6EFE2]">Hours</p>
                    <p>{CLINIC_INFO.hours}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#F6EFE2]">Instagram &amp; Google Reviews</p>
                    <div className="flex flex-wrap items-center gap-4 mt-1">
                      <a
                        href={CLINIC_INFO.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E4C37A] hover:text-[#F6EFE2] underline underline-offset-4"
                      >
                        {CLINIC_INFO.instagramHandle}
                      </a>
                      <a
                        href={CLINIC_INFO.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E4C37A] hover:text-[#F6EFE2] underline underline-offset-4"
                      >
                        View Google Maps &amp; Reviews
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FAF6EE] text-[#111728] rounded-xl p-6 lg:p-8 border border-[#2B3552]">
                {submittedBooking ? (
                  <div className="space-y-5" role="status" aria-live="polite">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#111728] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="text-2xl font-semibold text-[#111728]">
                          Appointment Request Ready
                        </h3>
                        <p className="text-sm text-[#434959] mt-1">
                          Thank you, {submittedBooking.name}. Send your pre-filled summary directly
                          to our reception desk on WhatsApp to lock in your time slot.
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-[#F3ECE0] border border-[#DDD3C2] text-sm">
                      <div>
                        <dt className="text-xs text-[#434959]">Treatment</dt>
                        <dd className="font-semibold text-[#111728]">{submittedBooking.treatment}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#434959]">Preferred Window</dt>
                        <dd className="font-semibold text-[#111728]">
                          {submittedBooking.day}, {submittedBooking.slot}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#434959]">Contact Phone</dt>
                        <dd className="font-semibold text-[#111728] tabular-nums">
                          {submittedBooking.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#434959]">Clinic Address</dt>
                        <dd className="font-semibold text-[#111728]">
                          151-A-8 Broadway Commercial, DHA Phase 8
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={submittedBooking.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp 0302-2444333 to confirm appointment request"
                        className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-[#111728] text-[#FAF6EE] hover:bg-[#1D2640] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Confirm via WhatsApp · 0302-2444333</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setSubmittedBooking(null)}
                        className="px-4 py-3 text-sm font-medium text-[#434959] hover:text-[#111728] underline underline-offset-4 cursor-pointer"
                      >
                        Edit Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} noValidate className="space-y-5">
                    <div className="flex items-center justify-between gap-4 border-b border-[#DDD3C2] pb-4">
                      <div>
                        <h3 className="text-2xl font-semibold text-[#111728]">
                          Request an Appointment
                        </h3>
                        <p className="text-xs text-[#434959] mt-0.5">
                          Open {CLINIC_INFO.hours} · Walk-ins &amp; scheduled consultations welcome
                        </p>
                      </div>
                      <Calendar className="w-5 h-5 text-[#7E581E] shrink-0" aria-hidden="true" />
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-[#FDF2F2] border border-[#C53030]/30 text-xs font-medium text-[#9B1C1C]"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="booking-name"
                          className="block text-xs font-semibold text-[#111728] mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          required
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          placeholder="e.g. Ayesha Tariq"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C9BEAA] bg-white text-[#111728] placeholder:text-[#5B6273]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booking-phone"
                          className="block text-xs font-semibold text-[#111728] mb-1.5"
                        >
                          Phone / WhatsApp Number
                        </label>
                        <input
                          id="booking-phone"
                          type="tel"
                          required
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          placeholder="03XX-XXXXXXX"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C9BEAA] bg-white text-[#111728] placeholder:text-[#5B6273] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="booking-treatment"
                          className="block text-xs font-semibold text-[#111728] mb-1.5"
                        >
                          Treatment Needed
                        </label>
                        <select
                          id="booking-treatment"
                          value={selectedTreatment}
                          onChange={(e) => setSelectedTreatment(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C9BEAA] bg-white text-[#111728]"
                        >
                          {TREATMENTS.map((t) => (
                            <option key={t.id} value={t.title}>
                              {t.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="booking-day"
                          className="block text-xs font-semibold text-[#111728] mb-1.5"
                        >
                          Preferred Day
                        </label>
                        <select
                          id="booking-day"
                          value={preferredDay}
                          onChange={(e) => setPreferredDay(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C9BEAA] bg-white text-[#111728]"
                        >
                          <option value="Monday – Saturday">Next Available (Mon–Sat)</option>
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                          <option value="Saturday">Saturday</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#111728] mb-2">
                        Preferred Time Window (12pm – 8pm)
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const active = preferredSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setPreferredSlot(slot)}
                              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors tabular-nums whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'bg-[#111728] text-[#FAF6EE] border-[#111728]'
                                  : 'bg-[#F3ECE0] text-[#111728] border-[#DDD3C2] hover:border-[#7E581E]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-notes"
                        className="block text-xs font-semibold text-[#111728] mb-1.5"
                      >
                        Symptoms or Goals (Optional)
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share sensitivity, cosmetic goals, or if you have recent X-rays..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#C9BEAA] bg-white text-[#111728] placeholder:text-[#5B6273]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold rounded-lg bg-[#111728] text-[#FAF6EE] hover:bg-[#1D2640] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Prepare WhatsApp Booking
                      </button>

                      <a
                        href={CLINIC_INFO.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp 0302-2444333 directly"
                        className="text-xs font-semibold text-[#7E581E] hover:text-[#111728] underline underline-offset-4"
                      >
                        Or message directly: WhatsApp {CLINIC_INFO.phoneDisplay}
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Semantic Footer on Midnight Navy */}
      <footer className="bg-[#0D1220] border-t border-[#2B3552] text-[#C8C0B4]">
        <div className="max-w-[1200px] mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#2B3552]">
            <div className="md:col-span-5 flex items-start gap-4">
              <img
                src={CLINIC_INFO.logoSrc}
                alt="Enamel Dental Studio logo"
                width={84}
                height={84}
                loading="lazy"
                className="w-20 h-20 rounded-lg object-contain border border-[#2B3552] bg-[#111728] shrink-0"
              />
              <div>
                <a
                  href="/"
                  className="font-display text-2xl font-semibold text-[#F6EFE2] inline-block mb-2"
                >
                  Enamel Dental Studio
                </a>
                <p className="text-sm text-[#C8C0B4] leading-relaxed max-w-sm">
                  {CLINIC_INFO.address}
                </p>
                <p className="text-sm text-[#C8C0B4] mt-2">
                  Hours: <strong className="font-semibold text-[#E4C37A]">{CLINIC_INFO.hours}</strong>
                </p>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="font-semibold text-[#F6EFE2] mb-3">Clinic Navigation</p>
              <div>
                <a href="#treatments" className="hover:text-[#E4C37A] transition-colors">
                  Treatments
                </a>
              </div>
              <div>
                <a href="#interactive-3d" className="hover:text-[#E4C37A] transition-colors">
                  3D Anatomy &amp; Implants
                </a>
              </div>
              <div>
                <a href="#clinic-visit" className="hover:text-[#E4C37A] transition-colors">
                  DHA Phase 8 Location
                </a>
              </div>
              <div>
                <a href="#appointment" className="hover:text-[#E4C37A] transition-colors">
                  Book Appointment
                </a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm">
              <p className="font-semibold text-[#F6EFE2] mb-3">Patient Desk</p>
              <div>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="hover:text-[#E4C37A] transition-colors tabular-nums"
                >
                  Call {CLINIC_INFO.phoneDisplay}
                </a>
              </div>
              <div>
                <a
                  href={CLINIC_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp 0302-2444333 — Enamel Dental Studio"
                  className="text-[#E4C37A] font-semibold hover:text-[#F6EFE2] transition-colors"
                >
                  WhatsApp {CLINIC_INFO.phoneDisplay}
                </a>
              </div>
              <div>
                <a
                  href={CLINIC_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E4C37A] transition-colors"
                >
                  Instagram {CLINIC_INFO.instagramHandle}
                </a>
              </div>
              <div>
                <a
                  href={CLINIC_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E4C37A] transition-colors"
                >
                  Google Maps Directions
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C8C0B4]">
            <p>© {new Date().getFullYear()} Enamel Dental Studio · DHA Phase 8, Lahore</p>
            <p>
              Prepared by{' '}
              <a
                href={CLINIC_INFO.preparedByUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#E4C37A] hover:text-[#F6EFE2] underline underline-offset-4"
              >
                {CLINIC_INFO.preparedBy}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
