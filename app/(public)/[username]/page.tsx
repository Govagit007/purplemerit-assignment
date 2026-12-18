import type { Metadata } from "next";
import { Suspense } from "react";
import { CreatorSite } from "@/components/public/creator-site";

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  return { title: `@${(await params).username}` };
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
