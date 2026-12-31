import fs from 'fs';
import path from 'path';

const jsonPath = './ayhan-eren-babayigit.ghost.2026-12-31-08-29-41.json';
const outputDir = './src/content/posts';

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const rawData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
const posts = rawData.db[0].data.posts.filter(p => p.type === 'post');
const tags = rawData.db[0].data.tags || [];
const postsTags = rawData.db[0].data.posts_tags || [];

for (const post of posts) {
  const postTagIds = postsTags
    .filter(pt => pt.post_id === post.id)
    .map(pt => pt.tag_id);

  const postTagNames = tags
    .filter(t => postTagIds.includes(t.id))
    .map(t => t.name);

  const safeTitle = (post.title || 'Basliksiz').replace(/"/g, '\\"');
  const safeDesc = (post.custom_excerpt || post.plaintext?.slice(0, 150) || '')
    .replace(/\r?\n|\r/g, ' ')
    .replace(/"/g, '\\"')
    .trim();

  const tagsYaml = postTagNames.length > 0
    ? postTagNames.map(t => `  - "${t}"`).join('\n')
    : '  - "genel"';

  const rawDate = post.published_at || post.created_at;
  const isoDate = new Date(rawDate.replace(' ', 'T') + 'Z').toISOString();

  const featureImg = post.feature_image
    ? post.feature_image.replace(/__GHOST_URL__/g, '')
    : null;

  const imgHeader = featureImg
    ? `<img src="${featureImg}" alt="${safeTitle}" style="width:100%; border-radius:8px; margin-bottom:2rem;" />\n\n`
    : '';

  const body = (post.html || post.plaintext || '')
    .replace(/__GHOST_URL__/g, '');

  const content = `---
title: "${safeTitle}"
author: Ayhan Eren Babayiğit
pubDatetime: ${isoDate}
featured: ${post.featured === 1}
draft: ${post.status !== 'published'}
tags:
${tagsYaml}
description: "${safeDesc}"
${featureImg ? `ogImage: "${featureImg}"` : ''}
---

${imgHeader}${body}
`;

  const fileName = `${post.slug}.md`;
  fs.writeFileSync(path.join(outputDir, fileName), content, 'utf-8');
  console.log(`Oluşturuldu: ${fileName} ${featureImg ? '(Kapak eklendi)' : '(Kapak yok)'}`);
}

