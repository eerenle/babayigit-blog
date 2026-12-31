import { getCollection } from "astro:content";

export async function GET() {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  const searchData = posts.map(post => ({
    title: post.data.title,
    description: post.data.description,
    slug: post.id,
    tags: post.data.tags || [],
    pubDatetime: post.data.pubDatetime,
    // HTML etiketlerini temizleyip düz metin bırak
    body: (post.body || "").replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim(),
  }));

  return new Response(JSON.stringify(searchData), {
    headers: { "Content-Type": "application/json" },
  });
}

