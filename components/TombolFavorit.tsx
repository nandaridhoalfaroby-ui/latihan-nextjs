// lib/favorit.ts
const KUNCI = "eventku-favorit";
const KUNCI_LAMA = ["favorit-eventku", "favorit"];

export function bacaFavorit(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const gabung: unknown[] = [];
    for (const kunci of [KUNCI, ...KUNCI_LAMA]) {
      const isi = JSON.parse(localStorage.getItem(kunci) || "[]");
      if (Array.isArray(isi)) gabung.push(...isi);
    }
    const bersih = [
      ...new Set(
        gabung.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      ),
    ];
    localStorage.setItem(KUNCI, JSON.stringify(bersih));
    for (const kunci of KUNCI_LAMA) localStorage.removeItem(kunci);
    return bersih;
  } catch {
    return [];
  }
}

export function simpanFavorit(ids: number[]) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(ids));
  } catch {
    // Penyimpanan diblokir atau penuh.
  }
  window.dispatchEvent(new Event("favorit-berubah"));
}

export function toggleFavorit(id: number): boolean {
  const ids = bacaFavorit();
  const baru = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  simpanFavorit(baru);
  return baru.includes(id);
}

export function dengarFavorit(berubah: () => void) {
  window.addEventListener("favorit-berubah", berubah);
  window.addEventListener("storage", berubah);
  return () => {
    window.removeEventListener("favorit-berubah", berubah);
    window.removeEventListener("storage", berubah);
  };
}