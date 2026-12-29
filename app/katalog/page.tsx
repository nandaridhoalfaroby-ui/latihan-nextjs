import { redirect } from "next/navigation";

export default async function KatalogRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const [kunci, nilai] of Object.entries(params)) {
    if (Array.isArray(nilai)) {
      nilai.forEach((v) => query.append(kunci, v));
    } else if (nilai !== undefined) {
      query.set(kunci, nilai);
    }
  }

  const tujuan = query.toString() ? `/event?${query.toString()}` : "/event";
  redirect(tujuan);
}