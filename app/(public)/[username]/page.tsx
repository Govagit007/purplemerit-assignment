import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { Suspense } from "react";
import { CreatorSite } from "@/components/public/creator-site";

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  const { username } = await params;
  const description = `Visit @${username} on Creators.app: videos, posts, memberships and paid 1:1 calls in one place.`;
  return {
    title: `@${username}`,
    description,
    alternates: { canonical: `/${username}` },
    openGraph: { type: "profile", url: `/${username}`, title: `@${username} · Creators.app`, description, username, images: OG_IMAGE },
    twitter: { title: `@${username} · Creators.app`, description, images: OG_IMAGE },
  };
}

// The creator's public website: creators.app/<username>.
export default function Page({ params }: PageProps<"/[username]">) {
  return (
    <Suspense>
      {params.then(({ username }) => (
        <CreatorSite username={username} />
      ))}
    </Suspense>
  );
}
