import { notFound } from "next/navigation";
import type { Metadata } from "next";
import blogData from "@/data/blog.json";
import { BlogPost } from "@/lib/types";
import ArticleLayout from "@/components/discover/ArticleLayout";
import { getServerDictionary } from "@/lib/i18n/server";
import { getBlog } from "@/lib/i18n/data";
import { IMAGES } from "@/lib/images";

const postsEn = blogData as BlogPost[];

// Hero photos from the Figma design (the first article uses the photo drawn in its frame).
const POST_HERO_IMAGES: Record<string, string> = {
  "life-with-mhero-model-1": IMAGES.gallery.blogBatteryCare,
  "understanding-battery-care": IMAGES.gallery.blogBatteryCare,
  "design-philosophy-behind-mhero": IMAGES.gallery.blogDesignPhilosophy,
};

export function generateStaticParams() {
  return postsEn.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const post = postsEn.find((p) => p.slug === params.slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function BlogDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const { locale, dict } = await getServerDictionary();
  const post = getBlog(locale).find((p) => p.slug === params.slug);
  if (!post) notFound();

  return (
    <ArticleLayout
      title={post.title}
      meta={`${new Date(post.date).toLocaleDateString(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })} · ${post.author}`}
      image={POST_HERO_IMAGES[post.slug]}
      imageLabel={post.imageLabel}
      body={post.body}
      backHref="/discover/blog"
      backLabel={dict.common.back}
      rtl={locale === "ar"}
    />
  );
}
