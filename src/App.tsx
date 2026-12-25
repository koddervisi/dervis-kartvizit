import { useEffect, useMemo, useState } from 'react';
import { Check, ContactRound, Download, FileText, ImageDown, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import QRCode from 'qrcode';
import { detectInitialLang, I18N, type Lang } from './i18n';
import { exportCardPngBlob, exportPrintSheetPdf } from './utils/cardExport';
import {
  buildVCardString,
  CARD_THEMES,
  getInitials,
  slugifyFilename,
  type CardData,
  type CardThemeId,
} from './utils/vcard';

const DEMO_PROFILES: Record<'dev' | 'arch' | 'shop', { data: CardData; theme: CardThemeId }> = {
  dev: {
    theme: 'cobalt',
    data: {
      fullName: 'Selahattin Kaya',
      jobTitle: 'Kıdemli Yazılım Mimarı',
      company: 'Anadolu Dijital Stüdyo',
      phone: '+90 532 410 22 88',
      email: 'selahattin@anadoludijital.com',
      website: 'koddervisi.github.io',
      location: 'Kadıköy, İstanbul',
      instagram: '@koddervisi',
    },
  },
  arch: {
    theme: 'obsidian_gold',
    data: {
      fullName: 'Zeynep Karahan',
      jobTitle: 'Yüksek İç Mimar',
      company: 'Karahan Mimarlık',
      phone: '+90 533 892 14 05',
      email: 'zeynep@karahanmimarlik.com',
      website: 'karahanmimarlik.com',
      location: 'Çankaya, Ankara',
      instagram: '@karahanmimarlik',
    },
  },
  shop: {
    theme: 'copper',
    data: {
      fullName: 'Ahmet Yılmaz',
      jobTitle: 'Usta Kahve Kavurucusu',
      company: 'Galata Kahve Atölyesi',
      phone: '+90 541 620 90 12',
      email: 'siparis@galatakahve.com',
      website: 'galatakahve.com',
      location: 'Beyoğlu, İstanbul',
      instagram: '@galatakahve',
    },
  },
};

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [data, setData] = useState<CardData>(DEMO_PROFILES.dev.data);
  const [themeId, setThemeId] = useState<CardThemeId>('cobalt');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = I18N[lang];
  const theme = CARD_THEMES[themeId];
  const vcardText = useMemo(() => buildVCardString(data), [data]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(vcardText, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: theme.qrFg, light: theme.qrBg },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [vcardText, theme.qrFg, theme.qrBg]);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-kartvizit-lang', next);
    } catch {
      // ignore
    }
    const u = new URL(window.location.href);
    u.searchParams.set('lang', next);
    window.history.replaceState({}, '', u.toString());
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const applyDemo = (key: 'dev' | 'arch' | 'shop') => {
    setData(DEMO_PROFILES[key].data);
    setThemeId(DEMO_PROFILES[key].theme);
  };

  const handleDownloadPng = async () => {
    setBusy(true);
    try {
      const blob = await exportCardPngBlob(data, theme, t.qrScanHint);
      triggerDownload(blob, `${slugifyFilename(data.fullName)}-kartvizit-hd.png`);
      showToast(t.savedToast);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPdf = async () => {
    setBusy(true);
    try {
      const bytes = await exportPrintSheetPdf(data, theme, t.qrScanHint);
      const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      triggerDownload(new Blob([ab], { type: 'application/pdf' }), `${slugifyFilename(data.fullName)}-matbaa-a4.pdf`);
      showToast(t.savedToast);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadVcf = () => {
    const blob = new Blob([vcardText], { type: 'text/vcard;charset=utf-8' });
    triggerDownload(blob, `${slugifyFilename(data.fullName)}.vcf`);
    showToast(t.savedToast);
  };

  const updateField = (key: keyof CardData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const themeOrder: CardThemeId[] = ['cobalt', 'obsidian_gold', 'emerald', 'ivory', 'copper', 'royal'];

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      {/* Top bar */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#09090b]/85 px-4 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-300">
            <QrCode className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-zinc-100">{t.brand}</div>
            <div className="font-mono text-[10px] text-zinc-400">{t.tagline}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.privacyPill}
          </span>
          <div className="flex rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[10px]">
            {(['tr', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                data-testid={`lang-${l}`}
                onClick={() => handleLangChange(l)}
                className={`rounded-md px-2 py-0.5 font-bold uppercase transition ${
                  lang === l ? 'bg-sky-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main 2-column studio */}
      <main className="mx-auto grid min-h-0 w-full max-w-[980px] flex-1 grid-cols-[350px_1fr] gap-3 p-3">
        {/* Left Form Panel */}
        <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-3">
          <div className="space-y-2.5">
            {/* Quick presets */}
            <div>
              <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
                <Sparkles className="h-3 w-3 text-amber-400" />
                {t.presetsTitle}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  data-testid="preset-dev"
                  onClick={() => applyDemo('dev')}
                  className="rounded-lg border border-sky-400/35 bg-sky-500/12 px-2 py-1.5 text-[11px] font-bold text-sky-200 transition hover:bg-sky-500/20"
                >
                  {t.presetDev}
                </button>
                <button
                  type="button"
                  data-testid="preset-arch"
                  onClick={() => applyDemo('arch')}
                  className="rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-1.5 text-[11px] font-bold text-amber-200 transition hover:bg-amber-500/20"
                >
                  {t.presetArch}
                </button>
                <button
                  type="button"
                  data-testid="preset-shop"
                  onClick={() => applyDemo('shop')}
                  className="rounded-lg border border-orange-400/35 bg-orange-500/12 px-2 py-1.5 text-[11px] font-bold text-orange-200 transition hover:bg-orange-500/20"
                >
                  {t.presetShop}
                </button>
              </div>
            </div>

            {/* Form inputs */}
            <div className="space-y-1.5 border-t border-white/10 pt-2">
              <div className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
                {t.formTitle}
              </div>
              {(
                [
                  ['fullName', t.nameLabel],
                  ['jobTitle', t.titleLabel],
                  ['company', t.companyLabel],
                  ['phone', t.phoneLabel],
                  ['email', t.emailLabel],
                  ['website', t.websiteLabel],
                  ['location', t.locationLabel],
                  ['instagram', t.instagramLabel],
                ] as [keyof CardData, string][]
              ).map(([field, label]) => (
                <label key={field} className="grid grid-cols-[100px_1fr] items-center gap-2">
                  <span className="truncate text-[11px] font-semibold text-zinc-400">{label}</span>
                  <input
                    type="text"
                    data-testid={`input-${field}`}
                    value={data[field]}
                    onChange={(e) => updateField(field, e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1 text-xs font-medium text-zinc-100 outline-none focus:border-sky-400"
                  />
                </label>
              ))}
            </div>

            {/* 6 Themes */}
            <div className="border-t border-white/10 pt-2">
              <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
                {t.themesTitle}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {themeOrder.map((id) => {
                  const th = CARD_THEMES[id];
                  const active = themeId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-testid={`theme-${id}`}
                      onClick={() => setThemeId(id)}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                        active
                          ? 'border-sky-400 bg-sky-500/18 text-white'
                          : 'border-white/10 bg-[#16181f] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ background: `linear-gradient(135deg, ${th.bgStart}, ${th.accent})` }}
                      />
                      <span className="truncate">{t.themeNames[id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Live Preview & Export Stage */}
        <section className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/12 px-2.5 py-1 font-mono text-[10px] font-bold text-sky-300">
              <QrCode className="h-3.5 w-3.5" />
              {t.liveBadge}
            </span>
            {toast && (
              <span
                data-testid="toast-saved"
                className="flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300"
              >
                <Check className="h-3 w-3" />
                {toast}
              </span>
            )}
          </div>

          {/* Interactive 85x55mm Card Preview */}
          <div className="my-auto flex flex-col items-center justify-center py-3">
            <div
              data-testid="card-preview"
              style={{
                background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.bgEnd})`,
                borderColor: theme.border,
              }}
              className="relative flex aspect-[85/55] w-full max-w-[540px] flex-col justify-between overflow-hidden rounded-2xl border-2 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-300"
            >
              {/* Top accent bar */}
              <div
                className="absolute top-0 right-0 left-0 h-1.5"
                style={{ backgroundColor: theme.accent }}
              />

              {/* Header */}
              <div className="flex items-center gap-3">
                <div
                  style={{
                    borderColor: theme.accent,
                    color: theme.accent,
                    backgroundColor: `${theme.accent}20`,
                  }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 text-base font-extrabold"
                >
                  {getInitials(data.fullName)}
                </div>
                <div className="min-w-0">
                  <div
                    style={{ color: theme.accent }}
                    className="truncate font-mono text-[11px] font-bold tracking-wider uppercase"
                  >
                    {data.company || 'KOD DERVİŞİ'}
                  </div>
                  <div style={{ color: theme.textMuted }} className="truncate text-[11px] font-medium">
                    {data.location}
                  </div>
                </div>
              </div>

              {/* Body + Live vCard QR */}
              <div className="mt-3 flex items-end justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div
                    style={{ color: theme.textPrimary }}
                    className="truncate text-2xl font-extrabold tracking-tight"
                  >
                    {data.fullName}
                  </div>
                  <div style={{ color: theme.accent }} className="mt-0.5 truncate text-xs font-semibold">
                    {data.jobTitle}
                  </div>
                  <div
                    className="my-2.5 h-0.5 w-16 rounded-full"
                    style={{ backgroundColor: `${theme.accent}70` }}
                  />
                  <div className="space-y-1 text-[11px]">
                    {data.phone && (
                      <div className="flex items-center gap-2">
                        <span style={{ color: theme.accent }} className="w-8 font-mono text-[10px] font-bold">TEL</span>
                        <span style={{ color: theme.textPrimary }} className="truncate font-semibold">{data.phone}</span>
                      </div>
                    )}
                    {data.email && (
                      <div className="flex items-center gap-2">
                        <span style={{ color: theme.accent }} className="w-8 font-mono text-[10px] font-bold">MAIL</span>
                        <span style={{ color: theme.textPrimary }} className="truncate font-medium">{data.email}</span>
                      </div>
                    )}
                    {data.website && (
                      <div className="flex items-center gap-2">
                        <span style={{ color: theme.accent }} className="w-8 font-mono text-[10px] font-bold">WEB</span>
                        <span style={{ color: theme.textPrimary }} className="truncate font-medium">{data.website}</span>
                      </div>
                    )}
                    {data.instagram && (
                      <div className="flex items-center gap-2">
                        <span style={{ color: theme.accent }} className="w-8 font-mono text-[10px] font-bold">IG</span>
                        <span style={{ color: theme.textPrimary }} className="truncate font-medium">{data.instagram}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Live QR */}
                <div
                  style={{ backgroundColor: theme.qrBg }}
                  className="flex shrink-0 flex-col items-center rounded-xl p-2 shadow-lg"
                >
                  {qrDataUrl && (
                    <img
                      src={qrDataUrl}
                      alt="vCard QR"
                      data-testid="qr-image"
                      className="h-28 w-28 rounded-md"
                    />
                  )}
                  <span
                    style={{ color: theme.qrFg }}
                    className="mt-1 font-mono text-[8px] font-extrabold tracking-tight"
                  >
                    {t.qrScanHint}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 font-mono text-[11px] text-zinc-400">{t.specNote}</p>
          </div>

          {/* Export CTA Row */}
          <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
            <button
              type="button"
              data-testid="btn-download-png"
              disabled={busy}
              onClick={handleDownloadPng}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-xs font-extrabold text-zinc-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 disabled:opacity-50"
            >
              <ImageDown className="h-4 w-4" />
              <span>{t.btnPng}</span>
            </button>
            <button
              type="button"
              data-testid="btn-download-pdf"
              disabled={busy}
              onClick={handleDownloadPdf}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2.5 text-xs font-extrabold text-zinc-950 shadow-lg shadow-amber-400/20 transition hover:bg-amber-300 disabled:opacity-50"
            >
              <FileText className="h-4 w-4" />
              <span>{t.btnPdf}</span>
            </button>
            <button
              type="button"
              data-testid="btn-download-vcf"
              onClick={handleDownloadVcf}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#16181f] px-3 py-2.5 text-xs font-bold text-zinc-100 transition hover:border-sky-400/60"
            >
              <ContactRound className="h-4 w-4 text-sky-300" />
              <span>{t.btnVcf}</span>
              <Download className="h-3.5 w-3.5 opacity-70" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
