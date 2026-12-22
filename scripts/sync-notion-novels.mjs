import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const token = process.env.NOTION_TOKEN;
const dataSourceId =
  process.env.NOTION_NOVEL_DATA_SOURCE_ID ||
  '4390b3bf-0485-8141-856d-000b298305af';

if (!token) {
  console.log('NOTION_TOKEN 未設定のため、既存の data/novels.json のまま公開します。');
  process.exit(0);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'data/novels.json');

function plainText(items = []) {
  return items.map((item) => item.plain_text || '').join('').trim();
}

function propertyText(property) {
  if (!property) return '';
  if (property.type === 'title') return plainText(property.title);
  if (property.type === 'rich_text') return plainText(property.rich_text);
  if (property.type === 'select') return property.select?.name || '';
  if (property.type === 'url') return property.url || '';
  if (property.type === 'date') return property.date?.start || '';
  if (property.type === 'unique_id') {
    const prefix = property.unique_id?.prefix;
    const number = property.unique_id?.number;
    return prefix && number != null ? `${prefix}-${number}` : String(number ?? '');
  }
  return '';
}

function isGoogleDriveUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'drive.google.com';
  } catch {
    return false;
  }
}

async function queryPage(startCursor) {
  const body = {
    page_size: 100,
    filter: {
      property: '公開状態',
      select: { equals: '公開' },
    },
    sorts: [{ property: '作成日', direction: 'descending' }],
  };
  if (startCursor) body.start_cursor = startCursor;

  const response = await fetch(
    `https://api.notion.com/v1/data_sources/${dataSourceId}/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2025-09-03',
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Notion API error (${response.status}): ${detail}`);
  }
  return response.json();
}

const rows = [];
let cursor;
do {
  const page = await queryPage(cursor);
  rows.push(...page.results);
  cursor = page.has_more ? page.next_cursor : undefined;
} while (cursor);

const novels = rows
  .map((row) => {
    const properties = row.properties || {};
    return {
      id: propertyText(properties['作品ID']) || row.id,
      title: propertyText(properties['タイトル']),
      createdDate: propertyText(properties['作成日']),
      author: propertyText(properties['作者名']),
      url: propertyText(properties['GoogleドライブURL']),
      updatedDate: propertyText(properties['更新日']),
    };
  })
  .filter((novel) => novel.title && isGoogleDriveUrl(novel.url));

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(novels, null, 2)}\n`, 'utf8');
console.log(`公開中の小説 ${novels.length} 件を data/novels.json へ書き出しました。`);
