export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const NOTION_KEY = process.env.NOTION_API_KEY;
  const DB_ID = process.env.NOTION_DB_ID;

  if (!NOTION_KEY || !DB_ID) {
    return res.status(500).json({ error: 'Missing environment variables' });
  }

  try {
    const queryRes = await fetch(`https://api.notion.com/v1/databases/${DB_ID}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NOTION_KEY}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filter: { property: 'Status', select: { equals: 'published' } },
        sorts: [{ property: 'Date', direction: 'descending' }]
      })
    });

    const queryData = await queryRes.json();
    if (!queryData.results) {
      return res.status(500).json({ error: 'Notion query failed', details: queryData });
    }

    const pages = await Promise.all(queryData.results.map(async (page) => {
      const props = page.properties;
      const blocksRes = await fetch(`https://api.notion.com/v1/blocks/${page.id}/children`, {
        headers: { 'Authorization': `Bearer ${NOTION_KEY}`, 'Notion-Version': '2022-06-28' }
      });
      const blocksData = await blocksRes.json();
      const content = extractContent(blocksData.results || []);

      return {
        id: page.id,
        title: props.Title?.title?.[0]?.plain_text || '',
        type: props.type?.select?.name || 'standalone',
        genre: props.Genre?.select?.name || 'Short Story',
        lang: props.Language?.select?.name || 'Indonesian',
        status: props.Status?.select?.name || 'draft',
        excerpt: props.Excerpt?.rich_text?.[0]?.plain_text || '',
        date: props.Date?.date?.start || '',
        episodeLabel: props.EpisodeLabel?.rich_text?.[0]?.plain_text || '',
        parentNovel: props.ParentNovel?.rich_text?.[0]?.plain_text || '',
        content
      };
    }));

    const novelPages = pages.filter(p => p.type === 'novel');
    const standalones = pages.filter(p => p.type === 'standalone');
    const episodePages = pages.filter(p => p.type === 'episode');

    const novels = novelPages.map(novel => {
      const episodes = episodePages
        .filter(ep => ep.parentNovel === novel.id)
        .sort((a, b) => new Date(a.date) - new Date(b.date));
      return { ...novel, episodes };
    });

    return res.status(200).json({ stories: standalones, novels });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function extractContent(blocks) {
  return blocks.map(block => {
    const type = block.type;
    if (!block[type]) return '';
    const richTexts = block[type]?.rich_text || [];
    return richTexts.map(t => t.plain_text).join('');
  }).filter(Boolean).join('\n\n');
}
