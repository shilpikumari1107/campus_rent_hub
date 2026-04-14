/**
 * Maps item names (keywords) and categories to curated stock photo URLs
 * so listings show imagery that matches the object, not generic placeholders.
 */

const DEFAULT_IMAGE =
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80';

const CATEGORY_FALLBACK = {
    book: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    lab_equipment:
        'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80',
    electronics:
        'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
    tool: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80',
    other: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
};

/** Stored URLs that are generic defaults — replace with name/category match */
const GENERIC_PLACEHOLDER_URLS = new Set([
    'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=600',
]);

function isUnsplashUrl(url) {
    return typeof url === 'string' && url.includes('images.unsplash.com');
}

function normalizeUrl(u) {
    if (!u || typeof u !== 'string') return '';
    return u.trim().split('#')[0];
}

function isGenericOrEmpty(stored) {
    const s = normalizeUrl(stored);
    if (!s) return true;
    if (GENERIC_PLACEHOLDER_URLS.has(s)) return true;
    if (s.includes('images.unsplash.com/photo-1546410531-bb4caa6b424d')) return true;
    if (s.includes('ui-avatars.com/api')) return true;
    return false;
}

/**
 * Rules: first matching row wins. Use specific phrases before broad ones.
 * Each `keywords` entry is checked with `name.includes(kw)`.
 */
const NAME_RULES = [
    {
        keywords: ['scientific calculator', 'casio fx', 'classwiz'],
        url: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['calculator'],
        url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['engineering textbook', 'textbook', 'dsa', 'physics book', 'maths book'],
        url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['printed study material', 'study material', 'handwritten notes', 'printed notes'],
        url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['notes'],
        url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['lab kit', 'electronic component', 'mini motor', 'breadboard'],
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['extension board', 'power strip', 'socket plate', 'surge protection'],
        url: 'https://images.unsplash.com/photo-1622370752264-b3bf58fb4354?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['electric kettle', 'kettle', 'instant noodles'],
        url: 'https://images.unsplash.com/photo-1594213197600-b6f4cce242c7?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['table lamp', 'study lamp', 'desk lamp', 'led lamp'],
        url: 'https://images.unsplash.com/photo-1507473888900-52e1ad14592a?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['power bank', '10000mah', 'fast charging'],
        url: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['bluetooth speaker', 'jbl go', 'portable speaker', 'waterproof speaker'],
        url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['iron box', 'dry iron', 'preethi candy', 'clothes iron'],
        url: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['tool kit', 'screwdriver', 'wrench kit', 'multipurpose screwdriver'],
        url: 'https://images.unsplash.com/photo-1540104539502-baef9ba20531?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['vernier', 'screw gauge', 'measuring instrument', 'caliper'],
        url: 'https://images.unsplash.com/photo-1581093588409-f2994f7f5e65?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['drying stand', 'cloth drying', 'drying rack', 'balcony'],
        url: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['travel backpack', 'rucksack', 'wildcraft', '45l'],
        url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['trolley suitcase', 'skybags', 'trolley', 'suitcase'],
        url: 'https://images.unsplash.com/photo-1565026057447-bc90829ce079?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['duffle', 'duffel', 'gym bag', 'nike gym'],
        url: 'https://images.unsplash.com/photo-1553456558-aff63285faa1?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['uno', 'playing cards', 'card deck'],
        url: 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['badminton', 'racket', 'yonex', 'shuttle'],
        url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    },
    {
        keywords: ['yoga mat', 'nivia', 'anti-slip mat'],
        url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
    },
];

function matchByName(name) {
    const n = String(name || '')
        .toLowerCase()
        .normalize('NFKD');
    for (const rule of NAME_RULES) {
        for (const kw of rule.keywords) {
            if (n.includes(kw.toLowerCase())) {
                return rule.url;
            }
        }
    }
    return null;
}

/**
 * Resolve image URL for an item.
 * - If the name matches a rule, use that image (overrides generic or Unsplash stock so
 *   listings stay aligned with the title).
 * - Otherwise keep a non-empty, non-generic stored URL (e.g. Amazon, Wikimedia, custom).
 * - Else category fallback, then default.
 */
function resolveItemImageUrl(name, category, storedUrl) {
    const byName = matchByName(name);
    const stored = normalizeUrl(storedUrl);

    if (byName) {
        const shouldUseName =
            !stored || isGenericOrEmpty(stored) || isUnsplashUrl(stored);
        if (shouldUseName) return byName;
    }

    if (stored && !isGenericOrEmpty(stored)) {
        return stored;
    }

    if (byName) return byName;

    const cat = category && CATEGORY_FALLBACK[category];
    if (cat) return cat;
    return DEFAULT_IMAGE;
}

/**
 * Always compute from name/category (for seeding or refresh scripts).
 */
function resolveItemImageFromNameOnly(name, category) {
    return matchByName(name) || CATEGORY_FALLBACK[category] || DEFAULT_IMAGE;
}

module.exports = {
    resolveItemImageUrl,
    resolveItemImageFromNameOnly,
    DEFAULT_IMAGE,
    CATEGORY_FALLBACK,
    isGenericOrEmpty,
};
