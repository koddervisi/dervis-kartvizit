export type Lang = 'tr' | 'en';

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-kartvizit-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore
  }
  return 'tr';
}

export const I18N = {
  tr: {
    brand: 'Derviş Kartvizit',
    tagline: 'vCard QR · Dijital + 85×55mm Matbaa',
    privacyPill: '0 BYTE SUNUCU',
    presetsTitle: 'HAZIR ÖRNEK KİŞİLER (1 TIK)',
    presetDev: 'Yazılımcı',
    presetArch: 'Mimar',
    presetShop: 'Esnaf / Kafe',
    formTitle: 'KARTVİZİT BİLGİLERİ',
    nameLabel: 'Ad Soyad',
    titleLabel: 'Ünvan / Meslek',
    companyLabel: 'Şirket / Marka',
    phoneLabel: 'Telefon',
    emailLabel: 'E-Posta',
    websiteLabel: 'Web Sitesi',
    locationLabel: 'Şehir / Adres',
    instagramLabel: 'Instagram / Sosyal',
    themesTitle: '6 KURUMSAL TEMA',
    qrScanHint: 'OKUT · REHBERE EKLE',
    liveBadge: 'CANLI vCARD 3.0 QR · KAMERAYI TUT REHBERE KAYDET',
    specNote: '85×55 mm Standart Matbaa · A4 Sayfada 10 Adet Kesim Çizgili',
    btnPng: 'HD Dijital PNG',
    btnPdf: 'Matbaa A4 PDF (10\'lu)',
    btnVcf: 'Rehber (.VCF)',
    savedToast: 'İndirildi · 0 byte sunucu',
    themeNames: {
      cobalt: 'Kobalt',
      obsidian_gold: 'Altın Siyah',
      emerald: 'Zümrüt',
      ivory: 'Klasik Beyaz',
      copper: 'Bakır',
      royal: 'Kraliyet',
    },
  },
  en: {
    brand: 'Dervis Card',
    tagline: 'vCard QR · Digital + 85×55mm Print',
    privacyPill: '0 BYTE SERVER',
    presetsTitle: 'QUICK DEMO PROFILES (1 CLICK)',
    presetDev: 'Developer',
    presetArch: 'Architect',
    presetShop: 'Local Shop',
    formTitle: 'CARD DETAILS',
    nameLabel: 'Full Name',
    titleLabel: 'Role / Title',
    companyLabel: 'Company / Brand',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    websiteLabel: 'Website',
    locationLabel: 'City / Address',
    instagramLabel: 'Instagram / Social',
    themesTitle: '6 STUDIO THEMES',
    qrScanHint: 'SCAN · SAVE CONTACT',
    liveBadge: 'LIVE vCARD 3.0 QR · POINT CAMERA TO ADD CONTACT',
    specNote: '85×55 mm Print Standard · 10-Up A4 Sheet with Crop Marks',
    btnPng: 'HD Digital PNG',
    btnPdf: 'Print A4 PDF (10-Up)',
    btnVcf: 'Contact (.VCF)',
    savedToast: 'Downloaded · 0 byte server',
    themeNames: {
      cobalt: 'Cobalt',
      obsidian_gold: 'Gold Black',
      emerald: 'Emerald',
      ivory: 'Classic Ivory',
      copper: 'Copper',
      royal: 'Royal',
    },
  },
} as const;
