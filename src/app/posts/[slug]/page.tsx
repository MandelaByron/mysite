import Image from "next/image";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import { urlFor } from "@/sanity/lib/image";
import { POST_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import { portableTextComponents } from "@/sanity/lib/portable-text";
import { sanityFetch } from "@/sanity/lib/live";
import type { Metadata } from "next";
import { client } from "@/sanity/lib/client";

export const revalidate = 60;

// ── Per-post Open Graph / Twitter metadata ───────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  // Use the plain client here (not sanityFetch/live) — metadata generation
  // runs at build/revalidation time and doesn't need real-time updates.
  const [post, settings] = await Promise.all([
    client.fetch(POST_QUERY, { slug }),
    client.fetch(SETTINGS_QUERY),
  ]);

  if (!post) return {};

  const siteName = settings?.name ?? "Byron Mandela";
  const title = post.title;
  const description = post.tagline ?? `Read "${post.title}" by ${siteName}.`;

  // Build a 1200×630 OG image URL from the post's mainImage (if set)
  const ogImageUrl = post.mainImage
    ? urlFor(post.mainImage)?.width(1200).height(630).fit("crop").url()
    : undefined;

  const ogImages = ogImageUrl
    ? [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: (post.mainImage?.alt as string | undefined) ?? title,
        },
      ]
    : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/posts/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/posts/${slug}`,
      siteName,
      publishedTime: post.publishedAt ?? undefined,
      images: ogImages,
    },
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // const [post, settings] = await Promise.all([
  //   client.fetch<Post | null>(POST_QUERY, { slug }),
  //   client.fetch<Settings | null>(SETTINGS_QUERY),
  // ]);
  const [postResponse, settingsResponse] = await Promise.all([
    sanityFetch({ query: POST_QUERY, params: { slug } }),
    sanityFetch({ query: SETTINGS_QUERY }),
  ]);

  // Extract the data from the live response wrapper
  const post = postResponse.data;
  const settings = settingsResponse.data;

  if (!post) notFound();

  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  const authorImageUrl = settings?.image
    ? urlFor(settings.image)?.width(64).height(64).url()
    : null;

  return (
    <div className="max-w-3xl p-4 mt-4 mx-auto">
      <h1 className="text-xl md:text-3xl font-semibold leading-tight">
        {post.title}
      </h1>

      <div className="flex items-center gap-3 mt-4">
        {authorImageUrl ? (
          <Image
            src={authorImageUrl}
            alt={
              settings?.name
                ? `Profile picture of ${settings.name}`
                : "Author avatar"
            }
            width={32}
            height={32}
            sizes="32px"
            className="rounded-full object-cover w-8 h-8"
          />
        ) : null}
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          {publishedDate ? <span>{publishedDate}</span> : null}
          {publishedDate && settings?.name ? <span>·</span> : null}
          {settings?.name ? <span>{settings.name}</span> : null}
        </div>
      </div>

      {post.body ? (
        <div className="mt-10 space-y-5 text-primary-foreground leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-primary [&_h2]:!mt-10">
          <PortableText value={post.body} components={portableTextComponents} />
        </div>
      ) : null}
    </div>
  );
}
