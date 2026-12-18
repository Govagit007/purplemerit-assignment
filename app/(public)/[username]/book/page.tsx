import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingPage } from "@/components/public/booking-page";

export async function generateMetadata({ params }: PageProps<"/[username]/book">): Promise<Metadata> {
  return { title: `Book a call with @${(await params).username}` };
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
