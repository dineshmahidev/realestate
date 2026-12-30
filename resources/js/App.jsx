import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import AdminPanel from './AdminPanel';
import {
    budgetRanges,
    copy,
    trApproval,
    trDealStatus,
    trDynamicSummary,
    trFacing,
    trListing,
    trLocality,
    trPrice,
    trStatus,
    trType,
} from './i18n';

const API = '/api';
const BROKER_PHONE = '+91 90000 00000';
const BROKER_WA = '919000000000';
const BROKER_EMAIL = 'hello@aureliaestates.in';
const BROKER_MAPS_URL = 'https://maps.google.com/?q=Thindal,Perundurai+Road,Erode,Tamil+Nadu';

async function request(path, options = {}) {
    const res = await fetch(`${API}${path}`, {
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        const firstError = body.errors ? Object.values(body.errors)[0]?.[0] : null;
        throw new Error(firstError || body.message || `Request failed (${res.status})`);
    }
    return body;
}

/* ---------- icons ---------- */

const Icon = ({ path, className = 'h-4 w-4', fill = 'none' }) => (
    <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.65" className={className}>
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const icons = {
    home: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    heart: 'M12 20.5s-7.5-4.8-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2 0 3.6 1 5 2.7 1.4-1.7 3-2.7 5-2.7 3.4 0 5.6 3.5 4.3 6.8-1.8 4.4-9.3 9.2-9.3 9.2Z',
    chat: 'M4 5h16v11H8l-4 4V5Z',
    search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16ZM21 21l-4.35-4.35',
    play: 'M8 6l10 6-10 6V6Z',
    close: 'M6 6l12 12M18 6L6 18',
    bed: 'M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M5 10V7a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v3M14 10V8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2',
    bath: 'M4 12h16v2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-2ZM6 12V6a2 2 0 0 1 4 0M7 21l-1-3M17 21l1-3',
    area: 'M4 4h6M4 4v6M20 20h-6M20 20v-6M4 4l7 7M20 20l-7-7',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    arrowLeft: 'M19 12H5M11 18l-6-6 6-6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
    mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    pin: 'M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    check: 'M5 12l5 5 9-10',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z',
    building: 'M4 21h16M6 21V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v16M14 10h4a1 1 0 0 1 1 1v10M9 8h2M9 12h2M9 16h2',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.5 8.5l-2 5-5 2 2-5 5-2Z',
    plus: 'M12 5v14M5 12h14',
    sliders: 'M4 6h16M7 12h10M10 18h4',
};

function DemoNoticeBanner({ lang }) {
    const t = copy[lang];
    return (
        <div className="w-full border-b border-[#8c1d2b]/20 bg-[#fae8ea] px-3 py-1.5 text-center text-[11px] font-bold tracking-wide text-[#8c1d2b]">
            {t.demoNotice}
        </div>
    );
}

/* ---------- header ---------- */

function Header({ lang, setLang, activeNav, onNavigate, onOpenSearch }) {
    const [open, setOpen] = useState(false);
    const t = copy[lang];

    useEffect(() => {
        if (!open) return undefined;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    function handleLinkClick(e, href) {
        e.preventDefault();
        setOpen(false);
        onNavigate(href);
    }

    return (
        <header className="relative z-40">
            <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
                <a
                    href="#home"
                    onClick={(e) => handleLinkClick(e, '#home')}
                    className="flex items-center gap-2.5 text-[#241416]"
                >
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#8c1d2b] text-white shadow-sm">
                        <Icon path={icons.home} className="h-4 w-4" />
                    </span>
                    <span className="leading-tight">
                        <span className="block font-sans text-sm font-extrabold tracking-tight text-[#241416] sm:text-base">
                            Aurelia<span className="text-[#b91c1c]">Estates</span>
                        </span>
                        <span className="hidden text-[9px] font-semibold tracking-wider text-[#8c1d2b]/75 sm:block">
                            {t.brandSub}
                        </span>
                    </span>
                </a>

                <nav className="hidden items-center gap-1 rounded-full border border-[#e4d8ca] bg-white/95 p-1 shadow-sm backdrop-blur-md lg:flex">
                    {t.nav.map((link) => {
                        const isActive = activeNav === link.href;
                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(e) => handleLinkClick(e, link.href)}
                                className={`rounded-full font-semibold transition ${
                                    lang === 'ta' ? 'px-3.5 py-1.5 text-[11px]' : 'px-5 py-1.5 text-xs'
                                } ${
                                    isActive
                                        ? 'bg-[#8c1d2b] text-white shadow-sm'
                                        : 'text-[#241416]/75 hover:bg-[#fae8ea]/65 hover:text-[#8c1d2b]'
                                }`}
                            >
                                {link.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-full border border-[#e4d8ca] bg-white p-0.5 text-[11px] font-bold shadow-sm">
                        <button
                            type="button"
                            onClick={() => setLang('en')}
                            className={`rounded-full px-2.5 py-1 transition ${
                                lang === 'en' ? 'bg-[#8c1d2b] text-white' : 'text-[#241416]/70 hover:text-[#8c1d2b]'
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLang('ta')}
                            className={`rounded-full px-2.5 py-1 transition ${
                                lang === 'ta' ? 'bg-[#8c1d2b] text-white' : 'text-[#241416]/70 hover:text-[#8c1d2b]'
                            }`}
                        >
                            தமிழ்
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenSearch}
                        aria-label="Search listed properties"
                        className="grid h-9 w-9 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#241416] shadow-sm transition hover:border-[#8c1d2b] hover:text-[#8c1d2b]"
                    >
                        <Icon path={icons.search} className="h-4 w-4" />
                    </button>

                    <a
                        href="#contact"
                        onClick={(e) => handleLinkClick(e, '#contact')}
                        className={`hidden items-center justify-center rounded-full bg-[#b91c1c] px-5 py-2 font-bold text-white shadow-md transition hover:bg-[#8c1d2b] sm:inline-flex ${
                            lang === 'ta' ? 'text-[11px]' : 'text-xs'
                        }`}
                    >
                        {t.ctaBtn}
                    </a>

                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-label="Menu"
                        className="grid h-9 w-9 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#241416] shadow-sm transition hover:border-[#8c1d2b] lg:hidden"
                    >
                        <span className="space-y-1.5">
                            <span className="block h-0.5 w-4 bg-[#241416]" />
                            <span className="block h-0.5 w-4 bg-[#b91c1c]" />
                        </span>
                    </button>
                </div>
            </div>

            {typeof document !== 'undefined' &&
                createPortal(
                    <div
                        aria-hidden={!open}
                        className={`fixed inset-0 z-[60] flex lg:hidden ${
                            open ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                    >
                        <div
                            onClick={() => setOpen(false)}
                            className={`absolute inset-0 bg-[#241416]/55 backdrop-blur-sm transition-opacity duration-300 ${
                                open ? 'opacity-100' : 'opacity-0'
                            }`}
                        />

                        <aside
                            className={`relative ml-auto flex h-full w-72 max-w-[82vw] flex-col justify-between border-l border-[#e4d8ca] bg-[#faf7f2] p-5 text-[#241416] shadow-2xl transition-transform duration-300 ease-out ${
                                open ? 'translate-x-0' : 'translate-x-full'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between border-b border-[#e4d8ca] pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#8c1d2b] text-white">
                                            <Icon path={icons.home} className="h-4 w-4" />
                                        </span>
                                        <div className="leading-tight">
                                            <span className="block text-sm font-extrabold tracking-tight text-[#241416]">
                                                Aurelia<span className="text-[#b91c1c]">Estates</span>
                                            </span>
                                            <span className="block text-[9px] font-semibold text-[#8c1d2b]/75">
                                                {t.brandSub}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        aria-label="Close navigation menu"
                                        className="grid h-9 w-9 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#241416] transition hover:border-[#8c1d2b] hover:text-[#8c1d2b]"
                                    >
                                        <Icon path={icons.close} className="h-4 w-4" />
                                    </button>
                                </div>

                                <nav className="mt-5 flex flex-col gap-1.5">
                                    {t.nav.map((link) => {
                                        const isActive = activeNav === link.href;
                                        return (
                                            <a
                                                key={link.href}
                                                href={link.href}
                                                onClick={(e) => handleLinkClick(e, link.href)}
                                                className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                                                    isActive
                                                        ? 'bg-[#8c1d2b] text-white shadow-sm'
                                                        : 'text-[#241416]/85 hover:bg-[#fae8ea]/70 hover:text-[#8c1d2b]'
                                                }`}
                                            >
                                                <span>{link.label}</span>
                                                <Icon
                                                    path={icons.arrow}
                                                    className={`h-3.5 w-3.5 ${
                                                        isActive ? 'text-white' : 'text-[#b91c1c]'
                                                    }`}
                                                />
                                            </a>
                                        );
                                    })}
                                </nav>
                            </div>

                            <div className="space-y-3 border-t border-[#e4d8ca] pt-4">
                                <div className="flex items-center justify-between rounded-2xl bg-[#f1eae0] p-1.5 text-xs font-bold">
                                    <button
                                        type="button"
                                        onClick={() => setLang('en')}
                                        className={`flex-1 rounded-xl py-2 transition ${
                                            lang === 'en'
                                                ? 'bg-[#8c1d2b] text-white shadow-sm'
                                                : 'text-[#241416]/75 hover:text-[#8c1d2b]'
                                        }`}
                                    >
                                        English
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLang('ta')}
                                        className={`flex-1 rounded-xl py-2 transition ${
                                            lang === 'ta'
                                                ? 'bg-[#8c1d2b] text-white shadow-sm'
                                                : 'text-[#241416]/75 hover:text-[#8c1d2b]'
                                        }`}
                                    >
                                        தமிழ்
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => handleLinkClick(e, '#contact')}
                                    className="flex w-full items-center justify-between rounded-2xl bg-[#b91c1c] px-4 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#8c1d2b]"
                                >
                                    <span>{t.ctaBtn}</span>
                                    <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#8c1d2b]">
                                        <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                                    </span>
                                </button>
                            </div>
                        </aside>
                    </div>,
                    document.body,
                )}
        </header>
    );
}

/* ---------- hero ---------- */

function Hero({
    lang,
    setLang,
    activeNav,
    onNavigate,
    onOpenSearch,
    onOpenShowreel,
    onHeroSearch,
    onHeroOpenFilters,
}) {
    const [heroInput, setHeroInput] = useState('');
    const t = copy[lang];

    function submitHeroSearch(e) {
        e.preventDefault();
        onHeroSearch(heroInput);
    }

    return (
        <section id="home" className="relative flex flex-col overflow-hidden bg-[#faf7f2] text-[#241416]">
            <DemoNoticeBanner lang={lang} />
            <Header
                lang={lang}
                setLang={setLang}
                activeNav={activeNav}
                onNavigate={onNavigate}
                onOpenSearch={onOpenSearch}
            />

            <div className="mx-auto w-full max-w-[1180px] px-4 pb-4 pt-1 sm:px-6">
                {/* Framed Cream & Crisp White Hero Card with Red Architectural Accents */}
                <div className="relative overflow-hidden rounded-[2rem] border border-[#e4d8ca] bg-gradient-to-br from-[#ffffff] via-[#fbf5ef] to-[#f8e7e8] px-5 pb-6 pt-5 shadow-xl sm:px-10 sm:pb-8 sm:pt-7">
                    {/* Giant Translucent Crimson REALESTATE Watermark */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none select-none overflow-hidden text-center font-cond text-[15.5vw] font-extrabold uppercase leading-[0.82] tracking-tight text-transparent sm:text-[13vw] lg:text-[9.5rem]"
                        style={{
                            backgroundImage:
                                'linear-gradient(180deg, rgba(140,29,43,0.18) 0%, rgba(185,28,28,0.09) 55%, rgba(140,29,43,0.01) 100%)',
                            WebkitBackgroundClip: 'text',
                            backgroundClip: 'text',
                        }}
                    >
                        REALESTATE
                    </div>

                    <div className="relative z-10 mt-2 grid items-center gap-5 lg:-mt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
                        {/* Left Column on Desktop, Below Hero Image on Small Screens */}
                        <div className="order-2 max-w-xl lg:order-1">
                            <h1
                                className={`uppercase tracking-tight text-[#241416] ${
                                    lang === 'ta'
                                        ? 'font-sans text-2xl font-extrabold leading-[1.2] sm:text-3xl lg:text-[2.25rem]'
                                        : 'font-cond text-4xl font-extrabold leading-[0.98] tracking-wide sm:text-5xl lg:text-[3.25rem]'
                                }`}
                            >
                                {t.heroTitleTop}
                                <br />
                                {t.heroTitleBottom}{' '}
                                <span className="text-[#b91c1c]">{t.heroTitleAccent}</span>
                            </h1>

                            {/* Crisp White Pill Search Bar with Integrated Mobile Filter Button */}
                            <form
                                onSubmit={submitHeroSearch}
                                className="mt-5 flex items-center gap-1.5 rounded-full border border-[#e4d8ca] bg-white p-1.5 pl-4 shadow-md transition focus-within:border-[#8c1d2b]"
                            >
                                <Icon path={icons.search} className="h-4 w-4 shrink-0 text-[#8c1d2b]" />
                                <input
                                    value={heroInput}
                                    onChange={(e) => setHeroInput(e.target.value)}
                                    placeholder={t.heroSearchPlaceholder}
                                    className="min-w-0 w-full bg-transparent py-1.5 text-xs text-[#241416] outline-none placeholder:text-[#241416]/45 sm:text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={onHeroOpenFilters}
                                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#fae8ea] px-3 py-1.5 text-[11px] font-bold text-[#8c1d2b] transition hover:bg-[#8c1d2b] hover:text-white lg:hidden"
                                >
                                    <Icon path={icons.sliders} className="h-3.5 w-3.5" />
                                    <span>{t.filterBtn}</span>
                                </button>
                                <button
                                    type="submit"
                                    aria-label={t.searchBtn}
                                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#b91c1c] text-white shadow-md transition hover:bg-[#8c1d2b]"
                                >
                                    <Icon path={icons.search} className="h-4 w-4" />
                                </button>
                            </form>

                            {/* Recent Search Chips */}
                            <div className="mt-4">
                                <p className="text-[11px] font-semibold text-[#241416]/65">
                                    {t.recentSearchLabel}:
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                    {t.recentChips.map((chip) => (
                                        <button
                                            key={chip.q}
                                            type="button"
                                            onClick={() => {
                                                setHeroInput(chip.q);
                                                onHeroSearch(chip.q);
                                            }}
                                            className="rounded-full border border-[#e4d8ca] bg-white px-3 py-1 text-[11px] font-semibold text-[#241416]/85 shadow-xs transition hover:border-[#8c1d2b] hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                                        >
                                            {chip.label}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={onOpenShowreel}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#8c1d2b]/25 bg-[#fae8ea] px-3 py-1 text-[11px] font-bold text-[#8c1d2b] transition hover:bg-[#8c1d2b] hover:text-white"
                                    >
                                        <Icon path={icons.play} className="h-3 w-3" fill="currentColor" />
                                        {t.showreelBtn}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right Column on Desktop, Above Slogan on Small Screens */}
                        <div className="order-1 relative -mt-3 flex justify-center lg:order-2 lg:mt-0 lg:justify-end">
                            <img
                                src="/images/hero-villa-iso.png"
                                alt="Modern Luxury Villa with Rooftop Gardens"
                                className="w-full max-w-[290px] object-contain drop-shadow-[0_24px_38px_rgba(68,18,24,0.22)] sm:max-w-[390px] lg:max-w-[475px]"
                            />
                        </div>
                    </div>
                </div>

                {/* Below-Hero Discover Strip */}
                <div className="mt-7 flex flex-col justify-between gap-5 pb-3 md:flex-row md:items-center">
                    <div className="relative flex items-end gap-4">
                        <h2
                            className={`max-w-md uppercase text-[#241416] ${
                                lang === 'ta'
                                    ? 'font-sans text-xl font-extrabold leading-snug sm:text-2xl'
                                    : 'font-cond text-2xl font-bold leading-[1.08] tracking-wide sm:text-3xl lg:text-[2.25rem]'
                            }`}
                        >
                            {t.discoverTitle}
                        </h2>
                        <svg
                            viewBox="0 0 64 56"
                            fill="none"
                            aria-hidden="true"
                            className="hidden h-12 w-14 shrink-0 text-[#8c1d2b] sm:block"
                        >
                            <path
                                d="M6 14C20 12 32 18 28 29c-4 10-16 5-12-4 5-10 26-8 36 8 4 6 5 11 5 17"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                            />
                            <path
                                d="M49 43l8 8 6-9"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>

                    <div className="max-w-md space-y-3">
                        <p className="text-xs leading-relaxed text-[#241416]/75 sm:text-sm">
                            {t.discoverSub}
                        </p>
                        <button
                            type="button"
                            onClick={() => onNavigate('#properties')}
                            className="inline-flex items-center gap-4 rounded-full bg-gradient-to-r from-[#b91c1c] to-[#7a1622] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
                        >
                            <span>{t.propertiesCtaBtn}</span>
                            <Icon path={icons.arrow} className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------- listed properties ---------- */

const portalTabs = [
    { id: 'All', en: 'All', ta: 'அனைத்தும்' },
    { id: 'For Sale', en: 'Buy', ta: 'வாங்க' },
    { id: 'For Rent', en: 'Rent', ta: 'வாடகை' },
    { id: 'Lease / Othi', en: 'Lease (Othi)', ta: 'ஒத்தி' },
    { id: 'Plots & Lands', en: 'Plots & Lands', ta: 'மனை & நிலம்' },
    { id: 'New Launch', en: 'New Launch', ta: 'புதியவை' },
    { id: 'Saved', en: 'Saved', ta: 'சேமித்தவை' },
];

const tanglishAliases = {
    veedu: 'house villa',
    வீடு: 'house villa',
    manai: 'plot',
    மனை: 'plot',
    thottam: 'farmland coconut',
    தோட்டம்: 'farmland coconut',
    vadagai: 'rent',
    வாடகை: 'rent',
    othi: 'othi lease',
    ஒத்தி: 'othi lease',
    kizhakku: 'east',
    கிழக்கு: 'east',
    vadakku: 'north',
    வடக்கு: 'north',
    merku: 'west',
    மேற்கு: 'west',
    therku: 'south',
    தெற்கு: 'south',
};

function matchesSmartQuery(property, rawQuery) {
    const clean = rawQuery.trim().toLowerCase();
    if (!clean) return true;

    const hay = [
        property.title,
        property.location,
        property.locality,
        property.listing_code,
        property.type,
        property.status,
        property.facing,
        property.approval,
        property.description,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    const tokens = clean.split(/\s+/).filter((w) => w.length > 1 && !['in', 'for', 'with', 'near', 'and', 'the', 'facing'].includes(w));
    if (tokens.length === 0) return hay.includes(clean);

    return tokens.every((tok) => {
        const expanded = tanglishAliases[tok];
        if (expanded) {
            return expanded.split(' ').some((syn) => hay.includes(syn)) || hay.includes(tok);
        }
        return hay.includes(tok);
    });
}

function formatLandMetrics(property, lang = 'en') {
    if (!property?.area) return null;
    const t = copy[lang];
    const isLand = property.type === 'DTCP Plot' || property.type === 'Farmland';
    const cents = property.area / 435.6;
    const areaDisplay =
        cents >= 100
            ? `${(cents / 100).toFixed(2)} ${t.acreUnit}`
            : `${cents.toFixed(cents >= 10 ? 1 : 2)} ${t.centUnit}`;

    let perCent = null;
    if (isLand && property.price_lakhs && property.status !== 'For Rent' && cents > 0) {
        const lakhsPerCent = property.price_lakhs / cents;
        if (Number.isFinite(lakhsPerCent) && lakhsPerCent > 0) {
            perCent = `₹${lakhsPerCent.toFixed(lakhsPerCent >= 10 ? 1 : 2)} L ${t.perCentSuffix}`;
        }
    }
    return { isLand, areaDisplay, perCent };
}

function parseVideoEmbed(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    const ytMatch = trimmed.match(
        /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
    );
    if (ytMatch) {
        return {
            kind: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&playsinline=1`,
        };
    }
    return { kind: 'video', src: trimmed };
}

function formatPricePerSqft(property, lang = 'en') {
    if (!property?.price_lakhs || !property?.area || property.status === 'For Rent') return null;
    const perSqft = Math.round((property.price_lakhs * 100000) / property.area);
    if (!Number.isFinite(perSqft) || perSqft <= 0) return null;
    const unit = lang === 'ta' ? 'ச.அடி' : 'sq ft';
    return `₹${perSqft.toLocaleString('en-IN')} / ${unit}`;
}

function buildWhatsAppUrl(property) {
    const text = encodeURIComponent(
        `Hi, I saw listing ${property.listing_code || ''} (${property.title}, ${property.location} - ${property.price}) on your website and would like details.`,
    );
    return `https://wa.me/${BROKER_WA}?text=${text}`;
}

function getPropertyPhotos(property) {
    if (!property) return ['/images/cliff-villa.png'];
    const raw = Array.isArray(property.gallery) && property.gallery.length > 0 ? property.gallery : [];
    const merged = [property.image, ...raw].filter(Boolean);
    return Array.from(new Set(merged));
}

function PropertyCard({ lang, property, onInspect, onOpenTour }) {
    const t = copy[lang];
    const display = trListing(property, lang);
    const isLand = property.type === 'DTCP Plot' || property.type === 'Farmland';
    const perSqft = formatPricePerSqft(property, lang);
    const land = formatLandMetrics(property, lang);
    const photos = getPropertyPhotos(property);
    const dealStatus = property.deal_status && property.deal_status !== 'Available' ? property.deal_status : null;

    return (
        <article
            onClick={() => onInspect(property)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-[1.35rem] border border-[#e4d8ca] bg-white text-[#241416] shadow-md transition hover:-translate-y-1 hover:border-[#8c1d2b] hover:shadow-xl"
        >
            <div className="relative overflow-hidden p-1.5 pb-0">
                <div className="relative overflow-hidden rounded-[1rem]">
                    <img
                        src={property.image}
                        alt={display.title}
                        className="h-32 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-36"
                    />

                    <div className="absolute left-2 top-2 flex items-center gap-1">
                        <span className="rounded-full bg-[#241416]/85 px-2 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase backdrop-blur">
                            {trStatus(property.status, lang)}
                        </span>
                        <span className="rounded-full bg-[#b91c1c] px-2 py-0.5 font-sans text-[9px] font-extrabold tabular-nums text-white shadow-sm">
                            {t.idPrefix}: {property.listing_code || `AE-${property.id}`}
                        </span>
                    </div>

                    {dealStatus && (
                        <span
                            className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white shadow-sm ${
                                dealStatus === 'Sold Out' ? 'bg-[#241416]' : 'bg-amber-600'
                            }`}
                        >
                            {trDealStatus(dealStatus, lang)}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenTour(property);
                        }}
                        className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#241416]/85 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur transition hover:bg-[#8c1d2b]"
                    >
                        <Icon path={icons.play} className="h-2.5 w-2.5 text-[#fca5a5]" fill="currentColor" />
                        {t.tourPill}
                    </button>

                    {photos.length > 1 && (
                        <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#241416] backdrop-blur">
                            {photos.length} {t.photosLabel}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                <p className="flex items-center gap-1 text-[11px] font-bold text-[#8c1d2b]">
                    <Icon path={icons.pin} className="h-3 w-3 shrink-0" />
                    <span className="truncate">{display.location}</span>
                </p>

                <h3 className="mt-1 line-clamp-1 font-sans text-sm font-extrabold leading-snug text-[#241416] transition group-hover:text-[#8c1d2b] sm:text-base">
                    {display.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#241416]/75">
                    {!isLand && property.beds > 0 && (
                        <span>
                            {property.beds} {t.bhkUnit}
                        </span>
                    )}
                    <span>
                        {property.area.toLocaleString('en-IN')} {t.sfShort}
                        {isLand && land ? ` (${land.areaDisplay})` : ''}
                    </span>
                    {property.facing && <span>· {trFacing(property.facing, lang)}</span>}
                </div>

                <p className="mt-1 truncate text-[10px] font-semibold text-[#241416]/60">
                    {land?.perCent ? land.perCent : perSqft ? perSqft : trType(property.type, lang)}
                </p>

                <div className="my-2.5 border-t border-dashed border-[#e4d8ca]" />

                <div className="mt-auto flex items-center justify-between gap-2">
                    <a
                        href={buildWhatsAppUrl(property)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="WhatsApp about this listing"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#8c1d2b] text-white transition hover:bg-[#b91c1c]"
                    >
                        <Icon path={icons.chat} className="h-3.5 w-3.5" />
                    </a>

                    <span className="truncate rounded-full bg-[#fae8ea] px-2.5 py-1 font-sans text-xs font-black leading-none tabular-nums tracking-tight text-[#8c1d2b] sm:text-sm">
                        {trPrice(property.price, lang)}
                    </span>
                </div>
            </div>
        </article>
    );
}

function Properties({
    lang,
    projects,
    loading,
    error,
    savedIds,
    onToggleSave,
    onInspect,
    onOpenTour,
    standalone = false,
    initialLocality = 'All',
    initialQuery = '',
    mobileFiltersOpen: controlledFiltersOpen,
    setMobileFiltersOpen: setControlledFiltersOpen,
}) {
    const [tabFilter, setTabFilter] = useState('All');
    const [typeFilter, setTypeFilter] = useState('All');
    const [localityFilter, setLocalityFilter] = useState(initialLocality);
    const [budgetFilter, setBudgetFilter] = useState('all');
    const [searchText, setSearchText] = useState(initialQuery);
    const [localFiltersOpen, setLocalFiltersOpen] = useState(false);
    const mobileFiltersOpen = controlledFiltersOpen ?? localFiltersOpen;
    const setMobileFiltersOpen = setControlledFiltersOpen ?? setLocalFiltersOpen;
    const [page, setPage] = useState(1);
    const resultsRef = useRef(null);
    const PER_PAGE = 8;

    const activeFilterCount =
        (tabFilter !== 'All' ? 1 : 0) +
        (typeFilter !== 'All' ? 1 : 0) +
        (localityFilter !== 'All' ? 1 : 0) +
        (budgetFilter !== 'all' ? 1 : 0);

    useEffect(() => {
        setLocalityFilter(initialLocality || 'All');
    }, [initialLocality]);

    useEffect(() => {
        if (initialQuery !== undefined) {
            setSearchText(initialQuery);
        }
    }, [initialQuery]);

    const t = copy[lang];

    const typeOptions = useMemo(() => {
        const set = new Set(projects.map((p) => p.type).filter(Boolean));
        return ['All', ...Array.from(set)];
    }, [projects]);

    const localityOptions = useMemo(() => {
        const set = new Set(projects.map((p) => p.locality).filter(Boolean));
        return ['All', ...Array.from(set)];
    }, [projects]);

    const visible = useMemo(() => {
        return projects.filter((p) => {
            if (tabFilter === 'Saved' && !savedIds.includes(p.id)) return false;
            if (tabFilter === 'Plots & Lands' && p.type !== 'DTCP Plot' && p.type !== 'Farmland') return false;
            if (
                tabFilter !== 'All' &&
                tabFilter !== 'Saved' &&
                tabFilter !== 'Plots & Lands' &&
                p.status !== tabFilter
            ) {
                return false;
            }
            if (typeFilter !== 'All' && p.type !== typeFilter) return false;
            if (localityFilter !== 'All' && p.locality !== localityFilter) return false;
            if (budgetFilter !== 'all' && typeof p.price_lakhs === 'number') {
                if (budgetFilter === 'under50' && p.price_lakhs >= 50) return false;
                if (budgetFilter === '50to150' && (p.price_lakhs < 50 || p.price_lakhs > 150)) return false;
                if (budgetFilter === 'above150' && p.price_lakhs <= 150) return false;
            }
            if (!matchesSmartQuery(p, searchText)) return false;
            return true;
        });
    }, [projects, tabFilter, typeFilter, localityFilter, budgetFilter, searchText, savedIds]);

    useEffect(() => {
        setPage(1);
    }, [tabFilter, typeFilter, localityFilter, budgetFilter, searchText]);

    const totalPages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
    const currentPage = Math.min(page, totalPages);
    const paged = useMemo(
        () => visible.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE),
        [visible, currentPage],
    );

    function goToPage(nextPage) {
        setPage(nextPage);
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function resetFilters() {
        setTabFilter('All');
        setTypeFilter('All');
        setLocalityFilter('All');
        setBudgetFilter('all');
        setSearchText('');
    }

    function applyPreset(preset) {
        resetFilters();
        if (preset.tab) setTabFilter(preset.tab);
        if (preset.type) setTypeFilter(preset.type);
        if (preset.locality) setLocalityFilter(preset.locality);
        if (preset.q) setSearchText(preset.q);
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        setMobileFiltersOpen(false);
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <section id="properties" className={`w-full bg-white pb-14 text-[#241416] lg:pb-16 ${standalone ? 'pt-6' : 'pt-6'}`}>
            <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
            {/* Cream Filter Card with Red Accent Top Bar */}
            <form
                onSubmit={handleFormSubmit}
                className="relative z-20 overflow-hidden rounded-2xl border border-[#e4d8ca] bg-[#faf7f2] shadow-lg sm:rounded-3xl"
            >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#b91c1c] via-[#8c1d2b] to-[#e4d8ca]" />

                <div className="p-3 sm:p-4">
                    {/* Mobile Compact Row: Search Bar with Integrated Filter Button Inside */}
                    <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-[#e4d8ca] bg-white p-1.5 pl-3.5 shadow-xs transition focus-within:border-[#8c1d2b] lg:hidden">
                        <Icon path={icons.search} className="h-4 w-4 shrink-0 text-[#8c1d2b]" />
                        <input
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            placeholder={t.naturalPlaceholder}
                            className="w-full min-w-0 bg-transparent py-1 text-xs text-[#241416] outline-none placeholder:text-[#241416]/45"
                        />
                        {searchText && (
                            <button
                                type="button"
                                onClick={() => setSearchText('')}
                                aria-label="Clear search"
                                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#241416]/60 hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                            >
                                <Icon path={icons.close} className="h-3.5 w-3.5" />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setMobileFiltersOpen((v) => !v)}
                            aria-expanded={mobileFiltersOpen}
                            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                                mobileFiltersOpen || activeFilterCount > 0
                                    ? 'bg-[#8c1d2b] text-white'
                                    : 'bg-[#fae8ea] text-[#8c1d2b] hover:bg-[#8c1d2b] hover:text-white'
                            }`}
                        >
                            <Icon path={icons.sliders} className="h-3.5 w-3.5" />
                            <span>{t.filterBtn}</span>
                            {activeFilterCount > 0 && (
                                <span
                                    className={`grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-extrabold ${
                                        mobileFiltersOpen || activeFilterCount > 0
                                            ? 'bg-white text-[#8c1d2b]'
                                            : 'bg-[#8c1d2b] text-white'
                                    }`}
                                >
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Full Filter Container (Hidden on Mobile Until Filter Clicked; Always Visible on Desktop) */}
                    <div
                        className={`${
                            mobileFiltersOpen
                                ? 'mt-3.5 block border-t border-[#e4d8ca] pt-3.5'
                                : 'hidden'
                        } lg:mt-0 lg:block lg:border-t-0 lg:pt-0`}
                    >
                    {/* Row 1: Category Tabs + Trust Indicator */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1">
                            {portalTabs.map((tab) => {
                                const isActive = tabFilter === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setTabFilter(tab.id)}
                                        className={`rounded-full px-3 py-1.5 font-bold transition ${
                                            lang === 'ta' ? 'text-[10px]' : 'text-[11px]'
                                        } ${
                                            isActive
                                                ? 'bg-[#8c1d2b] text-white shadow-sm'
                                                : 'text-[#241416]/75 hover:bg-[#fae8ea]/80 hover:text-[#8c1d2b]'
                                        }`}
                                    >
                                        {lang === 'ta' ? tab.ta : tab.en}
                                        {tab.id === 'Saved' && savedIds.length > 0 ? ` (${savedIds.length})` : ''}
                                    </button>
                                );
                            })}
                        </div>

                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#241416]/65">
                            <Icon path={icons.shield} className="h-3.5 w-3.5 text-[#8c1d2b]" />
                            {t.trustBanner}
                        </p>
                    </div>

                    {/* Row 2: 3 Structured Filter Boxes + Search Button */}
                    <div className="mt-3.5 grid gap-2.5 lg:grid-cols-[1fr_1fr_1fr_auto]">
                        <label className="flex items-center gap-2.5 rounded-xl border border-[#e4d8ca] bg-white px-3 py-2 transition focus-within:border-[#8c1d2b]">
                            <Icon path={icons.pin} className="h-4 w-4 shrink-0 text-[#8c1d2b]" />
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-[#241416]/50 uppercase">
                                    {t.localityLabel}
                                </span>
                                <select
                                    value={localityFilter}
                                    onChange={(e) => setLocalityFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-[#241416] outline-none"
                                >
                                    {localityOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt === 'All' ? t.allDistrict : trLocality(opt, lang)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </label>

                        <label className="flex items-center gap-2.5 rounded-xl border border-[#e4d8ca] bg-white px-3 py-2 transition focus-within:border-[#8c1d2b]">
                            <Icon path={icons.home} className="h-4 w-4 shrink-0 text-[#8c1d2b]" />
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-[#241416]/50 uppercase">
                                    {t.typeLabel}
                                </span>
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-[#241416] outline-none"
                                >
                                    {typeOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt === 'All' ? t.anyType : trType(opt, lang)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </label>

                        <label className="flex items-center gap-2.5 rounded-xl border border-[#e4d8ca] bg-white px-3 py-2 transition focus-within:border-[#8c1d2b]">
                            <span className="grid h-4 w-4 shrink-0 place-items-center text-sm font-bold text-[#8c1d2b]">
                                ₹
                            </span>
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-[#241416]/50 uppercase">
                                    {t.budgetLabel}
                                </span>
                                <select
                                    value={budgetFilter}
                                    onChange={(e) => setBudgetFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-[#241416] outline-none"
                                >
                                    {budgetRanges[lang].map((b) => (
                                        <option key={b.value} value={b.value}>
                                            {b.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </label>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#8c1d2b]"
                        >
                            <Icon path={icons.search} className="h-3.5 w-3.5" />
                            {t.searchBtn}
                        </button>
                    </div>

                    {/* Row 3: Quick Natural Search (Desktop) + Popular Chips */}
                    <div className="mt-3 flex flex-col gap-2.5 border-t border-[#e4d8ca] pt-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="hidden flex-1 items-center gap-2 rounded-xl border border-[#e4d8ca] bg-white px-3 py-1.5 transition focus-within:border-[#8c1d2b] lg:flex">
                            <Icon path={icons.search} className="h-3.5 w-3.5 shrink-0 text-[#241416]/45" />
                            <input
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder={t.naturalPlaceholder}
                                className="w-full bg-transparent py-1 text-xs text-[#241416] outline-none placeholder:text-[#241416]/40"
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    onClick={() => setSearchText('')}
                                    aria-label="Clear search"
                                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[#241416]/60 hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                                >
                                    <Icon path={icons.close} className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <button
                                type="button"
                                onClick={() => applyPreset({ q: 'East' })}
                                className="rounded-full border border-[#e4d8ca] bg-white px-2.5 py-1 font-semibold text-[#241416]/80 transition hover:border-[#8c1d2b] hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                            >
                                {t.popularEast}
                            </button>
                            <button
                                type="button"
                                onClick={() => applyPreset({ locality: 'Moolapalayam' })}
                                className="rounded-full border border-[#e4d8ca] bg-white px-2.5 py-1 font-semibold text-[#241416]/80 transition hover:border-[#8c1d2b] hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                            >
                                {t.popularMoolapalayam}
                            </button>
                            <button
                                type="button"
                                onClick={() => applyPreset({ type: 'Farmland' })}
                                className="rounded-full border border-[#e4d8ca] bg-white px-2.5 py-1 font-semibold text-[#241416]/80 transition hover:border-[#8c1d2b] hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                            >
                                {t.popularFarm}
                            </button>
                            <button
                                type="button"
                                onClick={() => applyPreset({ tab: 'Lease / Othi' })}
                                className="rounded-full border border-[#e4d8ca] bg-white px-2.5 py-1 font-semibold text-[#241416]/80 transition hover:border-[#8c1d2b] hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                            >
                                {t.popularOthi}
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-full bg-[#fae8ea] px-2.5 py-1 font-bold text-[#8c1d2b] transition hover:bg-[#8c1d2b] hover:text-white"
                            >
                                {t.showAll}
                            </button>
                        </div>
                    </div>
                    </div>
                </div>
            </form>

            {/* Results Anchor (Clean Heading on Standalone Screen) */}
            <div ref={resultsRef} className={standalone ? 'mt-8' : 'mt-6'}>
                {standalone && (
                    <div className="mb-5">
                        <p
                            className={`font-bold text-[#8c1d2b] uppercase ${
                                lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                            }`}
                        >
                            {t.propertiesKicker}
                        </p>
                        <h2
                            className={`mt-1.5 text-[#241416] ${
                                lang === 'ta'
                                    ? 'font-sans text-xl font-bold sm:text-2xl'
                                    : 'font-cond text-3xl font-bold uppercase tracking-wide sm:text-4xl'
                            }`}
                        >
                            {t.propertiesTitle}{' '}
                            <span className="text-[#b91c1c]">{t.propertiesAccent}</span>
                        </h2>
                    </div>
                )}
            </div>

            {loading && <p className="mt-10 text-[#241416]/60">{t.loadingText}</p>}
            {error && (
                <p className="mt-10 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {!loading && !error && visible.length === 0 && (
                <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#e4d8ca] bg-[#faf7f2] p-6 sm:flex-row sm:items-center">
                    <p className="text-sm text-[#241416]/80">{t.emptyText}</p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-full bg-[#8c1d2b] px-5 py-2 text-xs font-bold text-white"
                    >
                        {t.showAll}
                    </button>
                </div>
            )}

            {!loading && !error && visible.length > 0 && (
                <>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                        {paged.map((property) => (
                            <PropertyCard
                                key={property.id}
                                lang={lang}
                                property={property}
                                onInspect={onInspect}
                                onOpenTour={onOpenTour}
                            />
                        ))}
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-3">
                        <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() => goToPage(currentPage - 1)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4d8ca] bg-[#faf7f2] px-4 py-2 text-xs font-bold text-[#241416] transition hover:border-[#8c1d2b] hover:text-[#8c1d2b] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Icon path={icons.arrowLeft} className="h-3.5 w-3.5" />
                            {t.prevBtn}
                        </button>
                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => goToPage(currentPage + 1)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#8c1d2b] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {t.nextBtn}
                            <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </>
            )}
            </div>
        </section>
    );
}

/* ---------- custom designed erode map + location counts ---------- */

const MAP_PIN_COORDS = {
    Chithode: { left: '34%', top: '20%' },
    Bhavani: { left: '72%', top: '18%' },
    Thindal: { left: '30%', top: '45%' },
    'Sampath Nagar': { left: '54%', top: '48%' },
    Moolapalayam: { left: '50%', top: '68%' },
    Perundurai: { left: '18%', top: '66%' },
    Kodumudi: { left: '79%', top: '76%' },
};

function ErodeMapSection({ lang, projects, onSelectLocality }) {
    const t = copy[lang];

    const locationStats = useMemo(() => {
        const counts = new Map();
        projects.forEach((p) => {
            const loc = (p.locality || 'Erode').trim();
            counts.set(loc, (counts.get(loc) || 0) + 1);
        });
        return Array.from(counts.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }, [projects]);

    const [activeLoc, setActiveLoc] = useState(null);
    const currentLoc = activeLoc || locationStats[0]?.name || 'Thindal';
    const currentCount = locationStats.find((l) => l.name === currentLoc)?.count || 0;

    return (
        <section id="map" className="border-y border-[#e4d8ca] bg-[#faf7f2] py-12 text-[#241416] lg:py-16">
            <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                        <p
                            className={`font-bold text-[#8c1d2b] uppercase ${
                                lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                            }`}
                        >
                            {t.mapKicker}
                        </p>
                        <h2
                            className={`mt-2 text-[#241416] ${
                                lang === 'ta'
                                    ? 'font-sans text-xl font-bold leading-[1.2] sm:text-2xl'
                                    : 'font-cond text-3xl font-bold uppercase leading-none tracking-wide sm:text-4xl'
                            }`}
                        >
                            {t.mapTitle}{' '}
                            <span className="text-[#b91c1c]">
                                {t.mapAccent}
                            </span>
                        </h2>
                    </div>
                    <p className="max-w-md text-xs leading-relaxed text-[#241416]/70 sm:text-sm">
                        {t.mapSub}
                    </p>
                </div>

                <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
                    {/* Left: Custom Designed Architectural Map of Erode */}
                    <div className="relative h-[320px] overflow-hidden rounded-3xl border border-[#e4d8ca] bg-[#f4ece2] shadow-md sm:h-[370px]">
                        {/* Custom SVG Roads, Cauvery River & Topographic Rings */}
                        <svg
                            viewBox="0 0 600 380"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full"
                        >
                            <rect width="600" height="380" fill="#f4ece2" />
                            {/* Topographic cream-rose rings */}
                            <circle cx="290" cy="185" r="155" fill="none" stroke="#e5d5cd" strokeWidth="1.5" strokeDasharray="5 5" />
                            <circle cx="290" cy="185" r="95" fill="none" stroke="#dfcbc4" strokeWidth="1.5" />
                            {/* Cauvery River Ribbon */}
                            <path
                                d="M465 -10 C425 70, 470 140, 445 215 C425 275, 480 325, 515 390"
                                fill="none"
                                stroke="#c4d9d8"
                                strokeWidth="18"
                                strokeLinecap="round"
                            />
                            <path
                                d="M465 -10 C425 70, 470 140, 445 215 C425 275, 480 325, 515 390"
                                fill="none"
                                stroke="#dff0ee"
                                strokeWidth="5"
                                strokeLinecap="round"
                            />
                            {/* Key Highway & Ring Road Corridors */}
                            <path d="M50 285 L220 175 L340 175 L460 65" fill="none" stroke="#dfcec4" strokeWidth="6" strokeLinecap="round" />
                            <path d="M190 40 L215 175 L300 275 L475 305" fill="none" stroke="#e7dad1" strokeWidth="4.5" strokeLinecap="round" />
                            <path d="M120 165 Q280 95 430 165" fill="none" stroke="#d9c3ba" strokeWidth="3" strokeDasharray="6 4" />
                        </svg>

                        {/* Compass & River Labels */}
                        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-[#e4d8ca] bg-white/90 px-3 py-1 text-[10px] font-bold tracking-wider text-[#241416] uppercase backdrop-blur">
                            Erode · Kongu Corridor
                        </div>
                        <div className="pointer-events-none absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-[#e4d8ca] bg-white/90 text-[10px] font-extrabold text-[#8c1d2b]">
                            N
                        </div>
                        <span className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-[#8c1d2b]">
                            Cauvery Belt
                        </span>

                        {/* Interactive Pins for Listed Locations */}
                        {locationStats.map((loc, idx) => {
                            const coords = MAP_PIN_COORDS[loc.name] || {
                                left: `${22 + ((idx * 17) % 58)}%`,
                                top: `${26 + ((idx * 23) % 52)}%`,
                            };
                            const isActive = currentLoc === loc.name;
                            return (
                                <button
                                    key={loc.name}
                                    type="button"
                                    onClick={() => setActiveLoc(loc.name)}
                                    style={{ left: coords.left, top: coords.top }}
                                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-md transition ${
                                        isActive
                                            ? 'z-20 scale-105 border-white bg-[#8c1d2b] text-white ring-4 ring-[#b91c1c]/25'
                                            : 'z-10 border-[#e4d8ca] bg-white text-[#241416] hover:border-[#8c1d2b]'
                                    }`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            isActive ? 'bg-white' : 'bg-[#b91c1c]'
                                        }`}
                                    />
                                    <span>{trLocality(loc.name, lang)}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 font-sans text-[10px] font-extrabold tabular-nums ${
                                            isActive ? 'bg-white text-[#8c1d2b]' : 'bg-[#fae8ea] text-[#8c1d2b]'
                                        }`}
                                    >
                                        {loc.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Right: Location List with Listing Counts */}
                    <div className="flex flex-col justify-between rounded-3xl border border-[#e4d8ca] bg-white p-4 shadow-md sm:p-5">
                        <div>
                            <div className="flex items-center justify-between border-b border-[#e4d8ca] pb-3">
                                <span className="text-xs font-bold tracking-wider text-[#8c1d2b] uppercase">
                                    {t.localityLabel}
                                </span>
                                <span className="text-xs font-bold text-[#241416]/60">
                                    {t.listedSuffix}
                                </span>
                            </div>

                            <div className="mt-3 max-h-[220px] space-y-2 overflow-y-auto pr-1">
                                {locationStats.map((loc) => {
                                    const isActive = currentLoc === loc.name;
                                    return (
                                        <button
                                            key={loc.name}
                                            type="button"
                                            onClick={() => setActiveLoc(loc.name)}
                                            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                                                isActive
                                                    ? 'border-[#8c1d2b] bg-[#fae8ea]/75 shadow-sm'
                                                    : 'border-[#e4d8ca] bg-[#faf7f2] hover:border-[#8c1d2b]/40'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Icon
                                                    path={icons.pin}
                                                    className={`h-4 w-4 ${isActive ? 'text-[#8c1d2b]' : 'text-[#b91c1c]'}`}
                                                />
                                                <span className="text-sm font-bold text-[#241416]">
                                                    {trLocality(loc.name, lang)}
                                                </span>
                                            </div>

                                            <span className="rounded-full bg-[#8c1d2b] px-2.5 py-1 font-sans text-[11px] font-extrabold tabular-nums text-white">
                                                {loc.count} {t.listedSuffix}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Selected Area Quick Action */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#8c1d2b] p-3.5 text-white">
                            <div>
                                <p className="text-[10px] font-bold text-[#fecaca] uppercase">
                                    {trLocality(currentLoc, lang)}
                                </p>
                                <p className="font-sans text-sm font-extrabold tabular-nums text-white">
                                    {currentCount} {t.listedSuffix}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => onSelectLocality(currentLoc)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#8c1d2b] transition hover:bg-[#fae8ea]"
                            >
                                {t.viewAreaProperties} {trLocality(currentLoc, lang)}
                                <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------- personal advisory / about ---------- */

function About({ lang }) {
    const t = copy[lang];
    return (
        <section id="about" className="bg-white py-12 text-[#241416] lg:py-16">
            <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
                <div className="grid items-center gap-8 lg:grid-cols-[0.92fr_1.08fr]">
                    {/* Broker Profile Card with Portrait & Experience Stats */}
                    <div className="rounded-3xl border border-[#e4d8ca] bg-[#faf7f2] p-3.5 shadow-xl sm:p-4">
                        <div className="relative overflow-hidden rounded-2xl">
                            <img
                                src="/images/broker-avatar.jpg"
                                alt={t.brokerName}
                                className="h-[300px] w-full object-cover object-top sm:h-[360px]"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#241416]/90 via-[#241416]/55 to-transparent p-4 pt-14 text-white">
                                <span className="inline-block rounded-full bg-[#b91c1c] px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                                    {t.trustedBroker}
                                </span>
                                <h3 className="mt-1.5 font-sans text-xl font-extrabold leading-tight text-white">
                                    {t.brokerName}
                                </h3>
                                <p className="text-xs font-medium text-white/80">{t.brokerRole}</p>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2.5">
                            <div className="rounded-2xl border border-[#e4d8ca] bg-white px-3.5 py-3">
                                <div className="font-cond text-2xl font-extrabold leading-none text-[#8c1d2b]">
                                    {t.brokerExpNum}
                                </div>
                                <div className="mt-1 text-[11px] font-semibold text-[#241416]/70">
                                    {t.brokerExpLabel}
                                </div>
                            </div>
                            <div className="rounded-2xl border border-[#e4d8ca] bg-white px-3.5 py-3">
                                <div className="font-cond text-2xl font-extrabold leading-none text-[#8c1d2b]">
                                    {t.brokerDealsNum}
                                </div>
                                <div className="mt-1 text-[11px] font-semibold text-[#241416]/70">
                                    {t.brokerDealsLabel}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Advisory Details + Service Cities */}
                    <div>
                        <p
                            className={`font-bold text-[#8c1d2b] uppercase ${
                                lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                            }`}
                        >
                            {t.aboutKicker}
                        </p>
                        <h2
                            className={`mt-2 text-[#241416] ${
                                lang === 'ta'
                                    ? 'font-sans text-xl font-extrabold leading-[1.22] sm:text-2xl'
                                    : 'font-cond text-3xl font-extrabold uppercase leading-[1.04] tracking-wide sm:text-4xl'
                            }`}
                        >
                            {t.aboutTitle}
                            <br />
                            <span className="text-[#b91c1c]">{t.aboutAccent}</span>
                        </h2>
                        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#241416]/75 sm:text-base">
                            {t.aboutBody}
                        </p>

                        {/* Cities & Towns Served */}
                        <div className="mt-5 rounded-2xl border border-[#e4d8ca] bg-[#faf7f2] p-4">
                            <p className="text-[11px] font-extrabold tracking-wider text-[#8c1d2b] uppercase">
                                {t.serviceCitiesLabel}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {t.serviceCities.map((city) => (
                                    <span
                                        key={city}
                                        className="inline-flex items-center gap-1 rounded-full border border-[#e4d8ca] bg-white px-3 py-1 text-xs font-bold text-[#241416]"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#b91c1c]" />
                                        {city}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <ul className="mt-5 space-y-2.5">
                            {t.aboutPoints.map((point) => (
                                <li key={point} className="flex items-start gap-3 text-sm font-medium text-[#241416]/85">
                                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#fae8ea] text-[#b91c1c]">
                                        <Icon path={icons.check} className="h-3 w-3" />
                                    </span>
                                    {point}
                                </li>
                            ))}
                        </ul>

                        <a
                            href="#contact"
                            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#8c1d2b] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#b91c1c]"
                        >
                            {t.aboutCta}
                            <Icon path={icons.arrow} className="h-4 w-4" />
                        </a>
                    </div>
                </div>

                {/* Client Testimonials Grid */}
                <div className="mt-12 border-t border-[#e4d8ca] pt-10">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <div>
                            <p
                                className={`font-bold text-[#8c1d2b] uppercase ${
                                    lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                                }`}
                            >
                                {t.testimonialsKicker}
                            </p>
                            <h3
                                className={`mt-1.5 text-[#241416] ${
                                    lang === 'ta'
                                        ? 'font-sans text-xl font-extrabold sm:text-2xl'
                                        : 'font-cond text-2xl font-extrabold uppercase tracking-wide sm:text-3xl'
                                }`}
                            >
                                {t.testimonialsTitle}
                            </h3>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-3">
                        {t.testimonials.map((item) => (
                            <article
                                key={item.name}
                                className="flex flex-col justify-between rounded-2xl border border-[#e4d8ca] bg-[#faf7f2] p-5 shadow-sm"
                            >
                                <div>
                                    <div className="flex items-center gap-1 text-[#b91c1c]" aria-label="5 out of 5 stars">
                                        {[0, 1, 2, 3, 4].map((star) => (
                                            <svg key={star} viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.11 3.417a1 1 0 0 0 .95.69h3.593c.969 0 1.371 1.24.588 1.81l-2.907 2.112a1 1 0 0 0-.364 1.118l1.11 3.417c.3.921-.755 1.688-1.54 1.118l-2.907-2.112a1 1 0 0 0-1.176 0l-2.907 2.112c-.784.57-1.838-.197-1.539-1.118l1.11-3.417a1 1 0 0 0-.364-1.118L2.81 8.844c-.783-.57-.38-1.81.588-1.81h3.593a1 1 0 0 0 .95-.69l1.11-3.417Z" />
                                            </svg>
                                        ))}
                                    </div>

                                    <p className="mt-3 text-sm leading-relaxed text-[#241416]/85">
                                        &ldquo;{item.quote}&rdquo;
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-3 border-t border-[#e4d8ca] pt-3.5">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#8c1d2b] text-xs font-extrabold text-white">
                                        {item.name.slice(0, 1)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-extrabold text-[#241416]">
                                            {item.name}
                                        </p>
                                        <span className="inline-block rounded-full bg-[#fae8ea] px-2.5 py-0.5 text-[10px] font-bold text-[#8c1d2b]">
                                            {item.deal}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ---------- contact ---------- */

function Contact({ lang, interest, message, setMessage }) {
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [status, setStatus] = useState('idle');
    const [feedback, setFeedback] = useState('');
    const nameRef = useRef(null);
    const t = copy[lang];

    useEffect(() => {
        if (interest) nameRef.current?.focus();
    }, [interest]);

    function update(field) {
        return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
    }

    async function submit(e) {
        e.preventDefault();
        setStatus('sending');
        setFeedback('');
        try {
            const res = await request('/enquiries', {
                method: 'POST',
                body: JSON.stringify({ ...form, message }),
            });
            setStatus('success');
            setFeedback(res.message || 'Thank you. I will get back to you shortly.');
            setForm({ name: '', email: '', phone: '' });
            setMessage('');
        } catch (err) {
            setStatus('error');
            setFeedback(err.message);
        }
    }

    const inputClass =
        'w-full rounded-2xl border border-[#e4d8ca] bg-[#faf7f2] px-4 py-3 text-sm text-[#241416] outline-none transition placeholder:text-[#241416]/40 focus:border-[#8c1d2b] focus:bg-white';

    return (
        <section id="contact" className="border-t border-[#e4d8ca] bg-[#faf7f2] py-12 text-[#241416] lg:py-16">
            <div className="mx-auto grid max-w-[1180px] gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr]">
                <div>
                    <p className={`font-bold text-[#8c1d2b] uppercase ${
                        lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                    }`}>
                        {t.contactKicker}
                    </p>
                    <h2 className={`mt-2 text-[#241416] ${
                        lang === 'ta'
                            ? 'font-sans text-xl font-bold leading-[1.22] sm:text-2xl'
                            : 'font-cond text-3xl font-bold uppercase leading-[1.06] tracking-wide sm:text-4xl'
                    }`}>
                        {t.contactTitle}
                        <br />
                        <span className="text-[#b91c1c]">
                            {t.contactAccent}
                        </span>
                    </h2>
                    <p className="mt-5 max-w-md text-sm leading-relaxed text-[#241416]/75">
                        {t.contactBody}
                    </p>

                    <div className="mt-8 space-y-4">
                        <a href={`tel:${BROKER_PHONE.replace(/\s+/g, '')}`} className="flex items-center gap-3 text-sm text-[#241416]/85 hover:text-[#8c1d2b]">
                            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#8c1d2b] shadow-sm">
                                <Icon path={icons.phone} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-[#241416]/50 uppercase">{t.callLabel}</span>
                                {BROKER_PHONE}
                            </span>
                        </a>
                        <a href={`mailto:${BROKER_EMAIL}`} className="flex items-center gap-3 text-sm text-[#241416]/85 hover:text-[#8c1d2b]">
                            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#8c1d2b] shadow-sm">
                                <Icon path={icons.mail} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-[#241416]/50 uppercase">{t.emailLabel}</span>
                                {BROKER_EMAIL}
                            </span>
                        </a>
                        <a
                            href={BROKER_MAPS_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 text-sm text-[#241416]/85 hover:text-[#8c1d2b]"
                        >
                            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#8c1d2b] shadow-sm">
                                <Icon path={icons.pin} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-[#241416]/50 uppercase">{t.officeLabel}</span>
                                {t.officeAddress}
                                <span className="mt-0.5 block text-[11px] font-bold text-[#8c1d2b]">
                                    {t.directionsBtn} →
                                </span>
                            </span>
                        </a>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="rounded-3xl border border-[#e4d8ca] bg-white p-5 shadow-lg sm:p-6"
                >
                    {interest && (
                        <p className="mb-5 rounded-2xl border border-[#8c1d2b]/25 bg-[#fae8ea] px-4 py-3 text-xs text-[#241416]">
                            {t.enquiringAbout}{' '}
                            <span className="font-bold text-[#8c1d2b]">
                                {interest.listing_code ? `${interest.listing_code} · ` : ''}
                                {trListing(interest, lang).title}
                            </span>
                        </p>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block sm:col-span-1">
                            <span className="mb-1.5 block text-xs font-semibold text-[#241416]/75">{t.nameLabel}</span>
                            <input
                                ref={nameRef}
                                value={form.name}
                                onChange={update('name')}
                                required
                                placeholder={t.namePlaceholder}
                                className={inputClass}
                            />
                        </label>
                        <label className="block sm:col-span-1">
                            <span className="mb-1.5 block text-xs font-semibold text-[#241416]/75">{t.phoneLabel}</span>
                            <input
                                value={form.phone}
                                onChange={update('phone')}
                                placeholder="+91 ..."
                                className={inputClass}
                            />
                        </label>
                        <label className="block sm:col-span-2">
                            <span className="mb-1.5 block text-xs font-semibold text-[#241416]/75">{t.emailFieldLabel}</span>
                            <input
                                type="email"
                                value={form.email}
                                onChange={update('email')}
                                required
                                placeholder="you@email.com"
                                className={inputClass}
                            />
                        </label>
                        <label className="block sm:col-span-2">
                            <span className="mb-1.5 block text-xs font-semibold text-[#241416]/75">{t.messageLabel}</span>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                required
                                rows={4}
                                placeholder={t.messagePlaceholder}
                                className={`${inputClass} resize-none`}
                            />
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b91c1c] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#8c1d2b] disabled:opacity-60 sm:w-auto"
                    >
                        {status === 'sending' ? t.sending : t.sendEnquiry}
                        <Icon path={icons.arrow} className="h-4 w-4" />
                    </button>

                    {status === 'success' && (
                        <p className="mt-4 rounded-2xl border border-[#8c1d2b]/30 bg-[#fae8ea] px-4 py-3 text-sm text-[#8c1d2b]">
                            {feedback}
                        </p>
                    )}
                    {status === 'error' && (
                        <p className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {feedback}
                        </p>
                    )}
                </form>
            </div>
        </section>
    );
}

/* ---------- footer ---------- */

function Footer({ lang, onNavigate, onOpenAdmin }) {
    const t = copy[lang];
    return (
        <footer className="border-t border-[#6e1520] bg-[#4d0d15] text-white">
            <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/75 sm:flex-row sm:px-6">
                <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-[#8c1d2b]">
                        <Icon path={icons.home} className="h-4 w-4" />
                    </span>
                    <span className="font-sans text-sm font-extrabold tracking-wide text-white">
                        AURELIA<span className="text-[#fca5a5]">ESTATES</span>
                    </span>
                </div>
                <p>© {new Date().getFullYear()} Aurelia Estates · {t.footerTagline}</p>
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
                    {t.nav.map((l) => (
                        <a
                            key={l.href}
                            href={l.href}
                            onClick={(e) => {
                                if (onNavigate) {
                                    e.preventDefault();
                                    onNavigate(l.href);
                                }
                            }}
                            className="shrink-0 whitespace-nowrap transition hover:text-white"
                        >
                            {l.label}
                        </a>
                    ))}
                    <button
                        type="button"
                        onClick={onOpenAdmin}
                        className="shrink-0 whitespace-nowrap rounded-full border border-white/30 bg-white/10 px-3.5 py-1 font-bold text-white transition hover:bg-white hover:text-[#8c1d2b]"
                    >
                        {t.adminBtn}
                    </button>
                </div>
            </div>
        </footer>
    );
}

/* ---------- modals: property detail, search & showreel ---------- */

/* ---------- full property detail view ---------- */

function PropertyDetailView({
    lang,
    setLang,
    property,
    allProjects,
    savedIds,
    onToggleSave,
    onBack,
    onInspect,
    onOpenTour,
    onNavigate,
    onOpenAdmin,
}) {
    const [activePhoto, setActivePhoto] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [formTab, setFormTab] = useState('visit'); // visit | callback
    const [visitDate, setVisitDate] = useState('');
    const [cbName, setCbName] = useState('');
    const [cbPhone, setCbPhone] = useState('');
    const [cbNote, setCbNote] = useState('');
    const [formStatus, setFormStatus] = useState('idle'); // idle | sending | success | error
    const [formFeedback, setFormFeedback] = useState('');
    const [copied, setCopied] = useState(false);
    const touchXRef = useRef(null);

    const photos = useMemo(() => getPropertyPhotos(property), [property]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActivePhoto(0);
        setLightboxOpen(false);
        setFormTab('visit');
        setVisitDate('');
        setCbName('');
        setCbPhone('');
        setCbNote('');
        setFormStatus('idle');
        setFormFeedback('');
        setCopied(false);
    }, [property.id]);

    useEffect(() => {
        if (!lightboxOpen) return undefined;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        function onKey(e) {
            if (e.key === 'Escape') setLightboxOpen(false);
            if (e.key === 'ArrowRight') setActivePhoto((i) => (i + 1) % photos.length);
            if (e.key === 'ArrowLeft') setActivePhoto((i) => (i - 1 + photos.length) % photos.length);
        }
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [lightboxOpen, photos.length]);

    const t = copy[lang];
    const display = trListing(property, lang);
    const perSqft = formatPricePerSqft(property, lang);
    const saved = savedIds.includes(property.id);

    const highlights =
        lang === 'ta'
            ? [
                  `${trFacing(property.facing || 'East', lang)} பார்த்த வாஸ்து அமைப்பு`,
                  `${trApproval(property.approval || 'Clear Title', lang)} சரிபார்க்கப்பட்ட பதிவு`,
                  'நம்பகமான புரோக்கர் மூலம் நேரடித் தளப் பார்வை',
                  property.type === 'Farmland'
                      ? 'வளமான மண், வேலி & நீர்ப்பாசன வசதி'
                      : property.type === 'DTCP Plot'
                        ? 'அகலமான தார் சாலை & தெளிவான எல்லைகள்'
                        : 'நல்ல காற்றோட்டம் & கார் பார்க்கிங் வசதி',
                  '30 ஆண்டு EC & பட்டா பரிசோதனைக்குத் தயார்',
                  'உங்கள் நேரத்திற்கு ஏற்ப தளப் பார்வை ஏற்பாடு',
              ]
            : [
                  `${property.facing || 'East'} Facing Vaastu Orientation`,
                  `${property.approval || 'Clear Title'} Verified Record`,
                  'Trusted Broker Verification & Site Tour',
                  property.type === 'Farmland'
                      ? 'Fertile Soil, Fencing & Water Source'
                      : property.type === 'DTCP Plot'
                        ? 'Wide Blacktop Road & Clear FMB Boundaries'
                        : 'Bright Cross-Ventilation & Covered Parking',
                  '30-Year EC & Patta Ready for Review',
                  'Flexible Site Visit Scheduling',
              ];

    const similar = useMemo(() => {
        const others = allProjects.filter((p) => p.id !== property.id);
        const sameZoneOrType = others.filter(
            (p) => p.locality === property.locality || p.type === property.type,
        );
        const pool = sameZoneOrType.length >= 4 ? sameZoneOrType : others;
        return pool.slice(0, 4);
    }, [allProjects, property]);

    async function submitQuickForm(e) {
        e.preventDefault();
        setFormStatus('sending');
        setFormFeedback('');
        const isVisit = formTab === 'visit';
        try {
            const res = await request('/enquiries', {
                method: 'POST',
                body: JSON.stringify({
                    name: cbName,
                    email: isVisit ? 'visit@aureliaestates.in' : 'callback@aureliaestates.in',
                    phone: cbPhone,
                    message: isVisit
                        ? `Site visit requested on ${visitDate} for [${property.listing_code || property.id}] ${property.title} (${property.location}).${cbNote ? ` Note: ${cbNote}` : ''}`
                        : `Callback requested for [${property.listing_code || property.id}] ${property.title} (${property.location}, ${property.price}).${cbNote ? ` Note: ${cbNote}` : ''}`,
                }),
            });
            setFormStatus('success');
            setFormFeedback(
                isVisit
                    ? `Site visit requested for ${visitDate}. We will confirm by call.`
                    : res.message || 'Callback scheduled. Expect our call shortly.',
            );
            setVisitDate('');
            setCbName('');
            setCbPhone('');
            setCbNote('');
        } catch (err) {
            setFormStatus('error');
            setFormFeedback(err.message);
        }
    }

    function handleCopyLink() {
        const url = `${window.location.origin}/#listing/${property.listing_code || property.id}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const fieldClass =
        'w-full rounded-lg border border-beige-deep bg-cream-soft px-3 py-1.5 text-xs font-medium text-forest outline-none transition placeholder:text-forest/40 focus:border-olive focus:bg-white';

    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-white text-forest">
            <DemoNoticeBanner lang={lang} />
            {/* Full-Cover Sticky Top Bar (Matches #8c1d2b Crimson Theme Status Bar) */}
            <div className="sticky top-0 z-30 border-b border-white/15 bg-[#8c1d2b] text-white backdrop-blur-md">
                <div className="flex w-full items-center justify-between gap-2 px-3 py-2.5 sm:px-8 sm:py-3 lg:px-10">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onBack}
                            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#8c1d2b] shadow-sm transition hover:bg-[#fae8ea]"
                        >
                            <Icon path={icons.arrowLeft} className="h-3.5 w-3.5" />
                            {t.backBtn}
                        </button>
                        <div className="hidden items-center gap-2 text-xs font-medium text-white/80 sm:flex">
                            <span>{trLocality(property.locality || 'Erode', lang)}</span>
                            <span>/</span>
                            <span className="font-bold text-[#fecaca]">
                                {property.listing_code || `AE-${property.id}`}
                            </span>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <div className="flex items-center rounded-full border border-white/25 bg-[#68131e] p-0.5 text-[11px] font-bold">
                            <button
                                type="button"
                                onClick={() => setLang('en')}
                                className={`whitespace-nowrap rounded-full px-2.5 py-0.5 transition ${
                                    lang === 'en' ? 'bg-white text-[#8c1d2b]' : 'text-white/80 hover:text-white'
                                }`}
                            >
                                EN
                            </button>
                            <button
                                type="button"
                                onClick={() => setLang('ta')}
                                className={`whitespace-nowrap rounded-full px-2.5 py-0.5 transition ${
                                    lang === 'ta' ? 'bg-white text-[#8c1d2b]' : 'text-white/80 hover:text-white'
                                }`}
                            >
                                தமிழ்
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => onToggleSave(property.id)}
                            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                                saved
                                    ? 'border-white bg-white text-[#8c1d2b]'
                                    : 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                            }`}
                        >
                            <Icon path={icons.heart} className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                            {saved ? t.savedBtn : t.saveBtn}
                        </button>
                    </div>
                </div>
            </div>

            <main className="w-full overflow-x-hidden px-3.5 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-8">
                <div className="grid gap-5 lg:grid-cols-[1.85fr_0.72fr] lg:items-start lg:gap-6">
                    {/* Left Column — Original Aspect-Ratio Gallery & Property Specs */}
                    <div className="min-w-0 w-full">
                        <div className="overflow-hidden rounded-2xl border border-beige-deep bg-forest shadow-lg sm:rounded-3xl">
                            <div
                                onClick={() => setLightboxOpen(true)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setLightboxOpen(true);
                                    }
                                }}
                                aria-label="Open photo in full screen"
                                className="group relative flex h-56 cursor-zoom-in items-center justify-center overflow-hidden bg-forest sm:h-[420px] lg:h-[460px]"
                            >
                                <img
                                    src={photos[activePhoto % photos.length]}
                                    alt=""
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                                />
                                <img
                                    src={photos[activePhoto % photos.length]}
                                    alt={`${property.title} photo ${activePhoto + 1}`}
                                    className="relative z-[1] max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.01]"
                                />
                                <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5 sm:left-4 sm:top-4 sm:gap-2">
                                    <span className="rounded-full bg-forest px-3 py-1 text-[10px] font-bold tracking-wider text-cream uppercase shadow sm:px-3.5 sm:text-[11px]">
                                        {trStatus(property.status, lang)}
                                    </span>
                                    {property.listing_code && (
                                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold tabular-nums text-forest shadow backdrop-blur sm:px-3 sm:text-[11px]">
                                            {property.listing_code}
                                        </span>
                                    )}
                                </div>

                                <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[11px] font-bold text-white backdrop-blur transition group-hover:bg-[#8c1d2b] sm:bottom-4 sm:left-4">
                                    <Icon path={icons.area} className="h-3 w-3" />
                                    {t.fullScreenLabel}
                                </span>

                                <span className="absolute bottom-3 right-3 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold tabular-nums text-forest shadow backdrop-blur sm:bottom-4 sm:right-4 sm:px-3 sm:text-xs">
                                    {(activePhoto % photos.length) + 1} / {photos.length}
                                </span>

                                {photos.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Previous photo"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActivePhoto((i) => (i - 1 + photos.length) % photos.length);
                                            }}
                                            className="absolute left-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-md transition hover:bg-white sm:left-4 sm:h-10 sm:w-10"
                                        >
                                            <Icon path={icons.arrowLeft} className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next photo"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActivePhoto((i) => (i + 1) % photos.length);
                                            }}
                                            className="absolute right-3 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-md transition hover:bg-white sm:right-4 sm:h-10 sm:w-10"
                                        >
                                            <Icon path={icons.arrow} className="h-4 w-4" />
                                        </button>
                                    </>
                                )}
                            </div>

                            {photos.length > 1 && (
                                <div className="flex gap-2.5 overflow-x-auto bg-sage-mist/55 p-3">
                                    {photos.map((src, idx) => (
                                        <button
                                            key={`${src}-${idx}`}
                                            type="button"
                                            onClick={() => setActivePhoto(idx)}
                                            className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                                                idx === activePhoto % photos.length
                                                    ? 'border-olive opacity-100 shadow-sm'
                                                    : 'border-transparent opacity-65 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={src} alt="" className="h-full w-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Hero-Green Video Tour Bar */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-beige-deep bg-sage-mist/50 p-4 shadow-sm">
                            <div className="flex items-center gap-3.5">
                                <button
                                    type="button"
                                    onClick={() => onOpenTour(property)}
                                    className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-beige-deep"
                                >
                                    <img src={property.image} alt="" className="h-full w-full object-cover" />
                                    <span className="absolute inset-0 grid place-items-center bg-forest/40">
                                        <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-cream shadow">
                                            <Icon path={icons.play} className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />
                                        </span>
                                    </span>
                                </button>
                                <div>
                                    <p className="text-sm font-bold text-forest">{t.watchTour}</p>
                                    <p className="text-xs text-forest/70">
                                        {t.tourSub} {property.listing_code || 'AE'}.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onOpenTour(property)}
                                className="shrink-0 rounded-full bg-forest px-4 py-2 text-xs font-bold text-cream transition hover:bg-forest-soft"
                            >
                                {t.openTour}
                            </button>
                        </div>

                        {/* Title & Location */}
                        <div className="mt-4 rounded-2xl border border-beige-deep bg-white p-4 shadow-sm sm:mt-5 sm:p-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-block rounded-full bg-sage-mist px-3 py-1 text-[11px] font-bold text-olive uppercase">
                                    {trType(property.type, lang)}
                                </span>
                                {property.deal_status && property.deal_status !== 'Available' && (
                                    <span
                                        className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold text-white uppercase ${
                                            property.deal_status === 'Sold Out' ? 'bg-[#241416]' : 'bg-amber-600'
                                        }`}
                                    >
                                        {trDealStatus(property.deal_status, lang)}
                                    </span>
                                )}
                            </div>
                            <h1 className={`mt-3 font-extrabold leading-tight tracking-tight text-forest ${
                                lang === 'ta' ? 'font-sans text-2xl sm:text-3xl' : 'font-display text-3xl uppercase tracking-wide sm:text-4xl'
                            }`}>
                                {display.title}
                            </h1>
                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-forest/75">
                                <Icon path={icons.pin} className="h-4 w-4 text-olive" />
                                {display.location}
                            </p>
                            <p className="mt-1 text-xs font-medium text-forest/55">
                                Ref {property.listing_code || `AE-${property.id}`} · {t.verifiedBrokerListing}
                            </p>
                        </div>

                        {/* Key Details Grid */}
                        <div className="mt-4 rounded-2xl border border-beige-deep bg-white p-4 shadow-sm sm:mt-5 sm:p-6">
                            <h2 className={`font-bold text-forest ${
                                lang === 'ta' ? 'font-sans text-xl' : 'font-display text-2xl'
                            }`}>
                                {t.keyDetails}
                            </h2>
                            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdType}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">
                                        {trType(property.type, lang)}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdAvailable}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">
                                        {trStatus(property.status, lang)}
                                        {property.deal_status && property.deal_status !== 'Available'
                                            ? ` · ${trDealStatus(property.deal_status, lang)}`
                                            : ''}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdArea}</span>
                                    <span className="mt-1 block font-sans text-sm font-bold tabular-nums text-forest">
                                        {property.area.toLocaleString('en-IN')} {t.sqftUnit}
                                        {formatLandMetrics(property, lang)?.areaDisplay
                                            ? ` (${formatLandMetrics(property, lang).areaDisplay})`
                                            : ''}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdBeds}</span>
                                    <span className="mt-1 block font-sans text-sm font-bold tabular-nums text-forest">
                                        {property.beds > 0 ? `${property.beds} ${t.bhkUnit}` : t.openLand}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdBaths}</span>
                                    <span className="mt-1 block font-sans text-sm font-bold tabular-nums text-forest">
                                        {property.baths > 0 ? property.baths : '—'}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdFacing}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">
                                        {trFacing(property.facing || 'East', lang)}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdApproval}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">
                                        {trApproval(property.approval || 'Clear Title', lang)}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdRate}</span>
                                    <span className="mt-1 block font-sans text-sm font-bold tabular-nums text-forest">
                                        {formatLandMetrics(property, lang)?.perCent || perSqft || t.negotiable}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdListedVia}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">{t.propertyBroker}</span>
                                </div>
                            </div>
                        </div>

                        {/* About & Highlights */}
                        <div className="mt-4 rounded-2xl border border-beige-deep bg-white p-4 shadow-sm sm:mt-5 sm:p-6">
                            <h2 className={`font-bold text-forest ${
                                lang === 'ta' ? 'font-sans text-xl' : 'font-display text-2xl'
                            }`}>
                                {t.aboutProperty}
                            </h2>
                            <p className="mt-3 rounded-2xl border border-[#8c1d2b]/20 bg-[#fae8ea]/70 px-4 py-3 text-sm font-semibold leading-relaxed text-[#241416]">
                                {trDynamicSummary(property, lang)}
                            </p>
                            {display.description && display.description !== trDynamicSummary(property, lang) && (
                                <p className="mt-3 text-sm leading-relaxed text-forest/80 sm:text-base">
                                    {display.description}
                                </p>
                            )}

                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                {highlights.map((item) => (
                                    <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-forest/85">
                                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-mist text-olive">
                                            <Icon path={icons.check} className="h-3 w-3" />
                                        </span>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Sticky Compact Action Form (Hero Forest & Olive Greens) */}
                    <aside className="min-w-0 w-full lg:sticky lg:top-20 lg:ml-auto lg:max-w-sm">
                        <div className="overflow-hidden rounded-2xl border border-beige-deep bg-white shadow-lg">
                            {/* Hero Forest-Olive Price Header */}
                            <div className="bg-gradient-to-br from-forest to-olive p-4 text-cream">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-bold tracking-wider uppercase">
                                        {property.listing_code || 'AE'}
                                    </span>
                                    <span className="text-[10px] font-semibold text-sage-mist">
                                        {t.trustedBroker}
                                    </span>
                                </div>

                                <div className="mt-2.5 font-sans text-2xl font-extrabold leading-none tabular-nums tracking-tight text-white sm:text-3xl">
                                    {trPrice(property.price, lang)}
                                </div>
                                {perSqft && (
                                    <p className="mt-1 font-sans text-[11px] font-semibold tabular-nums text-sage-mist">
                                        {perSqft} · {t.transparentPricing}
                                    </p>
                                )}

                                {/* Direct 1-Tap Actions */}
                                <div className="mt-3.5 grid grid-cols-2 gap-2">
                                    <a
                                        href={buildWhatsAppUrl(property)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cream px-3 py-2 text-[11px] font-bold text-forest shadow-sm transition hover:bg-sage-mist"
                                    >
                                        <Icon path={icons.chat} className="h-3.5 w-3.5" />
                                        {t.whatsappBtn}
                                    </a>
                                    <a
                                        href={`tel:${(property.contact_phone || '+919000000000').replace(/\s+/g, '')}`}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cream/35 bg-white/10 px-3 py-2 text-[11px] font-bold text-cream backdrop-blur transition hover:bg-white/20"
                                    >
                                        <Icon path={icons.phone} className="h-3.5 w-3.5" />
                                        {t.callDirectBtn}
                                    </a>
                                </div>
                            </div>

                            {/* Compact Segmented White Form Body */}
                            <div className="p-4">
                                <div className="grid grid-cols-2 rounded-lg bg-sage-mist/60 p-0.5 text-[11px] font-bold">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormTab('visit');
                                            setFormStatus('idle');
                                            setFormFeedback('');
                                        }}
                                        className={`rounded-md py-1.5 transition ${
                                            formTab === 'visit'
                                                ? 'bg-white text-forest shadow-sm'
                                                : 'text-forest/65 hover:text-forest'
                                        }`}
                                    >
                                        {t.bookVisitTab}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFormTab('callback');
                                            setFormStatus('idle');
                                            setFormFeedback('');
                                        }}
                                        className={`rounded-md py-1.5 transition ${
                                            formTab === 'callback'
                                                ? 'bg-white text-forest shadow-sm'
                                                : 'text-forest/65 hover:text-forest'
                                        }`}
                                    >
                                        {t.callbackTab}
                                    </button>
                                </div>

                                <form onSubmit={submitQuickForm} className="mt-3 space-y-2">
                                    {formTab === 'visit' && (
                                        <label className="block">
                                            <span className="mb-0.5 block text-[10px] font-bold text-forest/70">
                                                {t.visitDateLabel}
                                            </span>
                                            <input
                                                type="date"
                                                required
                                                value={visitDate}
                                                onChange={(e) => setVisitDate(e.target.value)}
                                                className={fieldClass}
                                            />
                                        </label>
                                    )}

                                    <label className="block">
                                        <span className="mb-0.5 block text-[10px] font-bold text-forest/70">
                                            {t.yourNameLabel}
                                        </span>
                                        <input
                                            required
                                            value={cbName}
                                            onChange={(e) => setCbName(e.target.value)}
                                            placeholder={t.namePlaceholder}
                                            className={fieldClass}
                                        />
                                    </label>

                                    <label className="block">
                                        <span className="mb-0.5 block text-[10px] font-bold text-forest/70">
                                            {t.mobileLabel}
                                        </span>
                                        <input
                                            required
                                            value={cbPhone}
                                            onChange={(e) => setCbPhone(e.target.value)}
                                            placeholder={t.mobilePlaceholder}
                                            className={fieldClass}
                                        />
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={formStatus === 'sending'}
                                        className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-forest px-4 py-2 text-xs font-bold text-cream shadow-sm transition hover:bg-forest-soft disabled:opacity-60"
                                    >
                                        {formStatus === 'sending'
                                            ? t.sending
                                            : formTab === 'visit'
                                              ? t.confirmVisit
                                              : t.callMeBack}
                                        <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                                    </button>

                                    {formFeedback && (
                                        <p
                                            className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${
                                                formStatus === 'error'
                                                    ? 'border border-red-200 bg-red-50 text-red-700'
                                                    : 'border border-sage/35 bg-sage-mist text-forest'
                                            }`}
                                        >
                                            {formFeedback}
                                        </p>
                                    )}
                                </form>

                                {/* Share & Copy Link */}
                                <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-beige-deep pt-3">
                                    <a
                                        href={buildWhatsAppUrl(property)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center rounded-lg bg-sage-mist/60 px-2.5 py-1.5 text-[11px] font-bold text-forest transition hover:bg-sage-mist"
                                    >
                                        {t.shareBtn}
                                    </a>
                                    <button
                                        type="button"
                                        onClick={handleCopyLink}
                                        className="inline-flex items-center justify-center rounded-lg bg-sage-mist/60 px-2.5 py-1.5 text-[11px] font-bold text-forest transition hover:bg-sage-mist"
                                    >
                                        {copied ? t.copiedBtn : t.copyLinkBtn}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p className="mt-2 px-1 text-[10px] leading-relaxed text-forest/55">
                            {t.disclaimerText}
                        </p>
                    </aside>
                </div>

                {/* Similar Properties Nearby */}
                {similar.length > 0 && (
                    <section className="mt-14 border-t border-beige-deep pt-10">
                        <h2 className={`font-bold text-forest ${
                            lang === 'ta' ? 'font-sans text-xl sm:text-2xl' : 'font-display text-2xl sm:text-3xl'
                        }`}>
                            {t.similarTitle}
                        </h2>
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {similar.map((item) => (
                                <PropertyCard
                                    key={item.id}
                                    lang={lang}
                                    property={item}
                                    saved={savedIds.includes(item.id)}
                                    onToggleSave={onToggleSave}
                                    onInspect={onInspect}
                                    onOpenTour={onOpenTour}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <Footer lang={lang} onNavigate={onNavigate} onOpenAdmin={onOpenAdmin} />

            {lightboxOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div
                        onClick={() => setLightboxOpen(false)}
                        className="fixed inset-0 z-[70] flex flex-col justify-between bg-black/95 text-white backdrop-blur-md"
                    >
                        {/* Top Lightbox Bar */}
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#fecaca] sm:text-sm">
                                    {property.listing_code || `AE-${property.id}`} · {display.title}
                                </p>
                                <p className="text-[11px] font-semibold tabular-nums text-white/65">
                                    {(activePhoto % photos.length) + 1} / {photos.length}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setLightboxOpen(false)}
                                aria-label="Close full screen image"
                                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#8c1d2b]"
                            >
                                <Icon path={icons.close} className="h-3.5 w-3.5" />
                                Close
                            </button>
                        </div>

                        {/* Center Full-Screen Photo */}
                        <div
                            onClick={(e) => e.stopPropagation()}
                            onTouchStart={(e) => {
                                touchXRef.current = e.touches[0]?.clientX ?? null;
                            }}
                            onTouchEnd={(e) => {
                                if (touchXRef.current === null) return;
                                const endX = e.changedTouches[0]?.clientX ?? touchXRef.current;
                                const delta = touchXRef.current - endX;
                                touchXRef.current = null;
                                if (delta > 45 && photos.length > 1) {
                                    setActivePhoto((i) => (i + 1) % photos.length);
                                } else if (delta < -45 && photos.length > 1) {
                                    setActivePhoto((i) => (i - 1 + photos.length) % photos.length);
                                }
                            }}
                            className="relative flex flex-1 items-center justify-center overflow-hidden p-3 sm:p-6"
                        >
                            <img
                                src={photos[activePhoto % photos.length]}
                                alt={`${display.title} fullscreen ${activePhoto + 1}`}
                                className="max-h-full max-w-full select-none object-contain"
                            />

                            {photos.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Previous photo"
                                        onClick={() => setActivePhoto((i) => (i - 1 + photos.length) % photos.length)}
                                        className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#8c1d2b] sm:left-6 sm:h-11 sm:w-11"
                                    >
                                        <Icon path={icons.arrowLeft} className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Next photo"
                                        onClick={() => setActivePhoto((i) => (i + 1) % photos.length)}
                                        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-[#8c1d2b] sm:right-6 sm:h-11 sm:w-11"
                                    >
                                        <Icon path={icons.arrow} className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Bottom Thumbnail Strip */}
                        {photos.length > 1 && (
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="flex justify-center gap-2 overflow-x-auto border-t border-white/10 px-4 py-3"
                            >
                                {photos.map((src, idx) => (
                                    <button
                                        key={`lb-${src}-${idx}`}
                                        type="button"
                                        onClick={() => setActivePhoto(idx)}
                                        className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                                            idx === activePhoto % photos.length
                                                ? 'border-[#b91c1c] opacity-100'
                                                : 'border-transparent opacity-55 hover:opacity-100'
                                        }`}
                                    >
                                        <img src={src} alt="" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>,
                    document.body,
                )}
        </div>
    );
}

function SearchModal({ lang, open, onClose, projects, onSelect }) {
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);
    const t = copy[lang];

    useEffect(() => {
        if (open) {
            setQuery('');
            setTimeout(() => inputRef.current?.focus(), 40);
        }
    }, [open]);

    if (!open) return null;

    const matches = projects.filter((p) => matchesSmartQuery(p, query));

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#241416]/55 px-4 pt-20 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-xl overflow-hidden rounded-[28px] border border-[#e4d8ca] bg-[#faf7f2] p-5 text-[#241416] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center gap-3 rounded-2xl border border-[#e4d8ca] bg-white px-4 py-3 focus-within:border-[#8c1d2b]">
                    <Icon path={icons.search} className="h-4 w-4 text-[#8c1d2b]" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.searchModalPlaceholder}
                        className="w-full bg-transparent text-sm text-[#241416] outline-none placeholder:text-[#241416]/45"
                    />
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                        className="grid h-7 w-7 place-items-center rounded-full text-[#241416]/60 hover:bg-[#fae8ea] hover:text-[#8c1d2b]"
                    >
                        <Icon path={icons.close} className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
                    {matches.length === 0 ? (
                        <p className="py-6 text-center text-sm text-[#241416]/60">
                            {t.noSearchMatches} &ldquo;{query}&rdquo;.
                        </p>
                    ) : (
                        matches.map((p) => {
                            const display = trListing(p, lang);
                            return (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        onSelect(p);
                                    }}
                                    className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-white"
                                >
                                    <img
                                        src={p.image}
                                        alt={display.title}
                                        className="h-14 w-16 shrink-0 rounded-xl object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="font-sans text-sm font-bold text-[#241416] sm:text-base">
                                            {p.listing_code ? `${p.listing_code} · ` : ''}
                                            {display.title}
                                        </div>
                                        <div className="truncate text-xs text-[#241416]/65">
                                            {display.location} · {trType(p.type, lang)} · {trStatus(p.status, lang)}
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-[#fae8ea] px-3 py-1 font-sans text-xs font-extrabold tabular-nums text-[#8c1d2b]">
                                        {trPrice(p.price, lang)}
                                    </span>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

function ShowreelModal({
    lang,
    open,
    onClose,
    projects,
    initialProperty,
    savedIds,
    onToggleSave,
    onInspect,
    onEnquire,
}) {
    const t = copy[lang];
    const [reelIdx, setReelIdx] = useState(0);
    const [photoIdx, setPhotoIdx] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [copied, setCopied] = useState(false);
    const touchYRef = useRef(null);

    const list = projects.length > 0 ? projects : [];

    useEffect(() => {
        if (!open) return;
        setPlaying(true);
        setPhotoIdx(0);
        if (initialProperty && list.length > 0) {
            const found = list.findIndex((p) => p.id === initialProperty.id);
            setReelIdx(found >= 0 ? found : 0);
        } else {
            setReelIdx(0);
        }
    }, [open, initialProperty, list]);

    const current = list[reelIdx % Math.max(1, list.length)] || {
        id: 0,
        listing_code: 'AE-101',
        title: 'The Horizon Villa',
        location: 'Thindal Ridge, Erode',
        status: 'For Sale',
        type: 'Villa',
        price: '₹1.95 Cr',
        beds: 4,
        area: 3850,
        facing: 'East',
        image: '/images/hero.png',
        gallery: ['/images/hero.png'],
    };

    const photos = useMemo(() => getPropertyPhotos(current), [current]);
    const videoEmbed = parseVideoEmbed(current.video_url);

    useEffect(() => {
        if (!open || !playing || videoEmbed || list.length === 0) return undefined;
        const timer = setInterval(() => {
            setPhotoIdx((p) => {
                if (p + 1 < photos.length) return p + 1;
                setReelIdx((r) => (r + 1) % list.length);
                return 0;
            });
        }, 3800);
        return () => clearInterval(timer);
    }, [open, playing, videoEmbed, photos.length, list.length]);

    useEffect(() => {
        if (!open) return undefined;
        function onKey(e) {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowDown') {
                setReelIdx((r) => (r + 1) % Math.max(1, list.length));
                setPhotoIdx(0);
            }
            if (e.key === 'ArrowUp') {
                setReelIdx((r) => (r - 1 + Math.max(1, list.length)) % Math.max(1, list.length));
                setPhotoIdx(0);
            }
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, list.length, onClose]);

    if (!open) return null;

    const isSaved = savedIds.includes(current.id);
    const activeSrc = photos[photoIdx % photos.length];

    function nextReel() {
        if (list.length <= 1) return;
        setReelIdx((r) => (r + 1) % list.length);
        setPhotoIdx(0);
    }

    function prevReel() {
        if (list.length <= 1) return;
        setReelIdx((r) => (r - 1 + list.length) % list.length);
        setPhotoIdx(0);
    }

    function handleStageClick(e) {
        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (relX < 0.28) {
            setPhotoIdx((p) => (p - 1 + photos.length) % photos.length);
        } else if (relX > 0.72) {
            setPhotoIdx((p) => (p + 1) % photos.length);
        } else {
            setPlaying((v) => !v);
        }
    }

    function handleTouchStart(e) {
        touchYRef.current = e.touches[0]?.clientY ?? null;
    }

    function handleTouchEnd(e) {
        if (touchYRef.current === null) return;
        const endY = e.changedTouches[0]?.clientY ?? touchYRef.current;
        const delta = touchYRef.current - endY;
        touchYRef.current = null;
        if (delta > 50) nextReel();
        else if (delta < -50) prevReel();
    }

    function handleShare() {
        const url = `${window.location.origin}/#listing/${current.listing_code || current.id}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#180b0d]/95 backdrop-blur-md sm:gap-5 sm:p-4"
            onClick={onClose}
        >
            {/* Vertical 9:16 Reels Viewport */}
            <div
                onClick={(e) => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative h-full w-full overflow-hidden bg-forest text-cream shadow-2xl sm:h-[90vh] sm:max-h-[820px] sm:w-[410px] sm:rounded-[30px] sm:border sm:border-sage/30"
            >
                {/* Original Aspect-Ratio Reel Media or Live Embedded Tour Video */}
                <div
                    onClick={videoEmbed ? undefined : handleStageClick}
                    className={`relative flex h-full w-full select-none items-center justify-center overflow-hidden bg-[#14090b] ${
                        videoEmbed ? '' : 'cursor-pointer'
                    }`}
                >
                    {videoEmbed?.kind === 'youtube' ? (
                        <iframe
                            src={videoEmbed.embedUrl}
                            title={`${current.title} video tour`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="relative z-[1] h-full w-full border-0"
                        />
                    ) : videoEmbed?.kind === 'video' ? (
                        <video
                            src={videoEmbed.src}
                            controls
                            autoPlay
                            loop
                            playsInline
                            className="relative z-[1] max-h-full max-w-full object-contain"
                        />
                    ) : (
                        <>
                            <img
                                src={activeSrc}
                                alt=""
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                            />
                            <img
                                key={activeSrc}
                                src={activeSrc}
                                alt={current.title}
                                className="relative z-[1] max-h-full max-w-full object-contain"
                            />
                            <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-forest/75 via-transparent to-forest/90" />

                            {!playing && (
                                <div className="pointer-events-none absolute inset-0 z-[3] grid place-items-center">
                                    <span className="grid h-16 w-16 place-items-center rounded-full bg-forest/75 text-cream backdrop-blur-md">
                                        <Icon path={icons.play} className="ml-1 h-7 w-7" fill="currentColor" />
                                    </span>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Top Reel Story Bars + Header */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3.5 sm:p-4">
                    <div className="flex gap-1">
                        {photos.map((_, idx) => (
                            <div key={idx} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                                <div
                                    className={`h-full rounded-full bg-cream transition-all duration-300 ${
                                        idx <= photoIdx % photos.length ? 'w-full' : 'w-0'
                                    }`}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="pointer-events-auto mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-full border border-cream/30 bg-forest/80 font-display text-sm font-bold text-cream backdrop-blur">
                                AE
                            </span>
                            <div>
                                <p className="text-xs font-bold leading-tight text-cream">
                                    {t.reelsBrand} · {current.listing_code || `AE-${current.id}`}
                                </p>
                                <p className="text-[10px] text-sage-mist">
                                    {trLocality(current.locality || 'Erode', lang)} · {trType(current.type, lang)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                            {!videoEmbed && (
                                <button
                                    type="button"
                                    onClick={() => setPlaying((v) => !v)}
                                    className="rounded-full bg-forest/75 px-3 py-1.5 text-[10px] font-bold text-cream backdrop-blur hover:bg-forest"
                                >
                                    {playing ? t.pause : t.play}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close reels"
                                className="grid h-9 w-9 place-items-center rounded-full bg-forest/80 text-cream backdrop-blur hover:bg-forest"
                            >
                                <Icon path={icons.close} className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right-Side Vertical Reels Action Rail */}
                <div className="absolute bottom-24 right-3 z-10 flex flex-col items-center gap-4">
                    <button
                        type="button"
                        onClick={() => onToggleSave(current.id)}
                        aria-label="Save listing"
                        className="flex flex-col items-center gap-1"
                    >
                        <span
                            className={`grid h-11 w-11 place-items-center rounded-full backdrop-blur transition ${
                                isSaved ? 'bg-olive text-cream' : 'bg-forest/75 text-cream hover:bg-forest'
                            }`}
                        >
                            <Icon path={icons.heart} className="h-5 w-5" fill={isSaved ? 'currentColor' : 'none'} />
                        </span>
                        <span className="text-[10px] font-bold text-cream drop-shadow">
                            {isSaved ? t.savedBtn : t.saveBtn}
                        </span>
                    </button>

                    <a
                        href={buildWhatsAppUrl(current)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Chat on WhatsApp"
                        className="flex flex-col items-center gap-1"
                    >
                        <span className="grid h-11 w-11 place-items-center rounded-full bg-forest/75 text-cream backdrop-blur transition hover:bg-forest">
                            <Icon path={icons.chat} className="h-5 w-5" />
                        </span>
                        <span className="text-[10px] font-bold text-cream drop-shadow">{t.chatLabel}</span>
                    </a>

                    <button
                        type="button"
                        onClick={handleShare}
                        aria-label="Share link"
                        className="flex flex-col items-center gap-1"
                    >
                        <span className="grid h-11 w-11 place-items-center rounded-full bg-forest/75 text-cream backdrop-blur transition hover:bg-forest">
                            <Icon path={icons.arrow} className="h-4 w-4 -rotate-45" />
                        </span>
                        <span className="text-[10px] font-bold text-cream drop-shadow">
                            {copied ? t.copiedBtn : t.shareLabel}
                        </span>
                    </button>

                    {list.length > 1 && (
                        <div className="flex flex-col gap-1.5 pt-1 sm:hidden">
                            <button
                                type="button"
                                onClick={prevReel}
                                aria-label="Previous reel"
                                className="grid h-9 w-9 place-items-center rounded-full bg-forest/75 text-cream backdrop-blur"
                            >
                                <Icon path={icons.arrowLeft} className="h-4 w-4 rotate-90" />
                            </button>
                            <button
                                type="button"
                                onClick={nextReel}
                                aria-label="Next reel"
                                className="grid h-9 w-9 place-items-center rounded-full bg-forest/75 text-cream backdrop-blur"
                            >
                                <Icon path={icons.arrow} className="h-4 w-4 rotate-90" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Bottom-Left Reels Caption + Direct Action CTA */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-4 pr-16">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sage px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-cream uppercase">
                            {trStatus(current.status, lang)}
                        </span>
                        <span className="rounded-full bg-cream px-3 py-0.5 font-sans text-xs font-extrabold tabular-nums text-forest">
                            {trPrice(current.price, lang)}
                        </span>
                    </div>

                    <h3 className={`mt-2 font-bold leading-tight text-cream drop-shadow ${
                        lang === 'ta' ? 'font-sans text-xl' : 'font-display text-2xl'
                    }`}>
                        {trListing(current, lang).title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-sage-mist">
                        <Icon path={icons.pin} className="h-3.5 w-3.5 shrink-0" />
                        {trListing(current, lang).location}
                    </p>
                    <p className="mt-1 text-[11px] text-cream/80">
                        {current.beds > 0 ? `${current.beds} ${t.bhkUnit} · ` : ''}
                        {current.area?.toLocaleString('en-IN')} {t.sqftUnit} · {trFacing(current.facing || 'East', lang)} {t.facingSuffix}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onInspect(current);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-forest shadow-lg transition hover:bg-sage-mist"
                        >
                            {t.viewProperty}
                            <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onEnquire(current);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full border border-cream/35 bg-forest/70 px-4 py-2 text-xs font-bold text-cream backdrop-blur transition hover:bg-forest"
                        >
                            {t.bookVisitShort}
                        </button>
                    </div>
                </div>
            </div>

            {/* Desktop Prev/Next Reel Controls */}
            {list.length > 1 && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="hidden flex-col gap-3 sm:flex"
                >
                    <button
                        type="button"
                        onClick={prevReel}
                        aria-label="Previous property reel"
                        className="grid h-11 w-11 place-items-center rounded-full border border-sage/35 bg-forest/90 text-cream shadow-lg transition hover:bg-olive"
                    >
                        <Icon path={icons.arrowLeft} className="h-4 w-4 rotate-90" />
                    </button>
                    <button
                        type="button"
                        onClick={nextReel}
                        aria-label="Next property reel"
                        className="grid h-11 w-11 place-items-center rounded-full border border-sage/35 bg-forest/90 text-cream shadow-lg transition hover:bg-olive"
                    >
                        <Icon path={icons.arrow} className="h-4 w-4 rotate-90" />
                    </button>
                </div>
            )}
        </div>
    );
}

function WhatsAppLogo({ className = 'h-6 w-6' }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M12.04 2a9.9 9.9 0 0 0-8.58 14.84L2.2 21.8l5.1-1.23A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.18 8.18 0 0 1-4.18-1.15l-.3-.18-3.03.73.75-2.95-.2-.31a8.18 8.18 0 1 1 7.01 3.86Zm4.49-6.13c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.17.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.45-1.37-1.7-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.45-.59 1.66-1.17.2-.57.2-1.07.14-1.17-.06-.1-.23-.16-.47-.29Z" />
        </svg>
    );
}

function FloatingContactPopup({ lang, open, onToggle, onClose, onGoToForm, hidden }) {
    if (hidden) return null;
    const t = copy[lang];
    const waText = encodeURIComponent(
        lang === 'ta'
            ? 'வணக்கம், ஈரோடு சொத்து விவரம் மற்றும் நேரில் பார்க்க நேரம் அறிய விரும்புகிறேன்.'
            : 'Hi, I would like to enquire about a property in Erode and schedule a visit.',
    );

    return (
        <>
            {open && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-50 bg-[#241416]/45 backdrop-blur-[2px]"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="fixed bottom-22 right-4 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-[1.5rem] border border-[#e4d8ca] bg-[#faf7f2] p-5 text-[#241416] shadow-2xl sm:bottom-24 sm:right-6 sm:p-6"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="inline-block rounded-full border border-[#8c1d2b]/25 bg-[#fae8ea] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8c1d2b]">
                                    {t.contactPopupKicker}
                                </span>
                                <h3
                                    className={`mt-2 text-[#241416] ${
                                        lang === 'ta' ? 'text-lg font-bold leading-snug' : 'font-cond text-2xl font-bold uppercase leading-tight'
                                    }`}
                                >
                                    {t.contactPopupTitle}
                                </h3>
                                <p className={`mt-1 text-[#241416]/70 ${lang === 'ta' ? 'text-[11px] leading-relaxed' : 'text-xs'}`}>
                                    {t.contactPopupSub}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e4d8ca] bg-white text-[#241416] transition hover:border-[#8c1d2b] hover:text-[#8c1d2b]"
                            >
                                <Icon path={icons.close} className="h-3.5 w-3.5" />
                            </button>
                        </div>

                        <div className="mt-4">
                            <a
                                href={`https://wa.me/${BROKER_WA}?text=${waText}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={onClose}
                                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#8c1d2b] bg-[#8c1d2b] p-4 text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#b91c1c]"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#25D366] text-white shadow-sm">
                                        <WhatsAppLogo className="h-6 w-6" />
                                    </span>
                                    <div>
                                        <div className={`font-extrabold text-white ${lang === 'ta' ? 'text-xs' : 'text-sm'}`}>
                                            {t.waOptionTitle}
                                        </div>
                                        <div className="mt-0.5 font-sans text-xs font-bold tabular-nums text-[#fecaca]">
                                            {BROKER_PHONE}
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-white/85">{t.waOptionSub}</div>
                                    </div>
                                </div>
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#8c1d2b] transition group-hover:translate-x-0.5">
                                    <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                                </span>
                            </a>
                        </div>

                        <div className="mt-4 border-t border-[#e4d8ca] pt-3 text-center">
                            <button
                                type="button"
                                onClick={onGoToForm}
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8c1d2b] underline-offset-4 transition hover:underline"
                            >
                                {t.orFillForm} ↓
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={onToggle}
                aria-label={t.floatingContactBtn}
                className={`fixed bottom-5 right-4 z-50 grid h-14 w-14 place-items-center rounded-full border-2 border-white shadow-2xl transition hover:scale-105 active:scale-95 sm:bottom-6 sm:right-6 ${
                    open ? 'bg-[#8c1d2b] text-white' : 'bg-[#25D366] text-white'
                }`}
            >
                {open ? <Icon path={icons.close} className="h-6 w-6" /> : <WhatsAppLogo className="h-7 w-7" />}
            </button>
        </>
    );
}

/* ---------- app ---------- */

export default function App() {
    const [adminMode, setAdminMode] = useState(
        () => window.location.pathname === '/admin' || window.location.hash === '#admin',
    );
    const [propertiesScreen, setPropertiesScreen] = useState(
        () => window.location.pathname === '/properties' || window.location.hash === '#properties-screen',
    );
    const [lang, setLang] = useState('en');
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [interest, setInterest] = useState(null);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [tourProperty, setTourProperty] = useState(null);
    const [message, setMessage] = useState('');
    const [activeNav, setActiveNav] = useState(() =>
        window.location.pathname === '/properties' || window.location.hash === '#properties-screen'
            ? '#properties'
            : '#home',
    );
    const [savedIds, setSavedIds] = useState([]);
    const [mapLocality, setMapLocality] = useState('All');
    const [heroQuery, setHeroQuery] = useState('');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [showreelOpen, setShowreelOpen] = useState(false);
    const [contactModalOpen, setContactModalOpen] = useState(false);

    useEffect(() => {
        function syncFromLocation(list) {
            if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
                setAdminMode(true);
                setPropertiesScreen(false);
                setSelectedProperty(null);
                return;
            }
            setAdminMode(false);

            const match = window.location.hash.match(/^#listing\/(.+)$/);
            if (match) {
                const codeOrId = match[1];
                const found = list.find(
                    (p) => p.listing_code === codeOrId || String(p.id) === codeOrId,
                );
                setSelectedProperty(found || null);
                return;
            }
            setSelectedProperty(null);

            if (window.location.pathname === '/properties' || window.location.hash === '#properties-screen') {
                setPropertiesScreen(true);
                setActiveNav('#properties');
            } else {
                setPropertiesScreen(false);
            }
        }

        request('/projects')
            .then((list) => {
                setProjects(list);
                syncFromLocation(list);
            })
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        function onLocationChange() {
            if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
                setAdminMode(true);
                setPropertiesScreen(false);
                setSelectedProperty(null);
                return;
            }
            setAdminMode(false);

            const match = window.location.hash.match(/^#listing\/(.+)$/);
            if (match) {
                const codeOrId = match[1];
                const found = projects.find(
                    (p) => p.listing_code === codeOrId || String(p.id) === codeOrId,
                );
                setSelectedProperty(found || null);
                return;
            }
            setSelectedProperty(null);

            if (window.location.pathname === '/properties' || window.location.hash === '#properties-screen') {
                setPropertiesScreen(true);
                setActiveNav('#properties');
            } else {
                setPropertiesScreen(false);
                setActiveNav('#home');
            }
        }

        window.addEventListener('hashchange', onLocationChange);
        window.addEventListener('popstate', onLocationChange);
        return () => {
            window.removeEventListener('hashchange', onLocationChange);
            window.removeEventListener('popstate', onLocationChange);
        };
    }, [projects]);

    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', '#8c1d2b');
        }
    }, [selectedProperty, propertiesScreen, adminMode]);

    function handleOpenAdmin() {
        setAdminMode(true);
        setPropertiesScreen(false);
        setSelectedProperty(null);
        window.history.pushState(null, '', '/admin');
        window.scrollTo({ top: 0 });
    }

    function handleExitAdmin() {
        setAdminMode(false);
        setPropertiesScreen(false);
        setActiveNav('#home');
        window.history.pushState(null, '', '/');
        window.scrollTo({ top: 0 });
    }

    function handleToggleSave(id) {
        setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }

    function handleInspect(property) {
        setSelectedProperty(property);
        window.history.pushState(null, '', `#listing/${property.listing_code || property.id}`);
    }

    function handleBackFromDetail() {
        setSelectedProperty(null);
        if (propertiesScreen) {
            window.history.pushState(null, '', '/properties');
        } else {
            window.history.pushState(null, '', '/');
        }
    }

    function handleSelectLocalityFromMap(localityName) {
        setMapLocality(localityName || 'All');
        setSelectedProperty(null);
        setActiveNav('#properties');
        setPropertiesScreen(true);
        window.history.pushState(null, '', '/properties');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleNavigate(href) {
        if (href === '#contact') {
            setContactModalOpen(true);
            return;
        }
        setSelectedProperty(null);
        setActiveNav(href);
        if (href === '#properties') {
            setMapLocality('All');
            setPropertiesScreen(true);
            window.history.pushState(null, '', '/properties');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        setPropertiesScreen(false);
        if (window.location.pathname !== '/') {
            window.history.pushState(null, '', `/${href === '#home' ? '' : href}`);
        }
        setTimeout(() => {
            if (href === '#home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
            }
        }, 40);
    }

    function handleGoToContactForm() {
        setContactModalOpen(false);
        setSelectedProperty(null);
        setPropertiesScreen(false);
        setActiveNav('#contact');
        if (window.location.pathname !== '/') {
            window.history.pushState(null, '', '/#contact');
        }
        setTimeout(() => {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
    }

    function handleHeroSearch(queryValue) {
        setHeroQuery(queryValue || '');
        setSelectedProperty(null);
        setTimeout(() => {
            document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
    }

    function handleHeroOpenFilters() {
        setMobileFiltersOpen(true);
        setSelectedProperty(null);
        setTimeout(() => {
            document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
    }

    function handleOpenTour(property) {
        setTourProperty(property || null);
        setShowreelOpen(true);
    }

    function handleEnquire(property) {
        setSelectedProperty(null);
        setInterest(property);
        setMessage(
            `Hi, I am interested in ${property.listing_code ? `[${property.listing_code}] ` : ''}${property.title} (${property.location}, ${property.price}). Please share details and a site visit slot.`,
        );
        setActiveNav('#contact');
        setTimeout(() => {
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
    }

    if (adminMode) {
        return (
            <AdminPanel
                projects={projects}
                onProjectsChange={setProjects}
                onExit={handleExitAdmin}
            />
        );
    }

    return (
        <>
            {selectedProperty ? (
                <PropertyDetailView
                    lang={lang}
                    setLang={setLang}
                    property={selectedProperty}
                    allProjects={projects}
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    onBack={handleBackFromDetail}
                    onInspect={handleInspect}
                    onOpenTour={handleOpenTour}
                    onNavigate={handleNavigate}
                    onOpenAdmin={handleOpenAdmin}
                />
            ) : propertiesScreen ? (
                <div className="min-h-screen w-full overflow-x-hidden bg-[#faf7f2] text-[#241416]">
                    <DemoNoticeBanner lang={lang} />
                    <div className="border-b border-[#e4d8ca] bg-[#faf7f2]">
                        <Header
                            lang={lang}
                            setLang={setLang}
                            activeNav="#properties"
                            onNavigate={handleNavigate}
                            onOpenSearch={() => setSearchOpen(true)}
                        />
                    </div>
                    <Properties
                        standalone
                        lang={lang}
                        projects={projects}
                        loading={loading}
                        error={error}
                        savedIds={savedIds}
                        onToggleSave={handleToggleSave}
                        onInspect={handleInspect}
                        onOpenTour={handleOpenTour}
                        initialLocality={mapLocality}
                        initialQuery={heroQuery}
                    />
                    <Footer lang={lang} onNavigate={handleNavigate} onOpenAdmin={handleOpenAdmin} />
                </div>
            ) : (
                <>
                    <Hero
                        lang={lang}
                        setLang={setLang}
                        activeNav={activeNav}
                        onNavigate={handleNavigate}
                        onOpenSearch={() => setSearchOpen(true)}
                        onOpenShowreel={() => handleOpenTour(null)}
                        onHeroSearch={handleHeroSearch}
                        onHeroOpenFilters={handleHeroOpenFilters}
                    />
                    <Properties
                        lang={lang}
                        projects={projects}
                        loading={loading}
                        error={error}
                        savedIds={savedIds}
                        onToggleSave={handleToggleSave}
                        onInspect={handleInspect}
                        onOpenTour={handleOpenTour}
                        initialQuery={heroQuery}
                        mobileFiltersOpen={mobileFiltersOpen}
                        setMobileFiltersOpen={setMobileFiltersOpen}
                    />
                    <ErodeMapSection
                        lang={lang}
                        projects={projects}
                        onSelectLocality={handleSelectLocalityFromMap}
                    />
                    <About lang={lang} />
                    <Contact lang={lang} interest={interest} message={message} setMessage={setMessage} />
                    <Footer lang={lang} onNavigate={handleNavigate} onOpenAdmin={handleOpenAdmin} />
                </>
            )}

            <SearchModal
                lang={lang}
                open={searchOpen}
                onClose={() => setSearchOpen(false)}
                projects={projects}
                onSelect={handleInspect}
            />
            <ShowreelModal
                lang={lang}
                open={showreelOpen}
                onClose={() => setShowreelOpen(false)}
                projects={projects}
                initialProperty={tourProperty}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onInspect={handleInspect}
                onEnquire={handleEnquire}
            />
            <FloatingContactPopup
                lang={lang}
                open={contactModalOpen}
                onToggle={() => setContactModalOpen((v) => !v)}
                onClose={() => setContactModalOpen(false)}
                onGoToForm={handleGoToContactForm}
                hidden={searchOpen || showreelOpen}
            />
        </>
    );
}
