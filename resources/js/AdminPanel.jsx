import { useEffect, useState } from 'react';

const API = '/api';
const ASSET_PRESETS = [
    { label: 'Cliff Villa', path: '/images/cliff-villa.png' },
    { label: 'Garden Villa', path: '/images/garden-villa.png' },
    { label: 'Apartment', path: '/images/apartment.png' },
    { label: 'Beach Villa', path: '/images/beach-villa.png' },
    { label: 'Penthouse', path: '/images/penthouse.png' },
    { label: 'Hero Villa', path: '/images/hero.png' },
];

const emptyForm = {
    title: '',
    locality: 'Thindal',
    location: '',
    type: 'Independent House',
    status: 'For Sale',
    facing: 'East',
    approval: 'DTCP & RERA',
    price: '',
    price_lakhs: '',
    beds: '3',
    baths: '3',
    area: '',
    contact_phone: '+91 90000 00000',
    description: '',
    featured: false,
    deal_status: 'Available',
    video_url: '',
    image: '/images/garden-villa.png',
    existing_gallery: ['/images/garden-villa.png'],
};

export default function AdminPanel({ projects, onProjectsChange, onExit }) {
    const [token, setToken] = useState(() => sessionStorage.getItem('aurelia_admin_token') || '');
    const [passcode, setPasscode] = useState('');
    const [showPasscode, setShowPasscode] = useState(false);
    const [loginError, setLoginError] = useState('');
    const [loggingIn, setLoggingIn] = useState(false);

    const [tab, setTab] = useState('list'); // list | post | enquiries
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState('');
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState('');
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [errMsg, setErrMsg] = useState('');

    const [enquiries, setEnquiries] = useState([]);
    const [loadingEnq, setLoadingEnq] = useState(false);

    useEffect(() => {
        if (!token) return;
        loadEnquiries();
    }, [token]);

    async function loadEnquiries() {
        setLoadingEnq(true);
        try {
            const res = await fetch(`${API}/admin/enquiries`, {
                headers: { Accept: 'application/json', 'X-Admin-Token': token },
            });
            if (res.status === 401) {
                handleLogout();
                return;
            }
            const data = await res.json();
            if (Array.isArray(data)) setEnquiries(data);
        } finally {
            setLoadingEnq(false);
        }
    }

    async function loginWithPasscode(rawCode) {
        setLoggingIn(true);
        setLoginError('');
        try {
            const res = await fetch(`${API}/admin/login`, {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify({ passcode: String(rawCode || '').trim() }),
            });
            const body = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(body.message || 'Login failed');
            sessionStorage.setItem('aurelia_admin_token', body.token);
            setToken(body.token);
            setPasscode('');
        } catch (err) {
            setLoginError(err.message);
        } finally {
            setLoggingIn(false);
        }
    }

    async function handleLogin(e) {
        e.preventDefault();
        await loginWithPasscode(passcode);
    }

    function handleLogout() {
        sessionStorage.removeItem('aurelia_admin_token');
        setToken('');
    }

    function updateField(field) {
        return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
    }

    function handleCoverChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
    }

    function handleGalleryChange(e) {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        setGalleryFiles((prev) => [...prev, ...files]);
        setGalleryPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
    }

    function removeNewGalleryFile(idx) {
        setGalleryFiles((prev) => prev.filter((_, i) => i !== idx));
        setGalleryPreviews((prev) => prev.filter((_, i) => i !== idx));
    }

    function removeExistingGalleryPath(path) {
        setForm((prev) => ({
            ...prev,
            existing_gallery: prev.existing_gallery.filter((p) => p !== path),
        }));
    }

    function addPresetToGallery(path) {
        setForm((prev) => ({
            ...prev,
            existing_gallery: prev.existing_gallery.includes(path)
                ? prev.existing_gallery
                : [...prev.existing_gallery, path],
        }));
    }

    function handleVideoChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));
    }

    function clearVideoAsset() {
        setVideoFile(null);
        setVideoPreview('');
        setForm((prev) => ({ ...prev, video_url: '' }));
    }

    function startNew() {
        setEditingId(null);
        setForm(emptyForm);
        setCoverFile(null);
        setCoverPreview('');
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setVideoFile(null);
        setVideoPreview('');
        setFeedback('');
        setErrMsg('');
        setTab('post');
    }

    function startEdit(p) {
        setEditingId(p.id);
        setForm({
            title: p.title || '',
            locality: p.locality || 'Thindal',
            location: p.location || '',
            type: p.type || 'Independent House',
            status: p.status || 'For Sale',
            facing: p.facing || 'East',
            approval: p.approval || 'Clear Title',
            price: p.price || '',
            price_lakhs: p.price_lakhs ?? '',
            beds: String(p.beds ?? 0),
            baths: String(p.baths ?? 0),
            area: String(p.area ?? ''),
            contact_phone: p.contact_phone || '+91 90000 00000',
            description: p.description || '',
            featured: Boolean(p.featured),
            deal_status: p.deal_status || 'Available',
            video_url: p.video_url || '',
            image: p.image || '/images/garden-villa.png',
            existing_gallery:
                Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image].filter(Boolean),
        });
        setCoverFile(null);
        setCoverPreview('');
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setVideoFile(null);
        setVideoPreview('');
        setFeedback('');
        setErrMsg('');
        setTab('post');
    }

    async function handleSaveProperty(e) {
        e.preventDefault();
        setSaving(true);
        setFeedback('');
        setErrMsg('');

        try {
            const fd = new FormData();
            fd.append('title', form.title);
            fd.append('locality', form.locality);
            fd.append('location', form.location);
            fd.append('type', form.type);
            fd.append('status', form.status);
            fd.append('facing', form.facing);
            fd.append('approval', form.approval);
            fd.append('price', form.price);
            if (form.price_lakhs !== '') fd.append('price_lakhs', form.price_lakhs);
            fd.append('beds', form.beds || '0');
            fd.append('baths', form.baths || '0');
            fd.append('area', form.area);
            fd.append('contact_phone', form.contact_phone);
            fd.append('description', form.description);
            fd.append('featured', form.featured ? '1' : '0');
            fd.append('deal_status', form.deal_status || 'Available');
            fd.append('video_url', form.video_url?.trim() || '');
            fd.append('image', form.image);

            form.existing_gallery.forEach((path) => fd.append('existing_gallery[]', path));
            if (coverFile) fd.append('image_file', coverFile);
            galleryFiles.forEach((file) => fd.append('gallery_files[]', file));
            if (videoFile) fd.append('video_file', videoFile);

            const endpoint = editingId ? `${API}/admin/projects/${editingId}` : `${API}/admin/projects`;
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { Accept: 'application/json', 'X-Admin-Token': token },
                body: fd,
            });
            const body = await res.json().catch(() => ({}));
            if (res.status === 401) {
                handleLogout();
                return;
            }
            if (!res.ok) {
                const firstErr = body.errors ? Object.values(body.errors)[0]?.[0] : null;
                throw new Error(firstErr || body.message || 'Could not save listing');
            }

            if (editingId) {
                onProjectsChange((prev) => prev.map((item) => (item.id === body.id ? body : item)));
                setFeedback(`Updated ${body.listing_code} (${body.title}) with all image assets.`);
            } else {
                onProjectsChange((prev) => [body, ...prev]);
                setFeedback(`Published new listing ${body.listing_code} (${body.title})!`);
                setForm(emptyForm);
                setCoverFile(null);
                setCoverPreview('');
                setGalleryFiles([]);
                setGalleryPreviews([]);
                setVideoFile(null);
                setVideoPreview('');
            }
            setTab('list');
        } catch (err) {
            setErrMsg(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteProperty(p) {
        if (!window.confirm(`Delete listing ${p.listing_code || p.title}?`)) return;
        const res = await fetch(`${API}/admin/projects/${p.id}`, {
            method: 'DELETE',
            headers: { Accept: 'application/json', 'X-Admin-Token': token },
        });
        if (res.ok) {
            onProjectsChange((prev) => prev.filter((item) => item.id !== p.id));
        }
    }

    async function handleDeleteEnquiry(id) {
        const res = await fetch(`${API}/admin/enquiries/${id}`, {
            method: 'DELETE',
            headers: { Accept: 'application/json', 'X-Admin-Token': token },
        });
        if (res.ok) {
            setEnquiries((prev) => prev.filter((e) => e.id !== id));
        }
    }

    const inputClass =
        'w-full rounded-2xl border border-beige-deep bg-cream-soft px-4 py-2.5 text-sm font-medium text-forest outline-none transition placeholder:text-forest/35 focus:border-olive';

    if (!token) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-cream px-5 text-forest">
                <form
                    onSubmit={handleLogin}
                    className="w-full max-w-md rounded-[32px] border border-beige-deep bg-cream-soft p-8 shadow-2xl"
                >
                    <div className="flex items-center justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest font-display text-xl font-bold text-cream">
                            AE
                        </span>
                        <button
                            type="button"
                            onClick={onExit}
                            className="text-xs font-bold text-olive hover:text-forest"
                        >
                            ← Back to Website
                        </button>
                    </div>

                    <h1 className="mt-6 font-display text-3xl font-bold text-forest">Admin Panel</h1>
                    <p className="mt-1.5 text-xs text-forest/65">
                        Sign in with 1 tap for demo, or enter passcode to manage listings &amp; videos.
                    </p>

                    <button
                        type="button"
                        disabled={loggingIn}
                        onClick={() => loginWithPasscode('aurelia2026')}
                        className="mt-5 w-full whitespace-nowrap rounded-2xl bg-[#8c1d2b] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#b91c1c] disabled:opacity-60"
                    >
                        {loggingIn ? 'Signing in...' : '1-Tap Login (Demo)'}
                    </button>

                    <div className="my-4 flex items-center gap-3">
                        <span className="h-px flex-1 bg-beige-deep" />
                        <span className="text-[10px] font-bold tracking-wider text-forest/45 uppercase">or enter passcode</span>
                        <span className="h-px flex-1 bg-beige-deep" />
                    </div>

                    <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-forest/80">Admin Passcode</span>
                        <div className="relative flex items-center">
                            <input
                                type={showPasscode ? 'text' : 'password'}
                                required
                                autoCapitalize="none"
                                autoCorrect="off"
                                autoComplete="current-password"
                                spellCheck={false}
                                enterKeyHint="go"
                                value={passcode}
                                onChange={(e) => setPasscode(e.target.value)}
                                placeholder="Enter passcode (aurelia2026)"
                                className={`${inputClass} pr-16 text-base sm:text-sm`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPasscode((v) => !v)}
                                className="absolute right-2.5 rounded-lg bg-beige px-2.5 py-1 text-[11px] font-bold text-forest hover:bg-beige-deep"
                            >
                                {showPasscode ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </label>

                    {loginError && (
                        <p className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                            {loginError}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loggingIn}
                        className="mt-4 w-full whitespace-nowrap rounded-2xl border border-beige-deep bg-beige px-5 py-3 text-xs font-bold text-forest transition hover:bg-beige-deep disabled:opacity-60"
                    >
                        {loggingIn ? 'Signing in...' : 'Sign In with Passcode'}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="min-h-screen overflow-x-hidden bg-cream text-forest">
            <div className="w-full border-b border-[#8c1d2b]/20 bg-[#fae8ea] px-3 py-1.5 text-center text-[11px] font-bold text-[#8c1d2b]">
                Demo Listing — Sample properties only (not real listings)
            </div>

            {/* Top Admin Bar */}
            <header className="sticky top-0 z-30 border-b border-beige-deep bg-[#8c1d2b] text-white shadow-md">
                <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <button
                            type="button"
                            onClick={onExit}
                            className="shrink-0 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
                        >
                            ← Website
                        </button>
                        <div className="min-w-0">
                            <h1 className="truncate font-display text-lg font-bold leading-none sm:text-xl">
                                Aurelia Admin
                            </h1>
                            <p className="mt-0.5 hidden text-[10px] font-semibold tracking-wider text-[#fecaca] uppercase sm:block">
                                Post &amp; Manage Listed Properties + Assets
                            </p>
                        </div>
                    </div>

                    {/* Desktop Tabs */}
                    <div className="hidden items-center gap-2 md:flex">
                        <button
                            type="button"
                            onClick={() => setTab('list')}
                            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                                tab === 'list' ? 'bg-white text-[#8c1d2b]' : 'bg-white/12 text-white hover:bg-white/20'
                            }`}
                        >
                            Listed ({projects.length})
                        </button>
                        <button
                            type="button"
                            onClick={startNew}
                            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                                tab === 'post' ? 'bg-[#241416] text-white' : 'bg-white/12 text-white hover:bg-white/20'
                            }`}
                        >
                            + Post Property
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setTab('enquiries');
                                loadEnquiries();
                            }}
                            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
                                tab === 'enquiries' ? 'bg-white text-[#8c1d2b]' : 'bg-white/12 text-white hover:bg-white/20'
                            }`}
                        >
                            Enquiries ({enquiries.length})
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="shrink-0 whitespace-nowrap rounded-full border border-white/30 px-3.5 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
                        >
                            Logout
                        </button>
                    </div>

                    {/* Mobile Hamburger Icon */}
                    <button
                        type="button"
                        onClick={() => setMobileNavOpen(true)}
                        aria-label="Open Admin Menu"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 bg-white/12 text-white transition hover:bg-white/20 md:hidden"
                    >
                        <span className="space-y-1.5">
                            <span className="block h-0.5 w-4 bg-white" />
                            <span className="block h-0.5 w-4 bg-white" />
                            <span className="block h-0.5 w-4 bg-white" />
                        </span>
                    </button>
                </div>
            </header>

            {/* Mobile Admin Slide-Out Drawer */}
            {mobileNavOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div
                        onClick={() => setMobileNavOpen(false)}
                        className="absolute inset-0 bg-[#241416]/55 backdrop-blur-sm"
                    />
                    <aside className="relative ml-auto flex h-full w-72 max-w-[82vw] flex-col justify-between border-l border-[#e4d8ca] bg-[#faf7f2] p-5 text-[#241416] shadow-2xl">
                        <div>
                            <div className="flex items-center justify-between border-b border-[#e4d8ca] pb-4">
                                <div className="flex items-center gap-2.5">
                                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#8c1d2b] font-display text-base font-bold text-white">
                                        AE
                                    </span>
                                    <span className="text-sm font-extrabold text-[#241416]">Admin Menu</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setMobileNavOpen(false)}
                                    aria-label="Close Admin Menu"
                                    className="grid h-8 w-8 place-items-center rounded-full border border-[#e4d8ca] bg-white text-sm font-bold text-[#241416]"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="mt-5 flex flex-col gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTab('list');
                                        setMobileNavOpen(false);
                                    }}
                                    className={`w-full whitespace-nowrap rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                                        tab === 'list' ? 'bg-[#8c1d2b] text-white' : 'bg-white text-[#241416] hover:bg-[#fae8ea]'
                                    }`}
                                >
                                    Listed Properties ({projects.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        startNew();
                                        setMobileNavOpen(false);
                                    }}
                                    className={`w-full whitespace-nowrap rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                                        tab === 'post' ? 'bg-[#8c1d2b] text-white' : 'bg-white text-[#241416] hover:bg-[#fae8ea]'
                                    }`}
                                >
                                    + Post New Property
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTab('enquiries');
                                        loadEnquiries();
                                        setMobileNavOpen(false);
                                    }}
                                    className={`w-full whitespace-nowrap rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                                        tab === 'enquiries' ? 'bg-[#8c1d2b] text-white' : 'bg-white text-[#241416] hover:bg-[#fae8ea]'
                                    }`}
                                >
                                    Enquiries ({enquiries.length})
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2 border-t border-[#e4d8ca] pt-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileNavOpen(false);
                                    onExit();
                                }}
                                className="w-full whitespace-nowrap rounded-2xl border border-[#e4d8ca] bg-white px-4 py-3 text-xs font-bold text-[#241416]"
                            >
                                ← Back to Website
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileNavOpen(false);
                                    handleLogout();
                                }}
                                className="w-full whitespace-nowrap rounded-2xl bg-[#241416] px-4 py-3 text-xs font-bold text-white"
                            >
                                Logout
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6">
                {feedback && (
                    <div className="mb-6 rounded-2xl border border-sage bg-sage-mist px-5 py-3.5 text-sm font-semibold text-forest">
                        {feedback}
                    </div>
                )}

                {/* TAB 1: LISTED PROPERTIES WITH ASSETS */}
                {tab === 'list' && (
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="font-display text-3xl font-bold text-forest">
                                Listed Properties &amp; Assets
                            </h2>
                            <button
                                type="button"
                                onClick={startNew}
                                className="rounded-full bg-forest px-5 py-2.5 text-xs font-bold text-cream hover:bg-forest-soft"
                            >
                                + Add New Property
                            </button>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {projects.map((p) => {
                                const photos =
                                    Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image];
                                return (
                                    <div
                                        key={p.id}
                                        className="flex flex-col overflow-hidden rounded-2xl border border-beige-deep bg-cream-soft shadow-sm"
                                    >
                                        <div className="relative h-32 sm:h-36">
                                            <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                                            <span className="absolute left-2 top-2 rounded-full bg-forest/90 px-2 py-0.5 text-[9px] font-bold text-cream">
                                                {p.listing_code || `AE-${p.id}`} · {p.status}
                                            </span>
                                            {p.deal_status && p.deal_status !== 'Available' && (
                                                <span
                                                    className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold text-white ${
                                                        p.deal_status === 'Sold Out' ? 'bg-red-700' : 'bg-amber-600'
                                                    }`}
                                                >
                                                    {p.deal_status}
                                                </span>
                                            )}
                                            <span className="absolute bottom-2 right-2 rounded-full bg-cream/95 px-2 py-0.5 text-[9px] font-bold text-forest">
                                                {photos.length} Assets
                                            </span>
                                        </div>

                                        <div className="flex gap-1.5 overflow-x-auto bg-beige/50 px-3 py-2">
                                            {photos.map((img, i) => (
                                                <img
                                                    key={`${img}-${i}`}
                                                    src={img}
                                                    alt=""
                                                    className="h-10 w-14 shrink-0 rounded-lg border border-beige-deep object-cover"
                                                />
                                            ))}
                                        </div>

                                        <div className="flex flex-1 flex-col p-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="font-display text-xl font-bold text-forest">
                                                    {p.title}
                                                </h3>
                                                <span className="shrink-0 rounded-full bg-sage-mist px-3 py-1 text-xs font-extrabold text-forest">
                                                    {p.price}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs font-medium text-forest/65">{p.location}</p>
                                            <p className="mt-2 text-[11px] font-semibold text-olive">
                                                {p.type} · {p.area} sq ft · {p.facing || 'East'}
                                                {p.featured ? ' · ★ Featured' : ''}
                                            </p>

                                            <div className="mt-4 flex gap-2 border-t border-beige-deep pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(p)}
                                                    className="flex-1 whitespace-nowrap rounded-xl bg-beige px-3 py-2 text-xs font-bold text-forest hover:bg-beige-deep"
                                                >
                                                    Edit / Assets
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteProperty(p)}
                                                    className="shrink-0 whitespace-nowrap rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB 2: POST / EDIT PROPERTY WITH IMAGE ASSET UPLOAD */}
                {tab === 'post' && (
                    <form
                        onSubmit={handleSaveProperty}
                        className="rounded-[32px] border border-beige-deep bg-cream-soft p-6 shadow-xl sm:p-8"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="font-display text-3xl font-bold text-forest">
                                    {editingId ? 'Edit Property & Assets' : 'Post Property With Image Assets'}
                                </h2>
                                <p className="mt-1 text-xs text-forest/65">
                                    Upload a cover photo and multiple gallery photos from your device, or pick built-in studio assets.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setTab('list')}
                                className="rounded-full border border-beige-deep px-4 py-2 text-xs font-bold text-forest hover:bg-beige"
                            >
                                Cancel
                            </button>
                        </div>

                        {/* ASSET UPLOADER BLOCK */}
                        <div className="mt-6 grid gap-6 rounded-[24px] border border-beige-deep bg-beige/45 p-5 lg:grid-cols-2">
                            <div>
                                <span className="block text-xs font-extrabold tracking-wide text-forest uppercase">
                                    1. Main Cover Photo Asset
                                </span>
                                <div className="mt-3 flex items-center gap-4">
                                    <img
                                        src={coverPreview || form.image}
                                        alt="Cover preview"
                                        className="h-24 w-32 rounded-2xl border border-beige-deep object-cover shadow-sm"
                                    />
                                    <div className="space-y-2">
                                        <label className="inline-block cursor-pointer rounded-xl bg-forest px-4 py-2 text-xs font-bold text-cream hover:bg-forest-soft">
                                            Upload Cover Image
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={handleCoverChange}
                                                className="hidden"
                                            />
                                        </label>
                                        <p className="text-[11px] text-forest/60">
                                            JPG, PNG or WebP (max 5 MB). Stored in public/uploads/properties.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-1.5">
                                    {ASSET_PRESETS.map((preset) => (
                                        <button
                                            key={preset.path}
                                            type="button"
                                            onClick={() => {
                                                setCoverFile(null);
                                                setCoverPreview('');
                                                setForm((prev) => ({ ...prev, image: preset.path }));
                                            }}
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                                                !coverPreview && form.image === preset.path
                                                    ? 'bg-olive text-cream'
                                                    : 'bg-cream text-forest/75 hover:bg-beige-deep'
                                            }`}
                                        >
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="block text-xs font-extrabold tracking-wide text-forest uppercase">
                                    2. Additional Gallery Assets ({form.existing_gallery.length + galleryFiles.length} total)
                                </span>
                                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                    {form.existing_gallery.map((path) => (
                                        <div key={path} className="relative">
                                            <img
                                                src={path}
                                                alt=""
                                                className="h-16 w-20 rounded-xl border border-beige-deep object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeExistingGalleryPath(path)}
                                                className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-forest text-[10px] font-bold text-cream"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                    {galleryPreviews.map((src, idx) => (
                                        <div key={src} className="relative">
                                            <img
                                                src={src}
                                                alt=""
                                                className="h-16 w-20 rounded-xl border-2 border-sage object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeNewGalleryFile(idx)}
                                                className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}

                                    <label className="grid h-16 w-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-olive/50 bg-cream text-center text-[11px] font-bold text-olive hover:bg-sage-mist/40">
                                        + Add Photos
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleGalleryChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[10px] font-bold text-forest/55">Quick attach:</span>
                                    {ASSET_PRESETS.map((preset) => (
                                        <button
                                            key={`gal-${preset.path}`}
                                            type="button"
                                            onClick={() => addPresetToGallery(preset.path)}
                                            className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-forest/75 hover:bg-sage-mist"
                                        >
                                            + {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 3. VIDEO TOUR FILE UPLOAD + OPTIONAL LINK */}
                            <div className="border-t border-beige-deep pt-5 lg:col-span-2">
                                <span className="block text-xs font-extrabold tracking-wide text-forest uppercase">
                                    3. Property Video Tour Asset (Upload Video or Paste URL)
                                </span>
                                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <label className="inline-block shrink-0 cursor-pointer whitespace-nowrap rounded-xl bg-forest px-4 py-2 text-xs font-bold text-cream hover:bg-forest-soft">
                                            Upload Video Tour
                                            <input
                                                type="file"
                                                accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                                                onChange={handleVideoChange}
                                                className="hidden"
                                            />
                                        </label>

                                        {(videoPreview || form.video_url) && (
                                            <button
                                                type="button"
                                                onClick={clearVideoAsset}
                                                className="shrink-0 whitespace-nowrap rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                                            >
                                                Remove Video
                                            </button>
                                        )}
                                    </div>

                                    {videoFile && (
                                        <span className="truncate rounded-full bg-sage-mist px-3 py-1 text-xs font-bold text-olive">
                                            Selected: {videoFile.name}
                                        </span>
                                    )}
                                </div>

                                {(videoPreview || (form.video_url && form.video_url.startsWith('/uploads/videos/'))) && (
                                    <video
                                        src={videoPreview || form.video_url}
                                        controls
                                        playsInline
                                        className="mt-3 h-40 w-full max-w-xs rounded-2xl border border-beige-deep bg-black object-contain"
                                    />
                                )}
                                <p className="mt-2 text-[11px] text-forest/60">
                                    MP4, WebM or MOV (max 30 MB). Stored in public/uploads/videos and plays directly inside the Reels viewer.
                                </p>
                            </div>
                        </div>

                        {/* PROPERTY DETAILS FIELDS */}
                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <label className="block sm:col-span-2">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Property Title *</span>
                                <input
                                    required
                                    value={form.title}
                                    onChange={updateField('title')}
                                    placeholder="e.g., East-Facing 3 BHK Villa in Thindal"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Transaction *</span>
                                <select value={form.status} onChange={updateField('status')} className={inputClass}>
                                    <option>For Sale</option>
                                    <option>For Rent</option>
                                    <option>Lease / Othi</option>
                                    <option>New Launch</option>
                                </select>
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Property Type *</span>
                                <select value={form.type} onChange={updateField('type')} className={inputClass}>
                                    <option>Independent House</option>
                                    <option>Villa</option>
                                    <option>Apartment</option>
                                    <option>Penthouse</option>
                                    <option>DTCP Plot</option>
                                    <option>Farmland</option>
                                    <option>Commercial</option>
                                </select>
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Locality *</span>
                                <input
                                    required
                                    value={form.locality}
                                    onChange={updateField('locality')}
                                    placeholder="Thindal, Perundurai, Bhavani..."
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Full Location / Landmark *</span>
                                <input
                                    required
                                    value={form.location}
                                    onChange={updateField('location')}
                                    placeholder="e.g., Thindal Ridge, Erode"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Display Amount *</span>
                                <input
                                    required
                                    value={form.price}
                                    onChange={updateField('price')}
                                    placeholder="e.g., ₹1.25 Cr or ₹45 L"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Amount in Lakhs (for filter &amp; /sq ft)</span>
                                <input
                                    type="number"
                                    min="0"
                                    value={form.price_lakhs}
                                    onChange={updateField('price_lakhs')}
                                    placeholder="e.g., 125"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Area (sq ft) *</span>
                                <input
                                    required
                                    type="number"
                                    min="100"
                                    value={form.area}
                                    onChange={updateField('area')}
                                    placeholder="e.g., 2400"
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Bedrooms</span>
                                <input type="number" min="0" value={form.beds} onChange={updateField('beds')} className={inputClass} />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Bathrooms</span>
                                <input type="number" min="0" value={form.baths} onChange={updateField('baths')} className={inputClass} />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Facing</span>
                                <select value={form.facing} onChange={updateField('facing')} className={inputClass}>
                                    <option>East</option>
                                    <option>North</option>
                                    <option>West</option>
                                    <option>South</option>
                                </select>
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Approval / Title</span>
                                <input
                                    value={form.approval}
                                    onChange={updateField('approval')}
                                    placeholder="DTCP & RERA, Patta & Chitta..."
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Contact Phone</span>
                                <input
                                    value={form.contact_phone}
                                    onChange={updateField('contact_phone')}
                                    className={inputClass}
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Deal Availability</span>
                                <select value={form.deal_status} onChange={updateField('deal_status')} className={inputClass}>
                                    <option value="Available">Available</option>
                                    <option value="Advance Paid">Advance Paid</option>
                                    <option value="Sold Out">Sold Out</option>
                                </select>
                            </label>

                            <label className="block sm:col-span-2">
                                <span className="mb-1 block text-xs font-bold text-forest/80">
                                    Video Tour URL (Optional — or uploaded video path)
                                </span>
                                <input
                                    type="text"
                                    value={form.video_url}
                                    onChange={updateField('video_url')}
                                    placeholder="https://youtube.com/shorts/... or /uploads/videos/..."
                                    className={inputClass}
                                />
                            </label>

                            <label className="flex items-center gap-2.5 pt-6 text-xs font-bold text-forest">
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                                    className="h-4 w-4 accent-[#8c1d2b]"
                                />
                                Feature on Home Hero
                            </label>

                            <label className="block sm:col-span-2 lg:col-span-3">
                                <span className="mb-1 block text-xs font-bold text-forest/80">Description *</span>
                                <textarea
                                    required
                                    rows={3}
                                    value={form.description}
                                    onChange={updateField('description')}
                                    placeholder="Road width, water availability, Vaastu highlights, nearby landmarks..."
                                    className={`${inputClass} resize-none`}
                                />
                            </label>
                        </div>

                        {errMsg && (
                            <p className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                                {errMsg}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="mt-6 rounded-2xl bg-forest px-7 py-3.5 text-sm font-bold text-cream shadow-lg transition hover:bg-forest-soft disabled:opacity-60"
                        >
                            {saving ? 'Uploading & Saving...' : editingId ? 'Save Changes' : 'Publish Listing'}
                        </button>
                    </form>
                )}

                {/* TAB 3: ENQUIRIES */}
                {tab === 'enquiries' && (
                    <div>
                        <h2 className="font-display text-3xl font-bold text-forest">
                            Visitor Enquiries &amp; Visit Requests
                        </h2>
                        {loadingEnq ? (
                            <p className="mt-6 text-sm text-forest/65">Loading enquiries...</p>
                        ) : enquiries.length === 0 ? (
                            <p className="mt-6 rounded-2xl border border-beige-deep bg-beige/40 p-6 text-sm text-forest/70">
                                No enquiries yet.
                            </p>
                        ) : (
                            <div className="mt-6 space-y-3">
                                {enquiries.map((enq) => (
                                    <div
                                        key={enq.id}
                                        className="flex flex-col justify-between gap-4 rounded-2xl border border-beige-deep bg-cream-soft p-5 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-display text-xl font-bold text-forest">
                                                    {enq.name}
                                                </span>
                                                {enq.phone && (
                                                    <span className="rounded-full bg-sage-mist px-3 py-0.5 text-xs font-bold text-forest">
                                                        {enq.phone}
                                                    </span>
                                                )}
                                                <span className="text-xs text-forest/60">{enq.email}</span>
                                            </div>
                                            <p className="mt-2 text-sm text-forest/80">{enq.message}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteEnquiry(enq.id)}
                                            className="shrink-0 self-start rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
