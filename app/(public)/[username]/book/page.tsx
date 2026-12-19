import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { Suspense } from "react";
import { BookingPage } from "@/components/public/booking-page";

export async function generateMetadata({ params }: PageProps<"/[username]/book">): Promise<Metadata> {
  const { username } = await params;
  const title = `Book a call with @${username}`;
  const description = `Pick a time and book a paid video or voice call with @${username}. Your payment is held until they accept, and refunded if they decline.`;
  return {
    title,
    description,
    alternates: { canonical: `/${username}/book` },
    openGraph: { url: `/${username}/book`, title: `${title} · Creators.app`, description, images: OG_IMAGE },
    twitter: { title: `${title} · Creators.app`, description, images: OG_IMAGE },
  };
}

// The public booking page: creator.link/<username>.
export default function Page({ params }: PageProps<"/[username]/book">) {
  return (
    <Suspense>
      {params.then(({ username }) => (
        <BookingPage username={username} />
      ))}
    </Suspense>
  );
}
