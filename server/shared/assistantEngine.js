/**
 * TicketNova Smart Search Assistant — deterministic natural-language catalog explorer.
 * Shared by the Express API and the React client (including offline demo mode).
 * All results come from the simulated preview catalog and are clearly labelled as such.
 */

const CITY_ALIASES = {
  delhi: 'New Delhi',
  'new delhi': 'New Delhi',
  del: 'New Delhi',
  ndls: 'New Delhi',
  mumbai: 'Mumbai',
  bom: 'Mumbai',
  'mumbai central': 'Mumbai Central',
  'mumbai csmt': 'Mumbai CSMT',
  csmt: 'Mumbai CSMT',
  mmct: 'Mumbai Central',
  bengaluru: 'Bengaluru',
  bangalore: 'Bengaluru',
  blr: 'Bengaluru',
  'bengaluru city': 'Bengaluru City',
  goa: 'Goa',
  goi: 'Goa',
  'goa madgaon': 'Goa Madgaon',
  hyderabad: 'Hyderabad',
  hyd: 'Hyderabad',
  chennai: 'Chennai',
  maa: 'Chennai',
  'chennai central': 'Chennai Central',
  pune: 'Pune',
  'pune junction': 'Pune Junction',
  dubai: 'Dubai',
  dxb: 'Dubai',
  singapore: 'Singapore',
  sin: 'Singapore',
  howrah: 'Howrah',
  varanasi: 'Varanasi',
};

const PREVIEW_NOTICE =
  'Results are from TicketNova preview inventory (simulated fares & availability), not live provider availability.';

const unique = (arr) => Array.from(new Set(arr.filter(Boolean)));

function detectCategories(text) {
  const categories = [];
  if (/\b(flight|flights|fly|airline|plane|airfare|airport|indigo|air india|vistara|akasa|air\t?india)\b/.test(text)) categories.push('flight');
  if (/\b(train|trains|rail|rajdhani|shatabdi|vande bharat|coach|irctc)\b/.test(text)) categories.push('train');
  if (/\b(bus|buses|sleeper|volvo|operator|road trip|coach bus)\b/.test(text)) categories.push('bus');
  if (/\b(movie|movies|film|films|cinema|showtime|imax|theatre|theater|watch)\b/.test(text)) categories.push('movie');
  if (/\b(event|events|concert|festival|fest|workshop|show|live music|comedy|hackathon|college)\b/.test(text)) categories.push('event');
  return categories;
}

function extractMentions(text, dictionary) {
  const found = [];
  for (const [alias, canonical] of Object.entries(dictionary)) {
    const boundary = new RegExp(`(^|[^a-z0-9])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i');
    if (boundary.test(text) && !found.includes(canonical)) found.push(canonical);
  }
  return found;
}

function extractBudget(text) {
  const match = text.match(/(?:under|below|less than|max|budget|cheaper than|within)\s*(?:rs\.?|inr|₹)?\s*([\d,]+)/i);
  if (!match) return null;
  return Number(match[1].replace(/,/g, ''));
}

function itemResult(category, item, price) {
  switch (category) {
    case 'movie': {
      const low = Math.min(...(item.showtimes || []).map((s) => s.price || 0));
      return {
        category: 'movie',
        id: item.id,
        title: item.title,
        subtitle: `${item.genre.join(' · ')} · ${item.rating}★`,
        price: price ?? (Number.isFinite(low) ? low : item.priceFrom),
        badge: item.trending ? 'Trending' : 'Now showing',
        to: `/movies/${item.id}`,
      };
    }
    case 'flight':
      return {
        category: 'flight',
        id: item.id,
        title: `${item.from} → ${item.to}`,
        subtitle: `${item.airline} · ${item.code} · ${item.departTime}`,
        price: price ?? item.price,
        badge: item.stops === 0 ? 'Non-stop' : `${item.stops} stop`,
        to: `/flights?from=${encodeURIComponent(item.from)}&to=${encodeURIComponent(item.to)}`,
      };
    case 'train':
      return {
        category: 'train',
        id: item.id,
        title: item.name,
        subtitle: `${item.from} (${item.fromCode}) → ${item.to} (${item.toCode}) · ${item.departTime}`,
        price: price ?? Math.min(...(item.classes || []).map((c) => c.price)),
        badge: `#${item.number}`,
        to: `/trains?from=${encodeURIComponent(item.from)}&to=${encodeURIComponent(item.to)}`,
      };
    case 'bus':
      return {
        category: 'bus',
        id: item.id,
        title: `${item.operator} · ${item.busType}`,
        subtitle: `${item.from} → ${item.to} · ${item.departTime}`,
        price: price ?? item.price,
        badge: item.busType,
        to: `/buses?from=${encodeURIComponent(item.from)}&to=${encodeURIComponent(item.to)}`,
      };
    case 'event':
      return {
        category: 'event',
        id: item.id,
        title: item.title,
        subtitle: `${item.city} · ${item.venue}`,
        price: price ?? Math.min(...(item.ticketTiers || []).map((t) => t.price)),
        badge: item.category,
        to: `/events/${item.id}`,
      };
    default:
      return null;
  }
}

const inr = (n) =>
  Number.isFinite(n) ? `₹${Math.round(n).toLocaleString('en-IN')}` : 'Price on selection';

/**
 * @param {object} catalog Preview catalog from shared/catalog.json or API /api/catalog
 * @param {string} rawQuery Natural-language question
 */
export function answerQuery(catalog, rawQuery) {
  const query = String(rawQuery || '').trim();
  const text = query.toLowerCase();
  const categories = detectCategories(text);
  const places = extractMentions(text, CITY_ALIASES);
  const budget = extractBudget(text);
  const routeMatch = text.match(/\bfrom\s+([a-z\s]+?)\s+to\s+([a-z\s]+?)(?:\s+under|\s+below|\s+budget|\s+cheap|\s+non[- ]?stop|[?.!,]|$)/);
  const routeFrom = routeMatch ? extractMentions(routeMatch[1], CITY_ALIASES)[0] : null;
  const routeTo = routeMatch ? extractMentions(routeMatch[2], CITY_ALIASES)[0] : null;
  const cheapest = /\b(cheap|cheapest|lowest|affordable|budget|best price)\b/.test(text);
  const topRated = /\b(top rated|best rated|highest rated|popular|trending|recommended)\b/.test(text);
  const nonStop = /\b(non[- ]?stop|direct|no stops)\b/.test(text);

  // Help / policy / refund intent
  if (/\b(refund|cancel|cancellation|policy|help|support|contact|privacy|terms)\b/.test(text) && categories.length === 0) {
    const isRefund = /\b(refund|cancel|cancellation)\b/.test(text);
    return {
      intent: 'help',
      reply: isRefund
        ? 'Cancellations and refund status live in your Dashboard under Cancellation & Refunds. Our Cancellation and Refund Policy is marked DRAFT pending legal review — no real money is processed in preview mode.'
        : 'Visit the Help Centre for guides, or Contact Us to open a support ticket. Account settings and notifications are available in your Dashboard.',
      results: [],
      suggestions: [
        { label: 'Open Help Centre', to: '/help' },
        { label: 'Cancellation & Refund Policy (Draft)', to: '/cancellation-refund' },
        { label: 'Contact support', to: '/contact' },
      ],
      notice: PREVIEW_NOTICE,
    };
  }

  const activeCategories = categories.length
    ? categories
    : (places.length ? ['flight', 'train', 'bus', 'event'] : ['event', 'movie', 'flight']);

  let results = [];
  for (const category of activeCategories) {
    const list = catalog?.[`${category}s`] || [];
    const matched = list.filter((item) => {
      if (category === 'flight' || category === 'train' || category === 'bus') {
        const from = (item.from || '').toLowerCase();
        const to = (item.to || '').toLowerCase();
        if (routeFrom && !from.includes(routeFrom.toLowerCase())) return false;
        if (routeTo && !to.includes(routeTo.toLowerCase())) return false;
        if (!routeFrom && !routeTo) {
          const fromOk = places.length === 0 || places.some((p) => from.includes(p.toLowerCase()));
          const toOk = places.length === 0 || places.some((p) => to.includes(p.toLowerCase()));
          if (places.length >= 2 && !(fromOk && toOk)) return false;
          if (places.length === 1 && !(fromOk || toOk)) return false;
        }
        if (nonStop && category === 'flight' && item.stops !== 0) return false;
      }
      if (category === 'movie') {
        const genreWords = ['sci-fi', 'action', 'thriller', 'drama', 'comedy', 'adventure', 'horror', 'romance'];
        const genres = genreWords.filter((g) => text.includes(g));
        if (genres.length && !genres.some((g) => (item.genre || []).some((ig) => ig.toLowerCase().includes(g)))) return false;
        if (places.length && !item.showtimes?.some((s) => places.some((p) => s.city?.toLowerCase().includes(p.toLowerCase())))) return false;
      }
      if (category === 'event') {
        const eventTypes = ['concert', 'festival', 'workshop', 'college event'];
        const wanted = eventTypes.find((t) => text.includes(t));
        if (wanted && item.category?.toLowerCase() !== wanted && !(wanted === 'college event' && /college|campus|fest/.test(text))) return false;
        if (places.length && !places.some((p) => item.city?.toLowerCase().includes(p.toLowerCase()))) return false;
      }
      return true;
    });

    const priceOf = (item) => {
      if (category === 'flight' || category === 'bus') return item.price || 0;
      if (category === 'movie') return Math.min(...(item.showtimes || []).map((s) => s.price || 0));
      if (category === 'train') return Math.min(...(item.classes || []).map((c) => c.price || 0));
      if (category === 'event') return Math.min(...(item.ticketTiers || []).map((t) => t.price || 0));
      return Infinity;
    };
    const rated = matched.filter((item) => !budget || priceOf(item) <= budget);
    const sorted = [...rated].sort((a, b) => {
      if (cheapest) return priceOf(a) - priceOf(b);
      if (topRated) return (b.rating || 0) - (a.rating || 0);
      return 0;
    });
    results.push(...sorted.slice(0, 3).map((item) => itemResult(category, item)).filter(Boolean));
  }

  if (cheapest || topRated) {
    results = [...results].sort((a, b) =>
      cheapest ? (a.price || 0) - (b.price || 0) : Number(b.subtitle.match(/[\d.]+★/)?.[0] || 0) - Number(a.subtitle.match(/[\d.]+★/)?.[0] || 0),
    ).slice(0, 6);
  }

  // Fallback suggestions when a route/keyword has no direct preview match.
  if (results.length === 0) {
    const fallback = activeCategories.flatMap((category) =>
      (catalog?.[`${category}s`] || []).slice(0, 2).map((item) => itemResult(category, item)).filter(Boolean),
    );
    return {
      intent: 'no_direct_match',
      reply: `I couldn't find an exact preview match for "${query}". Here are a few popular alternatives to explore. You can also open the category page for all filters and sorting.`,
      results: fallback,
      suggestions: activeCategories.map((c) => ({
        label: `Browse ${c}s`,
        to: `/${c}s`,
      })),
      notice: PREVIEW_NOTICE,
    };
  }

  const primary = activeCategories[0];
  const verb = categories.length ? `I found ${results.length} preview ${results.length === 1 ? 'option' : 'options'}` : `Here are ${results.length} preview picks`;
  const qualifiers = [
    routeFrom && routeTo ? `${routeFrom} to ${routeTo}` : places.length ? `around ${places.join(' / ')}` : '',
    budget ? `under ${inr(budget)}` : '',
    cheapest ? 'sorted by lowest fare' : '',
    topRated ? 'sorted by rating' : '',
  ].filter(Boolean);

  const reply = `${verb}${qualifiers.length ? ` ${qualifiers.join(', ')}` : ''} in our preview catalog. Open any result to continue — fares and availability are simulated, not live provider inventory.`;

  return {
    intent: primary,
    reply,
    results: results.slice(0, 6),
    suggestions: unique(activeCategories).map((c) => ({ label: `Explore all ${c}s`, to: `/${c}s` })),
    notice: PREVIEW_NOTICE,
  };
}

export const ASSISTANT_SUGGESTIONS = [
  'Cheapest flights from Delhi to Mumbai',
  'Non-stop flights to Goa under ₹10000',
  'Show sci-fi movies in Mumbai',
  'Concerts in Bengaluru',
  'AC sleeper buses from Bengaluru to Hyderabad',
  'Rajdhani trains from New Delhi to Mumbai Central',
  'How do refunds work?',
];
