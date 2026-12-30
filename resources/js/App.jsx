import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import AdminPanel from './AdminPanel';
import {
    budgetRanges,
    copy,
    trApproval,
    trFacing,
    trListing,
    trLocality,
    trPrice,
    trStatus,
    trType,
} from './i18n';

const API = '/api';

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
};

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
            <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-3.5 sm:px-6">
                <a
                    href="#home"
                    onClick={(e) => handleLinkClick(e, '#home')}
                    className="flex items-center gap-3 text-forest"
                >
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-forest/15 bg-cream/85 font-display text-xl font-semibold tracking-tight text-forest shadow-sm backdrop-blur">
                        AE
                    </span>
                    <span className="hidden leading-tight sm:block">
                        <span className="block text-xs font-semibold tracking-[0.26em] text-forest uppercase">
                            Aurelia Estates
                        </span>
                        <span className={`block font-medium text-olive ${lang === 'ta' ? 'text-[9px] tracking-normal' : 'text-[10px] tracking-wider'}`}>
                            {t.brandSub}
                        </span>
                    </span>
                </a>

                <nav className="hidden items-center gap-1 rounded-full border border-forest/10 bg-cream/78 p-1.5 shadow-sm backdrop-blur-md lg:flex">
                    {t.nav.map((link) => {
                        const isActive = activeNav === link.href;
                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(e) => handleLinkClick(e, link.href)}
                                className={`rounded-full font-semibold transition ${
                                    lang === 'ta' ? 'px-3.5 py-1.5 text-[11px] tracking-normal' : 'px-5 py-2 text-xs tracking-wide'
                                } ${
                                    isActive
                                        ? 'bg-forest text-cream shadow-sm'
                                        : 'text-forest/75 hover:bg-beige/70 hover:text-forest'
                                }`}
                            >
                                {link.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-full border border-forest/15 bg-cream/85 p-0.5 text-[11px] font-bold shadow-sm backdrop-blur-md">
                        <button
                            type="button"
                            onClick={() => setLang('en')}
                            className={`rounded-full px-2.5 py-1 transition ${
                                lang === 'en' ? 'bg-forest text-cream' : 'text-forest/70 hover:text-forest'
                            }`}
                        >
                            EN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLang('ta')}
                            className={`rounded-full px-2.5 py-1 transition ${
                                lang === 'ta' ? 'bg-forest text-cream' : 'text-forest/70 hover:text-forest'
                            }`}
                        >
                            தமிழ்
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenSearch}
                        aria-label="Search listed properties"
                        className="grid h-10 w-10 place-items-center rounded-full border border-forest/10 bg-cream/80 text-forest shadow-sm backdrop-blur-md transition hover:bg-beige"
                    >
                        <Icon path={icons.search} className="h-4 w-4" />
                    </button>

                    <a
                        href="#contact"
                        onClick={(e) => handleLinkClick(e, '#contact')}
                        className={`group hidden items-center gap-2.5 rounded-full bg-forest py-1.5 pl-4 pr-1.5 font-semibold text-cream shadow-md transition hover:bg-forest-soft sm:inline-flex ${
                            lang === 'ta' ? 'text-[11px] tracking-normal' : 'text-xs tracking-wide'
                        }`}
                    >
                        {t.ctaBtn}
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-cream text-forest transition group-hover:translate-x-0.5">
                            <Icon path={icons.arrow} className="h-3.5 w-3.5" />
                        </span>
                    </a>

                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-label="Menu"
                        className="grid h-10 w-10 place-items-center rounded-full border border-forest/15 bg-cream/85 text-forest backdrop-blur-md lg:hidden"
                    >
                        <span className="space-y-1.5">
                            <span className="block h-0.5 w-5 bg-forest" />
                            <span className="block h-0.5 w-5 bg-forest" />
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
                            className={`absolute inset-0 bg-forest/50 backdrop-blur-sm transition-opacity duration-300 ${
                                open ? 'opacity-100' : 'opacity-0'
                            }`}
                        />

                        <aside
                            className={`relative ml-auto flex h-full w-72 max-w-[82vw] flex-col justify-between border-l border-beige-deep bg-cream p-5 text-forest shadow-2xl transition-transform duration-300 ease-out ${
                                open ? 'translate-x-0' : 'translate-x-full'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between border-b border-beige-deep pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <span className="grid h-9 w-9 place-items-center rounded-xl border border-forest/15 bg-white font-display text-lg font-semibold text-forest shadow-sm">
                                            AE
                                        </span>
                                        <div className="leading-tight">
                                            <span className="block text-[11px] font-semibold tracking-[0.22em] text-forest uppercase">
                                                Aurelia Estates
                                            </span>
                                            <span className="block text-[9px] font-medium text-olive">
                                                {t.brandSub}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        aria-label="Close navigation menu"
                                        className="grid h-9 w-9 place-items-center rounded-full border border-beige-deep bg-white text-forest transition hover:bg-beige"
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
                                                        ? 'bg-forest text-cream shadow-sm'
                                                        : 'text-forest/85 hover:bg-beige'
                                                }`}
                                            >
                                                <span>{link.label}</span>
                                                <Icon
                                                    path={icons.arrow}
                                                    className={`h-3.5 w-3.5 ${
                                                        isActive ? 'text-sage-mist' : 'text-olive/60'
                                                    }`}
                                                />
                                            </a>
                                        );
                                    })}
                                </nav>
                            </div>

                            <div className="space-y-3 border-t border-beige-deep pt-4">
                                <div className="flex items-center justify-between rounded-2xl bg-beige/65 p-1.5 text-xs font-bold">
                                    <button
                                        type="button"
                                        onClick={() => setLang('en')}
                                        className={`flex-1 rounded-xl py-2 transition ${
                                            lang === 'en'
                                                ? 'bg-forest text-cream shadow-sm'
                                                : 'text-forest/75 hover:text-forest'
                                        }`}
                                    >
                                        English
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLang('ta')}
                                        className={`flex-1 rounded-xl py-2 transition ${
                                            lang === 'ta'
                                                ? 'bg-forest text-cream shadow-sm'
                                                : 'text-forest/75 hover:text-forest'
                                        }`}
                                    >
                                        தமிழ்
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => handleLinkClick(e, '#contact')}
                                    className="flex w-full items-center justify-between rounded-2xl bg-forest px-4 py-3 text-xs font-semibold text-cream shadow-md transition hover:bg-forest-soft"
                                >
                                    <span>{t.ctaBtn}</span>
                                    <span className="grid h-7 w-7 place-items-center rounded-full bg-cream text-forest">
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
    projects,
    onInspect,
    activeNav,
    onNavigate,
    onOpenSearch,
    onOpenShowreel,
}) {
    const [slideIndex, setSlideIndex] = useState(0);
    const t = copy[lang];

    const total = projects.length;
    const rawCurrent = total > 0 ? projects[slideIndex % total] : null;
    const current = rawCurrent ? trListing(rawCurrent, lang) : null;

    const stats = [
        { value: `${total || 8}`, label: t.statLabels[0], icon: icons.building },
        { value: '100%', label: t.statLabels[1], icon: icons.users },
        { value: t.statClearValue, label: t.statLabels[2], icon: icons.shield },
    ];

    function prevSlide() {
        if (!total) return;
        setSlideIndex((i) => (i - 1 + total) % total);
    }

    function nextSlide() {
        if (!total) return;
        setSlideIndex((i) => (i + 1) % total);
    }

    return (
        <section id="home" className="relative flex min-h-[560px] flex-col overflow-hidden bg-cream text-forest lg:min-h-[620px]">
            <div className="pointer-events-none absolute inset-0">
                <img
                    src="/images/hero.png"
                    alt="Modern glass and concrete cliffside villa surrounded by greenery"
                    className="h-full w-full -scale-x-100 object-cover object-center brightness-105 saturate-[0.82]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#f7f4ec]/95 via-[#eae3d2]/74 to-[#dfe6d5]/15" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#f7f4ec]/55 via-transparent to-[#eae3d2]/60" />
            </div>

            <Header
                lang={lang}
                setLang={setLang}
                activeNav={activeNav}
                onNavigate={onNavigate}
                onOpenSearch={onOpenSearch}
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 flex-col justify-between px-4 pb-10 pt-2 sm:px-6 lg:pt-4">
                <div className="flex items-center gap-6">
                    <div className="flex flex-1 items-start justify-between gap-6 py-2 lg:py-4">
                        <div className="max-w-xl">
                            <p className={`flex flex-wrap items-center gap-2 font-semibold text-olive uppercase ${
                                lang === 'ta' ? 'text-[9px] tracking-[0.1em]' : 'text-[10px] tracking-[0.28em]'
                            }`}>
                                <span>{t.kicker[0]}</span>
                                <span className="h-px w-3.5 bg-olive/40" />
                                <span>{t.kicker[1]}</span>
                                <span className="h-px w-3.5 bg-olive/40" />
                                <span>{t.kicker[2]}</span>
                            </p>

                            <h1
                                className={`mt-3 tracking-tight text-forest ${
                                    lang === 'ta'
                                        ? 'font-sans text-2xl font-bold leading-[1.2] sm:text-3xl lg:text-4xl'
                                        : 'font-display text-4xl font-bold leading-[0.95] sm:text-5xl lg:text-[4rem] xl:text-[4.4rem]'
                                }`}
                            >
                                {t.heroTitleTop}
                                <br />
                                {t.heroTitleBottom}{' '}
                                <span className="text-olive">{t.heroTitleAccent}</span>
                            </h1>

                            <p className={`mt-3.5 max-w-md leading-relaxed text-forest/75 ${
                                lang === 'ta' ? 'text-xs' : 'text-xs sm:text-sm'
                            }`}>
                                {t.heroDesc}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => onNavigate('#properties')}
                                    className="group inline-flex items-center gap-2.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream shadow-md transition hover:bg-forest-soft"
                                >
                                    {t.exploreBtn}
                                    <Icon
                                        path={icons.arrow}
                                        className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                                    />
                                </button>

                                <button
                                    type="button"
                                    onClick={onOpenShowreel}
                                    className="inline-flex items-center gap-2.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-forest transition hover:bg-cream/60"
                                >
                                    <span className="grid h-8 w-8 place-items-center rounded-full border border-forest/25 bg-cream/85 text-forest shadow-sm backdrop-blur">
                                        <Icon path={icons.play} className="ml-0.5 h-3 w-3" fill="currentColor" />
                                    </span>
                                    {t.showreelBtn}
                                </button>
                            </div>
                        </div>

                        {/* Right-side Botanical Leaf Decoration + Trust Highlights */}
                        <div className="relative hidden items-center gap-3 rounded-2xl border border-beige-deep/85 bg-cream/82 px-4 py-3.5 shadow-lg backdrop-blur-md md:flex">
                            <div
                                className={`flex flex-col items-end gap-1.5 border-r border-olive/30 pr-3 text-right font-bold text-forest uppercase ${
                                    lang === 'ta' ? 'text-[10px] tracking-normal' : 'text-[10px] tracking-[0.22em]'
                                }`}
                            >
                                {t.rightTags.map((tag) => (
                                    <span key={tag}>{tag}</span>
                                ))}
                            </div>

                            <svg
                                viewBox="0 0 44 88"
                                fill="none"
                                aria-hidden="true"
                                className="h-20 w-10 shrink-0 text-olive"
                            >
                                <path
                                    d="M22 82C22 58 24 34 32 10"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M26 24C16 20 10 12 10 6c6 0 14 6 16 18Z"
                                    fill="#7a8f6f"
                                    fillOpacity="0.85"
                                />
                                <path
                                    d="M28 36c9-4 14-12 14-18-6 0-13 6-14 18Z"
                                    fill="#4b6047"
                                    fillOpacity="0.9"
                                />
                                <path
                                    d="M24 49C13 46 6 38 6 31c7 0 15 7 18 18Z"
                                    fill="#7a8f6f"
                                    fillOpacity="0.75"
                                />
                                <path
                                    d="M24 62c9-3 15-10 15-16-7 0-13 5-15 16Z"
                                    fill="#dfe6d5"
                                    stroke="#4b6047"
                                    strokeWidth="1.2"
                                />
                                <path
                                    d="M22 72c-8-2-13-8-13-13 6 0 11 4 13 13Z"
                                    fill="#4b6047"
                                    fillOpacity="0.8"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Compact Bottom Bento Row */}
                <div className="mt-7 grid gap-3 lg:grid-cols-[1.25fr_1.1fr_0.75fr] lg:items-end">
                    {/* 1. Featured Listed Property Carousel */}
                    <div className="flex flex-col gap-3 rounded-2xl border border-beige-deep/90 bg-cream/92 p-3 text-forest shadow-lg backdrop-blur-md sm:flex-row sm:items-stretch">
                        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl sm:h-auto sm:w-32">
                            <img
                                src={current ? current.image : '/images/cliff-villa.png'}
                                alt={current ? current.title : 'Featured property'}
                                className="h-full w-full object-cover transition duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-forest/40" />
                            <span className="absolute left-2.5 top-2.5 text-[9px] font-bold tracking-[0.18em] text-cream uppercase">
                                {current?.listing_code || 'AE-101'}
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between py-0.5">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[9px] font-semibold tracking-[0.14em] text-sage uppercase">
                                        {current
                                            ? `${trType(current.type, lang)} · ${trLocality(current.locality || 'Erode', lang)}`
                                            : trType('Villa', lang)}
                                    </span>
                                    <span className="text-[11px] font-semibold tabular-nums text-forest/60">
                                        {total > 0
                                            ? `${String((slideIndex % total) + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
                                            : '01 / 08'}
                                    </span>
                                </div>

                                <h3 className="mt-1 font-display text-lg font-bold leading-tight text-forest">
                                    {current ? current.title : 'The Horizon Villa'}
                                </h3>
                                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-forest/65">
                                    {current ? current.description : t.heroDesc}
                                </p>

                                {current && (
                                    <button
                                        type="button"
                                        onClick={() => onInspect(rawCurrent)}
                                        className="mt-2 inline-flex items-center gap-1 font-sans text-[11px] font-bold tabular-nums text-olive transition hover:text-forest"
                                    >
                                        {trPrice(current.price, lang)}
                                        <Icon path={icons.arrow} className="h-3 w-3" />
                                    </button>
                                )}
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1">
                                    {(total > 0 ? projects.slice(0, 6) : [0, 1, 2, 3]).map((_, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            aria-label={`Show listed property ${idx + 1}`}
                                            onClick={() => setSlideIndex(idx)}
                                            className={`h-1 rounded-full transition-all ${
                                                idx === (total > 0 ? slideIndex % Math.min(total, 6) : 0)
                                                    ? 'w-4 bg-forest'
                                                    : 'w-1.5 bg-forest/20 hover:bg-forest/40'
                                            }`}
                                        />
                                    ))}
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={prevSlide}
                                        aria-label="Previous listing"
                                        className="grid h-7 w-7 place-items-center rounded-full border border-forest/15 bg-beige/70 text-forest transition hover:bg-beige"
                                    >
                                        <Icon path={icons.arrowLeft} className="h-3 w-3" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextSlide}
                                        aria-label="Next listing"
                                        className="grid h-7 w-7 place-items-center rounded-full bg-forest text-cream transition hover:bg-forest-soft"
                                    >
                                        <Icon path={icons.arrow} className="h-3 w-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. Stats Frosted Beige-Sage Card */}
                    <div className="grid grid-cols-3 divide-x divide-forest/10 rounded-2xl border border-sage/25 bg-beige/82 px-2 py-4 text-forest shadow-lg backdrop-blur-md">
                        {stats.map((s) => (
                            <div key={s.label} className="flex flex-col items-center px-1.5 text-center">
                                <Icon path={s.icon} className="mb-1.5 h-3.5 w-3.5 text-olive" />
                                <div className="font-sans text-2xl font-extrabold leading-none tabular-nums text-forest sm:text-3xl">
                                    {s.value}
                                </div>
                                <div className="mt-1.5 text-[10px] font-medium leading-snug text-forest/65">
                                    {s.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 3. Deep Forest-Green Direct Consultation Card */}
                    <div className="flex flex-col justify-between rounded-2xl border border-sage/25 bg-forest/95 p-4 text-cream shadow-lg backdrop-blur-md">
                        <div className="flex items-start justify-between gap-2">
                            <img
                                src="/images/garden-villa.png"
                                alt="Personal property visit"
                                className="h-9 w-9 rounded-full border border-sage/40 object-cover"
                            />
                            <a
                                href="#contact"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onNavigate('#contact');
                                }}
                                aria-label="Book a private site visit"
                                className="grid h-8 w-8 place-items-center rounded-full bg-cream text-forest transition hover:-translate-y-0.5 hover:bg-sage-mist"
                            >
                                <Icon path={icons.arrow} className="h-3.5 w-3.5 -rotate-45" />
                            </a>
                        </div>

                        <div className="mt-3">
                            <h3 className="font-display text-lg font-bold leading-tight text-cream">
                                {t.consultTitleTop}
                                <br />
                                {t.consultTitleBottom}
                            </h3>
                            <p className="mt-1 text-[11px] leading-relaxed text-cream/70">
                                {t.consultSub}
                            </p>
                        </div>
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
    return `https://wa.me/919000000000?text=${text}`;
}

function getPropertyPhotos(property) {
    if (!property) return ['/images/cliff-villa.png'];
    const raw = Array.isArray(property.gallery) && property.gallery.length > 0 ? property.gallery : [];
    const merged = [property.image, ...raw].filter(Boolean);
    return Array.from(new Set(merged));
}

function PropertyCard({ lang, property, saved, onToggleSave, onInspect, onOpenTour }) {
    const t = copy[lang];
    const display = trListing(property, lang);
    const isLand = property.type === 'DTCP Plot' || property.type === 'Farmland';
    const perSqft = formatPricePerSqft(property, lang);
    const photos = getPropertyPhotos(property);

    return (
        <article
            onClick={() => onInspect(property)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-beige-deep bg-cream-soft shadow-sm transition hover:-translate-y-0.5 hover:border-sage/50 hover:shadow-lg"
        >
            <div className="relative overflow-hidden">
                <img
                    src={property.image}
                    alt={display.title}
                    className="h-32 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-36"
                />

                <div className="absolute left-2 top-2 flex items-center gap-1">
                    <span className="rounded-full bg-forest/90 px-2 py-0.5 text-[9px] font-bold tracking-wide text-cream uppercase backdrop-blur">
                        {trStatus(property.status, lang)}
                    </span>
                    <span className="rounded-full bg-cream/95 px-2 py-0.5 font-sans text-[9px] font-extrabold tabular-nums text-forest shadow-sm backdrop-blur">
                        {t.idPrefix}: {property.listing_code || `AE-${property.id}`}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onOpenTour(property);
                    }}
                    className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-forest/80 px-2 py-0.5 text-[10px] font-bold text-cream backdrop-blur transition hover:bg-forest"
                >
                    <Icon path={icons.play} className="h-2.5 w-2.5 text-sage-mist" fill="currentColor" />
                    {t.tourPill}
                </button>

                {photos.length > 1 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-cream/92 px-2 py-0.5 text-[9px] font-bold text-forest backdrop-blur">
                        {photos.length} {t.photosLabel}
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                <p className="flex items-center gap-1 text-[11px] font-semibold text-olive">
                    <Icon path={icons.pin} className="h-3 w-3 shrink-0" />
                    <span className="truncate">{display.location}</span>
                </p>

                <h3 className="mt-1 line-clamp-1 font-display text-base font-bold leading-snug text-forest transition group-hover:text-olive sm:text-lg">
                    {display.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-forest/75">
                    {!isLand && property.beds > 0 && (
                        <span>
                            {property.beds} {t.bhkUnit}
                        </span>
                    )}
                    <span>
                        {property.area.toLocaleString('en-IN')} {t.sfShort}
                    </span>
                    {property.facing && <span>· {trFacing(property.facing, lang)}</span>}
                </div>

                <p className="mt-1 truncate text-[10px] font-semibold text-forest/65">
                    {perSqft ? perSqft : trType(property.type, lang)}
                </p>

                <div className="my-2.5 border-t border-dashed border-beige-deep" />

                <div className="mt-auto flex items-center justify-between gap-2">
                    <a
                        href={buildWhatsAppUrl(property)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="WhatsApp about this listing"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-cream transition hover:bg-forest-soft"
                    >
                        <Icon path={icons.chat} className="h-3.5 w-3.5" />
                    </a>

                    <span className="truncate rounded-full bg-sage-mist px-2.5 py-1 font-sans text-sm font-extrabold leading-none tabular-nums tracking-tight text-forest sm:text-[15px]">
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
}) {
    const [tabFilter, setTabFilter] = useState('All');
    const [typeFilter, setTypeFilter] = useState('All');
    const [localityFilter, setLocalityFilter] = useState(initialLocality);
    const [budgetFilter, setBudgetFilter] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);
    const resultsRef = useRef(null);
    const PER_PAGE = 8;

    useEffect(() => {
        setLocalityFilter(initialLocality || 'All');
    }, [initialLocality]);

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
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <section id="properties" className={`w-full bg-white pb-14 lg:pb-16 ${standalone ? 'pt-6' : 'pt-6'}`}>
            <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
            {/* Compact Search Card */}
            <form
                onSubmit={handleFormSubmit}
                className={`relative z-20 mx-auto max-w-4xl overflow-hidden rounded-2xl border border-beige-deep bg-cream shadow-lg ${
                    standalone ? 'mt-0' : '-mt-8'
                }`}
            >
                <div className="home-pattern-bar" />

                <div className="p-3.5 sm:p-4">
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
                                        className={`rounded-full px-3 py-1.5 font-semibold transition ${
                                            lang === 'ta' ? 'text-[10px]' : 'text-[11px]'
                                        } ${
                                            isActive
                                                ? 'bg-forest text-cream shadow-sm'
                                                : 'text-forest/75 hover:bg-beige/70 hover:text-forest'
                                        }`}
                                    >
                                        {lang === 'ta' ? tab.ta : tab.en}
                                        {tab.id === 'Saved' && savedIds.length > 0 ? ` (${savedIds.length})` : ''}
                                    </button>
                                );
                            })}
                        </div>

                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-forest/65">
                            <Icon path={icons.shield} className="h-3.5 w-3.5 text-olive" />
                            {t.trustBanner}
                        </p>
                    </div>

                    {/* Row 2: 3 Structured Filter Boxes + Search Button */}
                    <div className="mt-4 grid gap-2.5 lg:grid-cols-[1fr_1fr_1fr_auto]">
                        <label className="flex items-center gap-2.5 rounded-xl border border-beige-deep bg-cream-soft px-3 py-2 transition focus-within:border-olive">
                            <Icon path={icons.pin} className="h-4 w-4 shrink-0 text-olive" />
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-forest/50 uppercase">
                                    {t.localityLabel}
                                </span>
                                <select
                                    value={localityFilter}
                                    onChange={(e) => setLocalityFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-forest outline-none"
                                >
                                    {localityOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt === 'All' ? t.allDistrict : trLocality(opt, lang)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </label>

                        <label className="flex items-center gap-2.5 rounded-xl border border-beige-deep bg-cream-soft px-3 py-2 transition focus-within:border-olive">
                            <Icon path={icons.home} className="h-4 w-4 shrink-0 text-olive" />
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-forest/50 uppercase">
                                    {t.typeLabel}
                                </span>
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-forest outline-none"
                                >
                                    {typeOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt === 'All' ? t.anyType : trType(opt, lang)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </label>

                        <label className="flex items-center gap-2.5 rounded-xl border border-beige-deep bg-cream-soft px-3 py-2 transition focus-within:border-olive">
                            <span className="grid h-4 w-4 shrink-0 place-items-center text-sm font-bold text-olive">
                                ₹
                            </span>
                            <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold tracking-[0.14em] text-forest/50 uppercase">
                                    {t.budgetLabel}
                                </span>
                                <select
                                    value={budgetFilter}
                                    onChange={(e) => setBudgetFilter(e.target.value)}
                                    className="w-full bg-transparent text-xs font-semibold text-forest outline-none"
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
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-5 py-2.5 text-xs font-semibold text-cream shadow-sm transition hover:bg-forest-soft"
                        >
                            <Icon path={icons.search} className="h-3.5 w-3.5" />
                            {t.searchBtn}
                        </button>
                    </div>

                    {/* Dashed Separator */}
                    <div className="my-3.5 border-t border-dashed border-beige-deep" />

                    {/* Row 3: Natural-Language English / Tamil / Tanglish Search */}
                    <div>
                        <p className="text-[9px] font-bold tracking-[0.12em] text-forest/55 uppercase">
                            {t.naturalPrompt}
                        </p>

                        <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-beige-deep bg-cream-soft p-1 pl-3 transition focus-within:border-olive">
                            <Icon path={icons.search} className="h-3.5 w-3.5 shrink-0 text-forest/45" />
                            <input
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder={t.naturalPlaceholder}
                                className="w-full bg-transparent py-1.5 text-xs text-forest outline-none placeholder:text-forest/40"
                            />
                            {searchText && (
                                <button
                                    type="button"
                                    onClick={() => setSearchText('')}
                                    aria-label="Clear search"
                                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-forest/50 hover:bg-beige hover:text-forest"
                                >
                                    <Icon path={icons.close} className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <button
                                type="submit"
                                className="shrink-0 rounded-lg bg-sage px-4 py-1.5 text-[11px] font-bold text-cream transition hover:bg-olive"
                            >
                                {t.searchBtn}
                            </button>
                        </div>
                    </div>

                    {/* Row 4: Popular Quick Chips */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-medium text-forest/55">{t.popularLabel}</span>
                        <button
                            type="button"
                            onClick={() => applyPreset({ q: 'East' })}
                            className="rounded-full border border-beige-deep bg-beige/65 px-2.5 py-1 font-medium text-forest/80 transition hover:bg-beige"
                        >
                            {t.popularEast}
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset({ locality: 'Moolapalayam' })}
                            className="rounded-full border border-beige-deep bg-beige/65 px-2.5 py-1 font-medium text-forest/80 transition hover:bg-beige"
                        >
                            {t.popularMoolapalayam}
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset({ type: 'Farmland' })}
                            className="rounded-full border border-beige-deep bg-beige/65 px-2.5 py-1 font-medium text-forest/80 transition hover:bg-beige"
                        >
                            {t.popularFarm}
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset({ tab: 'Lease / Othi' })}
                            className="rounded-full border border-beige-deep bg-beige/65 px-2.5 py-1 font-medium text-forest/80 transition hover:bg-beige"
                        >
                            {t.popularOthi}
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="rounded-full bg-forest px-2.5 py-1 font-semibold text-cream transition hover:bg-forest-soft"
                        >
                            {t.showAll}
                        </button>
                    </div>
                </div>
            </form>

            {/* Section Heading (No Count) */}
            <div ref={resultsRef} className="mt-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                    <p className={`font-bold text-olive uppercase ${
                        lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                    }`}>
                        {t.propertiesKicker}
                    </p>
                    <h2 className={`mt-2 text-forest ${
                        lang === 'ta'
                            ? 'font-sans text-xl font-bold leading-[1.2] sm:text-2xl'
                            : 'font-display text-3xl font-bold leading-none sm:text-4xl'
                    }`}>
                        {t.propertiesTitle}{' '}
                        <span className={lang === 'ta' ? 'text-olive' : 'italic text-olive'}>
                            {t.propertiesAccent}
                        </span>
                    </h2>
                </div>
            </div>

            {loading && <p className="mt-10 text-forest/60">{t.loadingText}</p>}
            {error && (
                <p className="mt-10 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {!loading && !error && visible.length === 0 && (
                <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[24px] border border-beige-deep bg-beige/40 p-6 sm:flex-row sm:items-center">
                    <p className="text-sm text-forest/75">{t.emptyText}</p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream"
                    >
                        {t.showAll}
                    </button>
                </div>
            )}

            {!loading && !error && visible.length > 0 && (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                        {paged.map((property) => (
                            <PropertyCard
                                key={property.id}
                                lang={lang}
                                property={property}
                                saved={savedIds.includes(property.id)}
                                onToggleSave={onToggleSave}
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
                            className="inline-flex items-center gap-1.5 rounded-full border border-beige-deep bg-cream-soft px-4 py-2 text-xs font-bold text-forest transition hover:bg-beige disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            <Icon path={icons.arrowLeft} className="h-3.5 w-3.5" />
                            {t.prevBtn}
                        </button>
                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => goToPage(currentPage + 1)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-cream transition hover:bg-forest-soft disabled:cursor-not-allowed disabled:opacity-45"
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
        <section id="map" className="bg-cream py-12 lg:py-16">
            <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                        <p
                            className={`font-bold text-olive uppercase ${
                                lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                            }`}
                        >
                            {t.mapKicker}
                        </p>
                        <h2
                            className={`mt-2 text-forest ${
                                lang === 'ta'
                                    ? 'font-sans text-xl font-bold leading-[1.2] sm:text-2xl'
                                    : 'font-display text-3xl font-bold leading-none sm:text-4xl'
                            }`}
                        >
                            {t.mapTitle}{' '}
                            <span className={lang === 'ta' ? 'text-olive' : 'italic text-olive'}>
                                {t.mapAccent}
                            </span>
                        </h2>
                    </div>
                    <p className="max-w-md text-xs leading-relaxed text-forest/70 sm:text-sm">
                        {t.mapSub}
                    </p>
                </div>

                <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
                    {/* Left: Custom Designed Architectural Map of Erode */}
                    <div className="relative h-[320px] overflow-hidden rounded-3xl border border-beige-deep bg-[#eef3e8] shadow-md sm:h-[370px]">
                        {/* Custom SVG Roads, Cauvery River & Topographic Rings */}
                        <svg
                            viewBox="0 0 600 380"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full"
                        >
                            <rect width="600" height="380" fill="#eef3e8" />
                            {/* Topographic sage rings */}
                            <circle cx="290" cy="185" r="155" fill="none" stroke="#dce5d2" strokeWidth="1.5" strokeDasharray="5 5" />
                            <circle cx="290" cy="185" r="95" fill="none" stroke="#d5e0ca" strokeWidth="1.5" />
                            {/* Cauvery River Ribbon */}
                            <path
                                d="M465 -10 C425 70, 470 140, 445 215 C425 275, 480 325, 515 390"
                                fill="none"
                                stroke="#bfd6cc"
                                strokeWidth="18"
                                strokeLinecap="round"
                            />
                            <path
                                d="M465 -10 C425 70, 470 140, 445 215 C425 275, 480 325, 515 390"
                                fill="none"
                                stroke="#d9eae2"
                                strokeWidth="6"
                                strokeLinecap="round"
                            />
                            {/* Key Highway & Ring Road Corridors */}
                            <path d="M50 285 L220 175 L340 175 L460 65" fill="none" stroke="#d8cfb9" strokeWidth="6" strokeLinecap="round" />
                            <path d="M190 40 L215 175 L300 275 L475 305" fill="none" stroke="#e4dcc9" strokeWidth="4.5" strokeLinecap="round" />
                            <path d="M120 165 Q280 95 430 165" fill="none" stroke="#d8cfb9" strokeWidth="3" strokeDasharray="6 4" />
                        </svg>

                        {/* Compass & River Labels */}
                        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-beige-deep bg-cream/90 px-3 py-1 text-[10px] font-bold tracking-wider text-forest uppercase backdrop-blur">
                            Erode · Kongu Corridor
                        </div>
                        <div className="pointer-events-none absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-beige-deep bg-cream/90 text-[10px] font-extrabold text-olive">
                            N
                        </div>
                        <span className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-white/75 px-2.5 py-0.5 text-[10px] font-semibold text-olive">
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
                                            ? 'z-20 scale-105 border-cream bg-forest text-cream ring-4 ring-sage/35'
                                            : 'z-10 border-beige-deep bg-cream/95 text-forest hover:bg-sage-mist'
                                    }`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            isActive ? 'bg-sage-mist' : 'bg-olive'
                                        }`}
                                    />
                                    <span>{trLocality(loc.name, lang)}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 font-sans text-[10px] font-extrabold tabular-nums ${
                                            isActive ? 'bg-sage text-cream' : 'bg-sage-mist text-forest'
                                        }`}
                                    >
                                        {loc.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Right: Location List with Listing Counts */}
                    <div className="flex flex-col justify-between rounded-3xl border border-beige-deep bg-cream-soft p-4 shadow-md sm:p-5">
                        <div>
                            <div className="flex items-center justify-between border-b border-beige-deep pb-3">
                                <span className="text-xs font-bold tracking-wider text-olive uppercase">
                                    {t.localityLabel}
                                </span>
                                <span className="text-xs font-bold text-forest/65">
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
                                                    ? 'border-olive bg-sage-mist/70 shadow-sm'
                                                    : 'border-beige-deep/70 bg-white hover:bg-beige/40'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Icon
                                                    path={icons.pin}
                                                    className={`h-4 w-4 ${isActive ? 'text-forest' : 'text-olive'}`}
                                                />
                                                <span className="text-sm font-bold text-forest">
                                                    {trLocality(loc.name, lang)}
                                                </span>
                                            </div>

                                            <span className="rounded-full bg-forest px-2.5 py-1 font-sans text-[11px] font-extrabold tabular-nums text-cream">
                                                {loc.count} {t.listedSuffix}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Selected Area Quick Action */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-forest p-3.5 text-cream">
                            <div>
                                <p className="text-[10px] font-semibold text-sage-mist uppercase">
                                    {trLocality(currentLoc, lang)}
                                </p>
                                <p className="font-sans text-sm font-extrabold tabular-nums">
                                    {currentCount} {t.listedSuffix}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => onSelectLocality(currentLoc)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-forest transition hover:bg-sage-mist"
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
        <section id="about" className="bg-forest py-12 text-cream lg:py-16">
            <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-2">
                <div className="relative">
                    <img
                        src="/images/apartment.png"
                        alt="Curated residential building"
                        className="h-[280px] w-full rounded-2xl object-cover shadow-xl sm:h-[340px]"
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-beige-deep bg-cream/95 px-4 py-3 text-forest shadow-xl backdrop-blur sm:right-auto sm:w-64">
                        <div>
                            <div className="font-display text-2xl font-bold leading-none">{t.aboutBadgeNum}</div>
                            <div className="mt-0.5 text-[11px] text-forest/65">{t.aboutBadgeLabel}</div>
                        </div>
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-forest text-cream">
                            <Icon path={icons.shield} className="h-4 w-4" />
                        </span>
                    </div>
                </div>

                <div>
                    <p className={`font-bold text-sage uppercase ${
                        lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                    }`}>
                        {t.aboutKicker}
                    </p>
                    <h2 className={`mt-2 ${
                        lang === 'ta'
                            ? 'font-sans text-xl font-bold leading-[1.22] sm:text-2xl'
                            : 'font-display text-3xl font-bold leading-[1.05] sm:text-4xl'
                    }`}>
                        {t.aboutTitle}
                        <br />
                        <span className={lang === 'ta' ? 'text-sage-mist' : 'italic text-sage-mist'}>
                            {t.aboutAccent}
                        </span>
                    </h2>
                    <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/75 sm:text-base">
                        {t.aboutBody}
                    </p>

                    <ul className="mt-7 space-y-3">
                        {t.aboutPoints.map((point) => (
                            <li key={point} className="flex items-start gap-3 text-sm text-cream/85">
                                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage/30 text-sage-mist">
                                    <Icon path={icons.check} className="h-3 w-3" />
                                </span>
                                {point}
                            </li>
                        ))}
                    </ul>

                    <a
                        href="#contact"
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-forest transition hover:bg-sage-mist"
                    >
                        {t.aboutCta}
                        <Icon path={icons.arrow} className="h-4 w-4" />
                    </a>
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
        'w-full rounded-2xl border border-beige-deep bg-cream-soft px-4 py-3 text-sm text-forest outline-none transition placeholder:text-forest/35 focus:border-olive';

    return (
        <section id="contact" className="bg-beige/70 py-12 lg:py-16">
            <div className="mx-auto grid max-w-[1180px] gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr]">
                <div>
                    <p className={`font-bold text-olive uppercase ${
                        lang === 'ta' ? 'text-[10px] tracking-[0.12em]' : 'text-[10px] tracking-[0.3em]'
                    }`}>
                        {t.contactKicker}
                    </p>
                    <h2 className={`mt-2 text-forest ${
                        lang === 'ta'
                            ? 'font-sans text-xl font-bold leading-[1.22] sm:text-2xl'
                            : 'font-display text-3xl font-bold leading-[1.05] sm:text-4xl'
                    }`}>
                        {t.contactTitle}
                        <br />
                        <span className={lang === 'ta' ? 'text-olive' : 'italic text-olive'}>
                            {t.contactAccent}
                        </span>
                    </h2>
                    <p className="mt-5 max-w-md text-sm leading-relaxed text-forest/75">
                        {t.contactBody}
                    </p>

                    <div className="mt-8 space-y-4">
                        <a href="tel:+919000000000" className="flex items-center gap-3 text-sm text-forest/85 hover:text-forest">
                            <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-olive shadow-sm">
                                <Icon path={icons.phone} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-forest/50 uppercase">{t.callLabel}</span>
                                +91 90000 00000
                            </span>
                        </a>
                        <a href="mailto:hello@aureliaestates.in" className="flex items-center gap-3 text-sm text-forest/85 hover:text-forest">
                            <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-olive shadow-sm">
                                <Icon path={icons.mail} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-forest/50 uppercase">{t.emailLabel}</span>
                                hello@aureliaestates.in
                            </span>
                        </a>
                        <div className="flex items-center gap-3 text-sm text-forest/85">
                            <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-olive shadow-sm">
                                <Icon path={icons.pin} className="h-4 w-4" />
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-widest text-forest/50 uppercase">{t.officeLabel}</span>
                                {t.officeAddress}
                            </span>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="rounded-2xl border border-beige-deep bg-cream p-5 shadow-lg sm:p-6"
                >
                    {interest && (
                        <p className="mb-5 rounded-2xl border border-sage/30 bg-sage-mist/60 px-4 py-3 text-xs text-forest">
                            {t.enquiringAbout}{' '}
                            <span className="font-semibold">
                                {interest.listing_code ? `${interest.listing_code} · ` : ''}
                                {trListing(interest, lang).title}
                            </span>
                        </p>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block sm:col-span-1">
                            <span className="mb-1.5 block text-xs font-semibold text-forest/75">{t.nameLabel}</span>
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
                            <span className="mb-1.5 block text-xs font-semibold text-forest/75">{t.phoneLabel}</span>
                            <input
                                value={form.phone}
                                onChange={update('phone')}
                                placeholder="+91 ..."
                                className={inputClass}
                            />
                        </label>
                        <label className="block sm:col-span-2">
                            <span className="mb-1.5 block text-xs font-semibold text-forest/75">{t.emailFieldLabel}</span>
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
                            <span className="mb-1.5 block text-xs font-semibold text-forest/75">{t.messageLabel}</span>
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
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-forest-soft disabled:opacity-60 sm:w-auto"
                    >
                        {status === 'sending' ? t.sending : t.sendEnquiry}
                        <Icon path={icons.arrow} className="h-4 w-4" />
                    </button>

                    {status === 'success' && (
                        <p className="mt-4 rounded-2xl border border-sage bg-sage-mist px-4 py-3 text-sm text-forest">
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
        <footer className="bg-[#162019] text-cream">
            <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-cream/65 sm:flex-row sm:px-6">
                <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-cream font-display text-lg font-bold text-forest">
                        AE
                    </span>
                    <span className="font-display text-lg font-bold tracking-[0.18em] text-cream">AURELIA ESTATES</span>
                </div>
                <p>© {new Date().getFullYear()} Aurelia Estates · {t.footerTagline}</p>
                <div className="flex flex-wrap items-center justify-center gap-5">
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
                            className="transition hover:text-cream"
                        >
                            {l.label}
                        </a>
                    ))}
                    <button
                        type="button"
                        onClick={onOpenAdmin}
                        className="rounded-full border border-sage/40 px-3 py-1 font-bold text-sage-mist transition hover:bg-sage/20 hover:text-cream"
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
    const [formTab, setFormTab] = useState('visit'); // visit | callback
    const [visitDate, setVisitDate] = useState('');
    const [cbName, setCbName] = useState('');
    const [cbPhone, setCbPhone] = useState('');
    const [cbNote, setCbNote] = useState('');
    const [formStatus, setFormStatus] = useState('idle'); // idle | sending | success | error
    const [formFeedback, setFormFeedback] = useState('');
    const [copied, setCopied] = useState(false);

    const photos = useMemo(() => getPropertyPhotos(property), [property]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActivePhoto(0);
        setFormTab('visit');
        setVisitDate('');
        setCbName('');
        setCbPhone('');
        setCbNote('');
        setFormStatus('idle');
        setFormFeedback('');
        setCopied(false);
    }, [property.id]);

    const t = copy[lang];
    const display = trListing(property, lang);
    const perSqft = formatPricePerSqft(property, lang);
    const saved = savedIds.includes(property.id);

    const highlights =
        lang === 'ta'
            ? [
                  `${trFacing(property.facing || 'East', lang)} பார்த்த வாஸ்து அமைப்பு`,
                  `${trApproval(property.approval || 'Clear Title', lang)} சரிபார்க்கப்பட்ட பதிவு`,
                  'உரிமையாளருடன் நேரடி சந்திப்பு & தளப் பார்வை',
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
                  'Direct Owner Contact & Site Tour',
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
        <div className="min-h-screen w-full bg-white text-forest">
            {/* Full-Cover Sticky Top Bar (Matches #1e2b22 Web Theme Status Bar) */}
            <div className="sticky top-0 z-30 border-b border-sage/25 bg-forest text-cream backdrop-blur-md">
                <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-10">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onBack}
                            className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-1.5 text-xs font-bold text-forest shadow-sm transition hover:bg-sage-mist"
                        >
                            <Icon path={icons.arrowLeft} className="h-3.5 w-3.5" />
                            {t.backBtn}
                        </button>
                        <div className="hidden items-center gap-2 text-xs font-medium text-cream/70 sm:flex">
                            <span>{trLocality(property.locality || 'Erode', lang)}</span>
                            <span>/</span>
                            <span className="font-bold text-sage-mist">
                                {property.listing_code || `AE-${property.id}`}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <div className="flex items-center rounded-full border border-sage/40 bg-forest-soft p-1 text-[11px] font-bold">
                            <button
                                type="button"
                                onClick={() => setLang('en')}
                                className={`rounded-full px-2.5 py-0.5 transition ${
                                    lang === 'en' ? 'bg-sage text-cream' : 'text-cream/75 hover:text-cream'
                                }`}
                            >
                                EN
                            </button>
                            <button
                                type="button"
                                onClick={() => setLang('ta')}
                                className={`rounded-full px-2.5 py-0.5 transition ${
                                    lang === 'ta' ? 'bg-sage text-cream' : 'text-cream/75 hover:text-cream'
                                }`}
                            >
                                தமிழ்
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => onToggleSave(property.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                                saved
                                    ? 'border-sage bg-sage text-cream'
                                    : 'border-cream/30 bg-forest-soft text-cream hover:bg-olive'
                            }`}
                        >
                            <Icon path={icons.heart} className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                            {saved ? t.savedBtn : t.saveBtn}
                        </button>
                    </div>
                </div>
            </div>

            <main className="w-full px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
                <div className="grid gap-6 lg:grid-cols-[1.85fr_0.72fr] lg:items-start">
                    {/* Left Column — Original Aspect-Ratio Gallery & Property Specs */}
                    <div>
                        <div className="overflow-hidden rounded-3xl border border-beige-deep bg-forest shadow-lg">
                            <div className="relative flex h-64 items-center justify-center overflow-hidden bg-forest sm:h-[420px] lg:h-[460px]">
                                <img
                                    src={photos[activePhoto % photos.length]}
                                    alt=""
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
                                />
                                <img
                                    src={photos[activePhoto % photos.length]}
                                    alt={`${property.title} photo ${activePhoto + 1}`}
                                    className="relative z-[1] max-h-full max-w-full object-contain transition duration-500"
                                />
                                <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                                    <span className="rounded-full bg-forest px-3.5 py-1 text-[11px] font-bold tracking-wider text-cream uppercase shadow">
                                        {trStatus(property.status, lang)}
                                    </span>
                                    {property.listing_code && (
                                        <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tabular-nums text-forest shadow backdrop-blur">
                                            {property.listing_code}
                                        </span>
                                    )}
                                </div>

                                <span className="absolute bottom-4 right-4 z-10 rounded-full bg-white/95 px-3 py-1 text-xs font-bold tabular-nums text-forest shadow backdrop-blur">
                                    {(activePhoto % photos.length) + 1} / {photos.length}
                                </span>

                                {photos.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Previous photo"
                                            onClick={() =>
                                                setActivePhoto((i) => (i - 1 + photos.length) % photos.length)
                                            }
                                            className="absolute left-4 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-md transition hover:bg-white"
                                        >
                                            <Icon path={icons.arrowLeft} className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next photo"
                                            onClick={() => setActivePhoto((i) => (i + 1) % photos.length)}
                                            className="absolute right-4 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-md transition hover:bg-white"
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
                        <div className="mt-5 rounded-2xl border border-beige-deep bg-white p-6 shadow-sm">
                            <span className="inline-block rounded-full bg-sage-mist px-3 py-1 text-[11px] font-bold text-olive uppercase">
                                {trType(property.type, lang)}
                            </span>
                            <h1 className={`mt-3 font-bold leading-tight text-forest ${
                                lang === 'ta' ? 'font-sans text-2xl sm:text-3xl' : 'font-display text-3xl sm:text-4xl'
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
                        <div className="mt-5 rounded-2xl border border-beige-deep bg-white p-6 shadow-sm">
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
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdArea}</span>
                                    <span className="mt-1 block font-sans text-sm font-bold tabular-nums text-forest">
                                        {property.area.toLocaleString('en-IN')} {t.sqftUnit}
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
                                        {perSqft || t.negotiable}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs text-forest/55">{t.kdListedVia}</span>
                                    <span className="mt-1 block text-sm font-bold text-forest">{t.propertyBroker}</span>
                                </div>
                            </div>
                        </div>

                        {/* About & Highlights */}
                        <div className="mt-5 rounded-2xl border border-beige-deep bg-white p-6 shadow-sm">
                            <h2 className={`font-bold text-forest ${
                                lang === 'ta' ? 'font-sans text-xl' : 'font-display text-2xl'
                            }`}>
                                {t.aboutProperty}
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-forest/80 sm:text-base">
                                {display.description}
                            </p>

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
                    <aside className="w-full max-w-sm lg:sticky lg:top-20 lg:ml-auto">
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
            className="fixed inset-0 z-50 flex items-start justify-center bg-forest/55 px-4 pt-20 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-xl overflow-hidden rounded-[28px] border border-beige-deep bg-cream p-5 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center gap-3 rounded-2xl border border-beige-deep bg-cream-soft px-4 py-3">
                    <Icon path={icons.search} className="h-4 w-4 text-olive" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.searchModalPlaceholder}
                        className="w-full bg-transparent text-sm text-forest outline-none placeholder:text-forest/40"
                    />
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close search"
                        className="grid h-7 w-7 place-items-center rounded-full text-forest/60 hover:bg-beige hover:text-forest"
                    >
                        <Icon path={icons.close} className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
                    {matches.length === 0 ? (
                        <p className="py-6 text-center text-sm text-forest/60">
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
                                    className="flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-beige/70"
                                >
                                    <img
                                        src={p.image}
                                        alt={display.title}
                                        className="h-14 w-16 shrink-0 rounded-xl object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="font-display text-lg font-bold text-forest">
                                            {p.listing_code ? `${p.listing_code} · ` : ''}
                                            {display.title}
                                        </div>
                                        <div className="truncate text-xs text-forest/60">
                                            {display.location} · {trType(p.type, lang)} · {trStatus(p.status, lang)}
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-sage-mist px-3 py-1 font-sans text-xs font-bold tabular-nums text-forest">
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

    useEffect(() => {
        if (!open || !playing || list.length === 0) return undefined;
        const timer = setInterval(() => {
            setPhotoIdx((p) => {
                if (p + 1 < photos.length) return p + 1;
                setReelIdx((r) => (r + 1) % list.length);
                return 0;
            });
        }, 3800);
        return () => clearInterval(timer);
    }, [open, playing, photos.length, list.length]);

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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c130f]/95 backdrop-blur-md sm:gap-5 sm:p-4"
            onClick={onClose}
        >
            {/* Vertical 9:16 Reels Viewport */}
            <div
                onClick={(e) => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative h-full w-full overflow-hidden bg-forest text-cream shadow-2xl sm:h-[90vh] sm:max-h-[820px] sm:w-[410px] sm:rounded-[30px] sm:border sm:border-sage/30"
            >
                {/* Original Aspect-Ratio Reel Media (No Cropping for Landscape or Portrait) */}
                <div
                    onClick={handleStageClick}
                    className="relative flex h-full w-full cursor-pointer select-none items-center justify-center overflow-hidden bg-[#101813]"
                >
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
                            <button
                                type="button"
                                onClick={() => setPlaying((v) => !v)}
                                className="rounded-full bg-forest/75 px-3 py-1.5 text-[10px] font-bold text-cream backdrop-blur hover:bg-forest"
                            >
                                {playing ? t.pause : t.play}
                            </button>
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
                    className="fixed inset-0 z-50 bg-forest/40 backdrop-blur-[2px]"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="fixed bottom-20 right-4 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-[1.5rem] border border-sage/35 bg-cream p-5 text-forest shadow-2xl sm:bottom-24 sm:right-6 sm:p-6"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="inline-block rounded-full border border-sage/40 bg-sage-mist px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
                                    {t.contactPopupKicker}
                                </span>
                                <h3
                                    className={`mt-2 font-serif text-forest ${
                                        lang === 'ta' ? 'text-lg leading-snug' : 'text-xl leading-tight'
                                    }`}
                                >
                                    {t.contactPopupTitle}
                                </h3>
                                <p className={`mt-1 text-olive ${lang === 'ta' ? 'text-[11px] leading-relaxed' : 'text-xs'}`}>
                                    {t.contactPopupSub}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-beige-deep bg-white text-forest transition hover:bg-beige"
                            >
                                <Icon path={icons.close} className="h-3.5 w-3.5" />
                            </button>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            <a
                                href="tel:+919000000000"
                                onClick={onClose}
                                className="group flex flex-col justify-between rounded-2xl border border-forest bg-forest p-3.5 text-cream shadow-md transition hover:-translate-y-0.5 hover:bg-forest-soft"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-sage/25 text-sage-mist">
                                        <Icon path={icons.phone} className="h-4 w-4" />
                                    </span>
                                    <span className="grid h-6 w-6 place-items-center rounded-full bg-cream/15 text-cream transition group-hover:translate-x-0.5">
                                        <Icon path={icons.arrow} className="h-3 w-3" />
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <div className={`font-bold text-cream ${lang === 'ta' ? 'text-xs' : 'text-sm'}`}>
                                        {t.callOptionTitle}
                                    </div>
                                    <div className="mt-0.5 font-sans text-[11px] font-semibold tabular-nums text-sage-mist">
                                        +91 90000 00000
                                    </div>
                                    <div className="mt-0.5 text-[10px] text-cream/75">{t.callOptionSub}</div>
                                </div>
                            </a>

                            <a
                                href={`https://wa.me/919000000000?text=${waText}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={onClose}
                                className="group flex flex-col justify-between rounded-2xl border border-olive/35 bg-olive p-3.5 text-cream shadow-md transition hover:-translate-y-0.5 hover:bg-forest"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream/15 text-cream">
                                        <Icon path={icons.chat} className="h-4 w-4" />
                                    </span>
                                    <span className="grid h-6 w-6 place-items-center rounded-full bg-cream/15 text-cream transition group-hover:translate-x-0.5">
                                        <Icon path={icons.arrow} className="h-3 w-3" />
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <div className={`font-bold text-cream ${lang === 'ta' ? 'text-xs' : 'text-sm'}`}>
                                        {t.waOptionTitle}
                                    </div>
                                    <div className="mt-0.5 font-sans text-[11px] font-semibold tabular-nums text-sage-mist">
                                        +91 90000 00000
                                    </div>
                                    <div className="mt-0.5 text-[10px] text-cream/80">{t.waOptionSub}</div>
                                </div>
                            </a>
                        </div>

                        <div className="mt-4 border-t border-beige-deep pt-3 text-center">
                            <button
                                type="button"
                                onClick={onGoToForm}
                                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-olive underline-offset-4 transition hover:text-forest hover:underline"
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
                className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2.5 rounded-full border border-sage/40 bg-forest py-2 pl-2.5 pr-4 text-cream shadow-2xl transition hover:-translate-y-0.5 hover:bg-forest-soft active:scale-95 sm:bottom-6 sm:right-6"
            >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sage text-forest shadow-inner">
                    <Icon path={open ? icons.close : icons.phone} className="h-4 w-4" />
                </span>
                <span className="text-left leading-tight">
                    <span className={`block font-bold text-cream ${lang === 'ta' ? 'text-[11px]' : 'text-xs'}`}>
                        {t.floatingContactBtn}
                    </span>
                    <span className="block text-[10px] text-sage-mist">{t.contactPopupKicker}</span>
                </span>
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
            meta.setAttribute('content', '#1e2b22');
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
                <div className="min-h-screen w-full bg-white text-forest">
                    <div className="border-b border-beige-deep bg-cream/65">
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
                    />
                    <Footer lang={lang} onNavigate={handleNavigate} onOpenAdmin={handleOpenAdmin} />
                </div>
            ) : (
                <>
                    <Hero
                        lang={lang}
                        setLang={setLang}
                        projects={projects}
                        onInspect={handleInspect}
                        activeNav={activeNav}
                        onNavigate={handleNavigate}
                        onOpenSearch={() => setSearchOpen(true)}
                        onOpenShowreel={() => handleOpenTour(null)}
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
