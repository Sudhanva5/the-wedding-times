import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditionPage } from "@/components/EditionPage";
import { DEFAULT_GUEST, getGuest, isGuestCode, listGuestCodes } from "@/lib/guests";

type Params = { params: Promise<{ code: string }> };

// Known guests are pre-rendered; an unknown or mistyped code still gets the general edition.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await listGuestCodes()).map((code) => ({ code }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { code } = await params;
  if (!isGuestCode(code)) return {};
  const guest = await getGuest(code);
  if (!guest) return {};
  const title = `${guest.name}, your copy of The Wedding Times has arrived`;
  const description = "Sneha & Sudhanva are getting married. Sangeet 25 Nov and Wedding 26 Nov in Kochi, Reception 29 Nov in Karkala.";
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: `/og/${guest.code}`, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [`/og/${guest.code}`] },
  };
}

export default async function GuestEdition({ params }: Params) {
  const { code } = await params;
  if (!isGuestCode(code)) notFound();
  const guest = await getGuest(code);
  return <EditionPage guest={guest ?? DEFAULT_GUEST} personal={Boolean(guest)} />;
}
