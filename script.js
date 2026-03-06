/* ================================================================
   GLOBAL STRATEGIC NEWS — script.js
   Pure Vanilla JS. No Node.js. No build tools. Works directly
   in the browser. Deployable on GitHub Pages.

   ── HOW TO ADD MORE RSS FEEDS ───────────────────────────────
   Find the RSS_FEEDS array below and add an entry like this:

   {
     name:     "Source Name",           // Display name
     url:      "https://example.com/rss",
     category: "Technology",            // See CATEGORIES below
     country:  "India",                 // See COUNTRIES below
     bias:     "Neutral"                // Neutral|Political|Economic|Opinion
   },

   ── HOW TO ADD / MODIFY CATEGORIES ─────────────────────────
   Add the category string to CATEGORIES array (line ~40).
   Add an emoji to CAT_EMOJI map (line ~55).
   Add a CSS class to style.css in the category section.

   ── HOW TO DEPLOY ON GITHUB PAGES ──────────────────────────
   1. Create a GitHub account at github.com
   2. Create a new repository (any name, set to Public)
   3. Upload index.html, style.css, script.js
   4. Go to Settings → Pages → Source: "main" branch → Save
   5. Your site is live at: https://USERNAME.github.io/REPO-NAME/
   ================================================================ */

'use strict';

/* ── RSS PROXY ──────────────────────────────────────────────── */
/* rss2json.com is a free, CORS-safe proxy that converts RSS to JSON.
   Free tier: 10,000 requests/day. Sign up for more at rss2json.com */
const RSS_PROXY = 'https://api.rss2json.com/v1/api.json?rss_url=';

/* ── PAGE SIZE ─────────────────────────────────────────────── */
const PAGE_SIZE = 12;

/* ── CATEGORIES ────────────────────────────────────────────── */
/* To add a new category: add its name here, add emoji to CAT_EMOJI,
   add CSS colour variables in style.css */
const CATEGORIES = [
  'All', 'Politics', 'Economics', 'Technology',
  'Industry', 'Energy', 'Defense', 'Materials', 'Global Affairs'
];

/* ── COUNTRY LIST ──────────────────────────────────────────── */
const COUNTRIES = [
  { id:'Global',        flag:'🌐' },
  { id:'India',         flag:'🇮🇳' },
  { id:'China',         flag:'🇨🇳' },
  { id:'Pakistan',      flag:'🇵🇰' },
  { id:'Bangladesh',    flag:'🇧🇩' },
  { id:'Saudi Arabia',  flag:'🇸🇦' },
  { id:'UAE',           flag:'🇦🇪' },
  { id:'United States', flag:'🇺🇸' },
  { id:'Europe',        flag:'🇪🇺' },
];

/* ── CATEGORY EMOJI MAP ─────────────────────────────────────── */
const CAT_EMOJI = {
  'Politics':      '🏛️',
  'Economics':     '📈',
  'Technology':    '💻',
  'Industry':      '🏭',
  'Energy':        '⚡',
  'Defense':       '🛡️',
  'Materials':     '⚗️',
  'Global Affairs':'🌐',
};

/* ── CATEGORY CSS CLASS MAP ─────────────────────────────────── */
/* Maps category name → CSS variables set on the card */
const CAT_STYLE = {
  'Politics':      { color:'var(--cat-politics)',  bg:'rgba(214,64,69,.10)'   },
  'Economics':     { color:'var(--cat-economics)', bg:'rgba(35,199,134,.10)'  },
  'Technology':    { color:'var(--cat-technology)',bg:'rgba(155,108,255,.10)' },
  'Industry':      { color:'var(--cat-industry)',  bg:'rgba(240,112,48,.10)'  },
  'Energy':        { color:'var(--cat-energy)',    bg:'rgba(232,160,32,.10)'  },
  'Defense':       { color:'var(--cat-defense)',   bg:'rgba(196,64,96,.10)'   },
  'Materials':     { color:'var(--cat-materials)', bg:'rgba(31,207,192,.10)'  },
  'Global Affairs':{ color:'var(--cat-global)',    bg:'rgba(59,158,255,.10)'  },
};

/* ── STRATEGIC ALERT KEYWORDS ───────────────────────────────── */
const ALERT_RULES = [
  { pattern:/\b(war|warfare|invasion|military strike|airstrike|bombed|troops|combat|missile|artillery)\b/i,
    type:'⚔️ CONFLICT', sev:'sev-high' },
  { pattern:/\b(nuclear|chemical weapon|biological weapon|WMD|dirty bomb)\b/i,
    type:'☢️ WMD ALERT', sev:'sev-high' },
  { pattern:/\b(sanctions|embargo|trade war|tariff|export ban|economic war)\b/i,
    type:'🔒 SANCTIONS', sev:'sev-medium' },
  { pattern:/\b(recession|market crash|bank run|financial crisis|debt default|bankruptcy|inflation)\b/i,
    type:'📉 ECONOMIC CRISIS', sev:'sev-medium' },
  { pattern:/\b(energy crisis|oil price|gas shortage|power outage|pipeline|OPEC)\b/i,
    type:'⚡ ENERGY ALERT', sev:'sev-medium' },
  { pattern:/\b(AI race|semiconductor|chip ban|tech war|quantum|cyber attack|hacking|data breach)\b/i,
    type:'💻 TECH COMPETITION', sev:'sev-low' },
  { pattern:/\b(earthquake|tsunami|hurricane|flood|climate|drought|wildfire|disaster)\b/i,
    type:'🌪️ NATURAL DISASTER', sev:'sev-medium' },
  { pattern:/\b(coup|protest|revolution|unrest|riot|uprising|assassination)\b/i,
    type:'🚨 POLITICAL UNREST', sev:'sev-high' },
];

/* ── BIAS DETECTION KEYWORDS ─────────────────────────────────── */
const BIAS_RULES = [
  { pattern:/\b(alleged|claim|say|accuse|criticize|attack|demand|slam|blast|warn|threaten)\b/i, bias:'Political' },
  { pattern:/\b(market|GDP|inflation|trade|economy|bank|fund|growth|recession|stock|invest)\b/i, bias:'Economic'  },
  { pattern:/\b(analysis|opinion|editorial|comment|perspective|view|argue|suggest)\b/i,         bias:'Opinion'   },
];

/* ── STOPWORDS for trending extraction ──────────────────────── */
const STOPWORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','is','are','was',
  'were','be','been','being','have','has','had','do','does','did','will','would',
  'could','should','may','might','this','that','these','those','it','its','with',
  'from','by','as','up','if','not','no','so','out','after','before','than','more',
  'new','says','say','said','report','year','week','day','time','into','about',
  'us','uk','un','who','how','what','when','where','why','we','they','he','she',
  'his','her','their','also','amid','amid','billion','million','two','three','four',
  'five','six','seven','eight','nine','ten','first','last','over','under','since',
  'now','can','amid','global','world','news','amid','amid','amid','amid','amid',
]);

/* ================================================================
   RSS FEED DEFINITIONS — ~100 FEEDS
   Organised by category and country.
   Add more feeds in the same format as the entries below.
   ================================================================ */
const RSS_FEEDS = [

  /* ── POLITICS ── */
  { name:'BBC World News',      url:'https://feeds.bbci.co.uk/news/world/rss.xml',                        category:'Politics',      country:'Global',        bias:'Neutral'   },
  { name:'Reuters World',       url:'https://feeds.reuters.com/reuters/worldNews',                         category:'Politics',      country:'Global',        bias:'Neutral'   },
  { name:'Al Jazeera English',  url:'https://www.aljazeera.com/xml/rss/all.xml',                           category:'Politics',      country:'Global',        bias:'Political' },
  { name:'The Guardian World',  url:'https://www.theguardian.com/world/rss',                               category:'Politics',      country:'Europe',        bias:'Opinion'   },
  { name:'DW World',            url:'https://rss.dw.com/rdf/rss-en-world',                                 category:'Politics',      country:'Europe',        bias:'Neutral'   },
  { name:'France 24',           url:'https://www.france24.com/en/rss',                                     category:'Politics',      country:'Europe',        bias:'Neutral'   },
  { name:'RFI English',         url:'https://www.rfi.fr/en/rss',                                           category:'Politics',      country:'Global',        bias:'Neutral'   },
  { name:'Times of India',      url:'https://timesofindia.indiatimes.com/rssfeeds/296589292.cms',          category:'Politics',      country:'India',         bias:'Political' },
  { name:'The Hindu',           url:'https://www.thehindu.com/news/international/?service=rss',            category:'Politics',      country:'India',         bias:'Opinion'   },
  { name:'NDTV India',          url:'https://feeds.feedburner.com/ndtvnews-top-stories',                   category:'Politics',      country:'India',         bias:'Political' },
  { name:'Dawn Pakistan',       url:'https://www.dawn.com/feed',                                           category:'Politics',      country:'Pakistan',      bias:'Neutral'   },
  { name:'Geo News Pakistan',   url:'https://www.geo.tv/rss/1',                                            category:'Politics',      country:'Pakistan',      bias:'Political' },
  { name:'The News Pakistan',   url:'https://www.thenews.com.pk/rss/1/1',                                  category:'Politics',      country:'Pakistan',      bias:'Neutral'   },
  { name:'Daily Star BD',       url:'https://www.thedailystar.net/feed/all',                               category:'Politics',      country:'Bangladesh',    bias:'Neutral'   },
  { name:'Arab News',           url:'https://www.arabnews.com/rss.xml',                                    category:'Politics',      country:'Saudi Arabia',  bias:'Political' },
  { name:'Saudi Gazette',       url:'https://saudigazette.com.sa/rss',                                     category:'Politics',      country:'Saudi Arabia',  bias:'Political' },
  { name:'Khaleej Times',       url:'https://www.khaleejtimes.com/feed',                                   category:'Politics',      country:'UAE',           bias:'Neutral'   },
  { name:'The National UAE',    url:'https://www.thenationalnews.com/rss',                                  category:'Politics',      country:'UAE',           bias:'Neutral'   },
  { name:'South China Morning', url:'https://www.scmp.com/rss/91/feed',                                    category:'Politics',      country:'China',         bias:'Political' },
  { name:'Global Times China',  url:'https://www.globaltimes.cn/rss/outbrain.xml',                         category:'Politics',      country:'China',         bias:'Political' },

  /* ── ECONOMICS ── */
  { name:'Reuters Business',    url:'https://feeds.reuters.com/reuters/businessNews',                      category:'Economics',     country:'Global',        bias:'Neutral'   },
  { name:'Bloomberg Markets',   url:'https://feeds.bloomberg.com/markets/news.rss',                        category:'Economics',     country:'Global',        bias:'Economic'  },
  { name:'Financial Times',     url:'https://www.ft.com/rss/home/uk',                                      category:'Economics',     country:'Europe',        bias:'Economic'  },
  { name:'The Economist',       url:'https://www.economist.com/finance-and-economics/rss.xml',             category:'Economics',     country:'Global',        bias:'Opinion'   },
  { name:'WSJ Economy',         url:'https://feeds.a.dj.com/rss/RSSEconomics.xml',                         category:'Economics',     country:'United States', bias:'Economic'  },
  { name:'Business Standard IN',url:'https://www.business-standard.com/rss/latest.rss',                   category:'Economics',     country:'India',         bias:'Economic'  },
  { name:'Economic Times IN',   url:'https://economictimes.indiatimes.com/rssfeeds/1310738219.cms',        category:'Economics',     country:'India',         bias:'Economic'  },
  { name:'Arab News Economy',   url:'https://www.arabnews.com/economy/rss.xml',                            category:'Economics',     country:'Saudi Arabia',  bias:'Economic'  },
  { name:'ProPakistani',        url:'https://propakistani.pk/feed/',                                        category:'Economics',     country:'Pakistan',      bias:'Neutral'   },
  { name:'Caixin China',        url:'https://www.caixinglobal.com/rss/101.xml',                             category:'Economics',     country:'China',         bias:'Economic'  },

  /* ── TECHNOLOGY ── */
  { name:'TechCrunch',          url:'https://techcrunch.com/feed/',                                        category:'Technology',    country:'United States', bias:'Neutral'   },
  { name:'The Verge',           url:'https://www.theverge.com/rss/index.xml',                              category:'Technology',    country:'United States', bias:'Opinion'   },
  { name:'Wired',               url:'https://www.wired.com/feed/rss',                                      category:'Technology',    country:'United States', bias:'Opinion'   },
  { name:'Ars Technica',        url:'https://feeds.arstechnica.com/arstechnica/index',                     category:'Technology',    country:'United States', bias:'Neutral'   },
  { name:'MIT Tech Review',     url:'https://www.technologyreview.com/feed/',                              category:'Technology',    country:'Global',        bias:'Neutral'   },
  { name:'BBC Technology',      url:'https://feeds.bbci.co.uk/news/technology/rss.xml',                    category:'Technology',    country:'Global',        bias:'Neutral'   },
  { name:'Reuters Technology',  url:'https://feeds.reuters.com/reuters/technologyNews',                    category:'Technology',    country:'Global',        bias:'Neutral'   },
  { name:'Hacker News',         url:'https://hnrss.org/frontpage',                                         category:'Technology',    country:'Global',        bias:'Neutral'   },
  { name:'Economic Times Tech', url:'https://economictimes.indiatimes.com/tech/rssfeeds/13357270.cms',    category:'Technology',    country:'India',         bias:'Economic'  },
  { name:'Tech in Asia',        url:'https://www.techinasia.com/feed',                                     category:'Technology',    country:'China',         bias:'Neutral'   },
  { name:'NDTV Gadgets',        url:'https://feeds.feedburner.com/gadgets360-latest',                      category:'Technology',    country:'India',         bias:'Neutral'   },

  /* ── ENERGY ── */
  { name:'Reuters Energy',      url:'https://feeds.reuters.com/reuters/energy',                            category:'Energy',        country:'Global',        bias:'Neutral'   },
  { name:'OilPrice.com',        url:'https://oilprice.com/rss/main',                                       category:'Energy',        country:'Global',        bias:'Economic'  },
  { name:'Energy Monitor',      url:'https://energymonitor.ai/feed/',                                      category:'Energy',        country:'Global',        bias:'Neutral'   },
  { name:'Arab News Energy',    url:'https://www.arabnews.com/energy/rss.xml',                             category:'Energy',        country:'Saudi Arabia',  bias:'Economic'  },
  { name:'Power Magazine',      url:'https://www.powermag.com/feed/',                                      category:'Energy',        country:'Global',        bias:'Neutral'   },
  { name:'Renewables Now',      url:'https://renewablesnow.com/news/feed/',                                category:'Energy',        country:'Global',        bias:'Neutral'   },
  { name:'Bloomberg Energy',    url:'https://feeds.bloomberg.com/energy/news.rss',                         category:'Energy',        country:'Global',        bias:'Economic'  },

  /* ── DEFENSE ── */
  { name:'Defense News',        url:'https://www.defensenews.com/arc/outboundfeeds/rss/?outputType=xml',  category:'Defense',       country:'United States', bias:'Neutral'   },
  { name:'Breaking Defense',    url:'https://breakingdefense.com/feed/',                                   category:'Defense',       country:'United States', bias:'Neutral'   },
  { name:'The Drive War Zone',  url:'https://www.thedrive.com/the-war-zone/feed',                          category:'Defense',       country:'Global',        bias:'Neutral'   },
  { name:'Indian Defence Rev.', url:'https://www.indiandefencereview.com/feed/',                           category:'Defense',       country:'India',         bias:'Political' },
  { name:'Jane\'s Defence',     url:'https://www.janes.com/feeds/news',                                   category:'Defense',       country:'Global',        bias:'Neutral'   },
  { name:'Army Technology',     url:'https://www.army-technology.com/feed/',                               category:'Defense',       country:'Global',        bias:'Neutral'   },
  { name:'Defence Blog',        url:'https://defence-blog.com/feed/',                                      category:'Defense',       country:'Global',        bias:'Neutral'   },

  /* ── INDUSTRY ── */
  { name:'Reuters Industry',    url:'https://feeds.reuters.com/reuters/industry',                          category:'Industry',      country:'Global',        bias:'Neutral'   },
  { name:'Manufacturing.net',   url:'https://www.manufacturing.net/rss',                                   category:'Industry',      country:'United States', bias:'Neutral'   },
  { name:'Industry Week',       url:'https://www.industryweek.com/rss',                                    category:'Industry',      country:'United States', bias:'Neutral'   },
  { name:'Bloomberg Industry',  url:'https://feeds.bloomberg.com/industries/news.rss',                     category:'Industry',      country:'Global',        bias:'Economic'  },
  { name:'Make in India News',  url:'https://www.makeinindia.com/rss',                                     category:'Industry',      country:'India',         bias:'Political' },
  { name:'China Manufacturing', url:'https://www.chinamanufacturing.net/feed',                             category:'Industry',      country:'China',         bias:'Economic'  },

  /* ── MATERIALS ── */
  { name:'Mining.com',          url:'https://www.mining.com/feed/',                                        category:'Materials',     country:'Global',        bias:'Economic'  },
  { name:'Metal Bulletin',      url:'https://www.metalbulletin.com/rss',                                   category:'Materials',     country:'Global',        bias:'Economic'  },
  { name:'Science Daily Mat.',  url:'https://www.sciencedaily.com/rss/matter_energy/materials_science.xml',category:'Materials',     country:'Global',        bias:'Neutral'   },
  { name:'Phys.org Materials',  url:'https://phys.org/rss-feed/material-sciences/',                        category:'Materials',     country:'Global',        bias:'Neutral'   },
  { name:'Steel Guru',          url:'https://steelguru.com/rss',                                           category:'Materials',     country:'Global',        bias:'Economic'  },
  { name:'Rare Earth Investor', url:'https://investingnews.com/daily/resource-investing/critical-metals-investing/rare-earth-investing/feed/', category:'Materials', country:'Global', bias:'Economic' },

  /* ── GLOBAL AFFAIRS ── */
  { name:'Foreign Affairs',     url:'https://www.foreignaffairs.com/rss.xml',                              category:'Global Affairs', country:'Global',       bias:'Opinion'   },
  { name:'CFR Analysis',        url:'https://www.cfr.org/rss/all',                                         category:'Global Affairs', country:'United States',bias:'Opinion'   },
  { name:'The Diplomat',        url:'https://thediplomat.com/feed/',                                       category:'Global Affairs', country:'Global',       bias:'Opinion'   },
  { name:'Asia Times',          url:'https://asiatimes.com/feed/',                                         category:'Global Affairs', country:'China',        bias:'Political' },
  { name:'Middle East Eye',     url:'https://www.middleeasteye.net/rss',                                   category:'Global Affairs', country:'Saudi Arabia', bias:'Political' },
  { name:'Voice of America',    url:'https://www.voanews.com/api/zmgqve$ypvi',                             category:'Global Affairs', country:'United States',bias:'Neutral'   },
  { name:'Euronews World',      url:'https://feeds.feedburner.com/euronews/en/news',                       category:'Global Affairs', country:'Europe',       bias:'Neutral'   },
  { name:'AP Top News',         url:'https://rsshub.app/apnews/topics/apf-topnews',                        category:'Global Affairs', country:'Global',       bias:'Neutral'   },
  { name:'UN News',             url:'https://news.un.org/feed/subscribe/en/news/all/rss.xml',              category:'Global Affairs', country:'Global',       bias:'Neutral'   },

  /* ── ADD MORE FEEDS BELOW THIS LINE ──
     Copy this template and fill in the details:

  { name:'Source Name',  url:'https://example.com/rss.xml',  category:'Politics',  country:'Global',  bias:'Neutral' },

  ── END OF ADD MORE SECTION ── */
];

/* ================================================================
   APPLICATION STATE
   ================================================================ */
const State = {
  allArticles:    [],      // every fetched article
  filtered:       [],      // articles after current filters
  alerts:         [],      // strategic alert cards
  currentCat:     'All',
  currentCountry: 'Global',
  searchQuery:    '',
  page:           1,
  loading:        false,
  darkMode:       true,
};

/* ================================================================
   DOM REFS
   ================================================================ */
const DOM = {
  get: id => document.getElementById(id),
};

/* ================================================================
   UTILITIES
   ================================================================ */
function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return (d.textContent || d.innerText || '').replace(/\s+/g,' ').trim();
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return '';
  const mins = Math.floor((Date.now() - d) / 60000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  if (mins < 1440)return `${Math.floor(mins/60)}h ago`;
  return `${Math.floor(mins/1440)}d ago`;
}

function detectBias(title) {
  for (const rule of BIAS_RULES) {
    if (rule.pattern.test(title)) return rule.bias;
  }
  return 'Neutral';
}

function extractKeywords(text) {
  return text.toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOPWORDS.has(w));
}

function toast(msg, duration = 3000) {
  const el = DOM.get('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  setTimeout(() => el.classList.remove('visible'), duration);
}

function setStatus(type, msg) {
  const el = DOM.get('statusMsg');
  if (!el) return;
  el.className = 'status-msg' + (type ? ' ' + type : '');
  el.innerHTML = type === 'loading'
    ? `<span class="spinner-inline"></span>${esc(msg)}`
    : esc(msg);
}

/* ================================================================
   FEED FETCHER
   ================================================================ */
async function fetchOneFeed(feed) {
  const url = `${RSS_PROXY}${encodeURIComponent(feed.url)}&count=20`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res  = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    return data.items.slice(0, 15).map(item => ({
      title:    (item.title || '').trim(),
      link:     item.link || '#',
      source:   feed.name,
      category: feed.category,
      country:  feed.country,
      bias:     detectBias(item.title || '') !== 'Neutral'
                  ? detectBias(item.title || '')
                  : feed.bias,
      date:     item.pubDate || '',
      image:    item.thumbnail || item.enclosure?.link || null,
      summary:  stripHtml(item.description || item.content || '').slice(0, 280),
    }));
  } catch (err) {
    // Silently fail on individual feeds
    return [];
  }
}

/* ── Load all feeds in batches of 8 ── */
async function loadAllFeeds() {
  if (State.loading) return;
  State.loading = true;
  State.allArticles = [];
  State.filtered    = [];
  State.alerts      = [];
  State.page        = 1;

  const grid = DOM.get('newsGrid');
  if (grid) grid.innerHTML = '';
  const lmBtn = DOM.get('loadMoreBtn');
  if (lmBtn) lmBtn.style.display = 'none';

  setStatus('loading', 'Establishing secure connections to global feeds…');
  updateStats(0, 0, 0, 0);

  const feeds = [...RSS_FEEDS].sort(() => Math.random() - .5);
  const BATCH = 8;

  for (let i = 0; i < feeds.length; i += BATCH) {
    const batch = feeds.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(fetchOneFeed));
    const newArts = results.flat();

    State.allArticles.push(...newArts);

    // Live update stats
    const srcCount = new Set(State.allArticles.map(a => a.source)).size;
    const catCount = new Set(State.allArticles.map(a => a.category)).size;
    updateStats(State.allArticles.length, srcCount, catCount, 0);
    setStatus('loading', `Receiving intelligence… ${State.allArticles.length} articles from ${srcCount} sources`);

    // Progressive render
    applyFilters(false);
    renderTrending();
    renderBrief();
    detectAlerts();
  }

  // Final sort by date
  State.allArticles.sort((a, b) => new Date(b.date) - new Date(a.date));
  applyFilters(true);
  renderTrending();
  renderBrief();
  detectAlerts();

  const srcCount = new Set(State.allArticles.map(a => a.source)).size;
  const catCount = new Set(State.allArticles.map(a => a.category)).size;
  updateStats(State.allArticles.length, srcCount, catCount, State.alerts.length);

  setStatus('', `✓ ${State.allArticles.length} articles · ${srcCount} sources · ${new Date().toLocaleTimeString()}`);
  State.loading = false;
  toast(`Intelligence feed updated — ${State.allArticles.length} articles loaded`);
}

/* ================================================================
   FILTER & RENDER
   ================================================================ */
function applyFilters(resetPage = true) {
  if (resetPage) State.page = 1;

  const q = State.searchQuery.toLowerCase();

  State.filtered = State.allArticles.filter(a => {
    const matchCat     = State.currentCat     === 'All'    || a.category === State.currentCat;
    const matchCountry = State.currentCountry === 'Global' || a.country  === State.currentCountry;
    const matchSearch  = !q ||
      a.title.toLowerCase().includes(q)   ||
      a.summary.toLowerCase().includes(q) ||
      a.source.toLowerCase().includes(q);
    return matchCat && matchCountry && matchSearch;
  });

  renderNews();
}

/* ── Render news cards ── */
function renderNews() {
  const grid = DOM.get('newsGrid');
  if (!grid) return;

  if (State.page === 1) grid.innerHTML = '';

  const start  = (State.page - 1) * PAGE_SIZE;
  const slice  = State.filtered.slice(start, start + PAGE_SIZE);

  if (State.filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>No articles match this filter.<br>Try a different category or country.</p>
      </div>`;
    const lmBtn = DOM.get('loadMoreBtn');
    if (lmBtn) lmBtn.style.display = 'none';
    DOM.get('filteredCount') && (DOM.get('filteredCount').textContent = '0');
    return;
  }

  slice.forEach((article, idx) => {
    grid.appendChild(buildCard(article, start + idx));
  });

  const lmBtn = DOM.get('loadMoreBtn');
  if (lmBtn) {
    const hasMore = State.filtered.length > State.page * PAGE_SIZE;
    lmBtn.style.display = hasMore ? 'inline-block' : 'none';
  }

  const fc = DOM.get('filteredCount');
  if (fc) fc.textContent = State.filtered.length;
}

/* ── Build one article card ── */
function buildCard(art, idx) {
  const card = document.createElement('article');
  card.className = 'a-card';
  card.style.animationDelay = `${Math.min((idx % PAGE_SIZE) * 0.045, 0.55)}s`;

  const cs = CAT_STYLE[art.category] || { color:'var(--amber)', bg:'var(--amber-dim)' };
  card.style.setProperty('--cat-color', cs.color);

  const emoji     = CAT_EMOJI[art.category] || '📰';
  const timeStr   = timeAgo(art.date);
  const biasClass = 'bias-' + art.bias;

  const imgPart = art.image
    ? `<img class="card-thumb" src="${esc(art.image)}" alt="" loading="lazy"
         onerror="this.parentNode.innerHTML='<div class=\\'card-thumb-placeholder\\'>${emoji}</div>'">`
    : `<div class="card-thumb-placeholder">${emoji}</div>`;

  card.innerHTML = `
    ${imgPart}
    <div class="card-body">
      <div class="card-meta-top">
        <span class="cat-pill" style="--cat-color:${cs.color};--cat-bg:${cs.bg}">
          ${emoji} ${esc(art.category)}
        </span>
        <span class="bias-badge ${biasClass}">${esc(art.bias)}</span>
      </div>
      <a class="card-headline" href="${esc(art.link)}" target="_blank" rel="noopener noreferrer">
        ${esc(art.title)}
      </a>
      ${art.summary ? `<p class="card-desc">${esc(art.summary)}</p>` : ''}
      <div class="card-footer">
        <div class="card-byline">
          <div class="card-source">${esc(art.source)}</div>
          ${timeStr ? `<div class="card-date">${esc(timeStr)}</div>` : ''}
        </div>
        <a class="read-btn" href="${esc(art.link)}" target="_blank" rel="noopener noreferrer">
          Read Full Article
        </a>
      </div>
    </div>
  `;
  return card;
}

/* ================================================================
   TRENDING TOPICS
   ================================================================ */
function renderTrending() {
  const el = DOM.get('trendingList');
  if (!el) return;

  const freq = {};
  State.allArticles.slice(0, 300).forEach(a => {
    extractKeywords(a.title).forEach(w => {
      freq[w] = (freq[w] || 0) + 1;
    });
  });

  const top = Object.entries(freq)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 12);

  if (!top.length) {
    el.innerHTML = '<div style="padding:.8rem 1rem;color:var(--text-3);font-size:.75rem;">Analysing headlines…</div>';
    return;
  }

  const max = top[0][1];
  el.innerHTML = top.map(([word, count], i) => `
    <div class="trend-row" onclick="searchFor('${word.replace(/'/g,'\\'')}')">
      <span class="trend-rank">#${i + 1}</span>
      <div class="trend-body">
        <span class="trend-word">${esc(word)}</span>
        <div class="trend-bar-bg">
          <div class="trend-bar-fill" style="width:${Math.round(count / max * 100)}%"></div>
        </div>
      </div>
      <span class="trend-count">${count}</span>
    </div>
  `).join('');
}

/* ================================================================
   DAILY GLOBAL BRIEF
   ================================================================ */
function renderBrief() {
  const el  = DOM.get('briefContent');
  const ts  = DOM.get('briefTs');
  if (!el || !State.allArticles.length) return;

  if (ts) ts.textContent = new Date().toLocaleString('en-US', {
    weekday:'short', month:'short', day:'numeric',
    hour:'2-digit', minute:'2-digit'
  });

  const cats = CATEGORIES.filter(c => c !== 'All');
  const items = cats.map(cat => {
    const art = State.allArticles.find(a => a.category === cat);
    if (!art) return '';
    return `
      <div class="brief-item">
        <div class="brief-cat">${CAT_EMOJI[cat] || ''} ${cat}</div>
        <div class="brief-headline">${esc(art.title.slice(0, 100))}${art.title.length > 100 ? '…' : ''}</div>
      </div>`;
  }).filter(Boolean);

  el.innerHTML = items.join('') || '<div style="padding:.8rem;color:var(--text-3);font-size:.8rem;">Loading brief…</div>';
}

/* ================================================================
   STRATEGIC ALERTS
   ================================================================ */
function detectAlerts() {
  const el = DOM.get('alertsBody');
  if (!el) return;

  const found = [];
  const seenPatterns = new Set();

  State.allArticles.slice(0, 200).forEach(art => {
    ALERT_RULES.forEach(rule => {
      if (rule.pattern.test(art.title) && !seenPatterns.has(rule.type + art.title.slice(0, 40))) {
        seenPatterns.add(rule.type + art.title.slice(0, 40));
        found.push({ type: rule.type, sev: rule.sev, text: art.title, source: art.source });
      }
    });
  });

  State.alerts = found.slice(0, 8);

  if (!State.alerts.length) {
    el.innerHTML = '<div class="no-alerts">⚡ No major strategic alerts detected</div>';
    return;
  }

  el.innerHTML = State.alerts.map((a, i) => `
    <div class="alert-card ${a.sev}" style="animation-delay:${i * 0.05}s">
      <div class="alert-type">${esc(a.type)}</div>
      <div class="alert-text">${esc(a.text.slice(0, 110))}${a.text.length > 110 ? '…' : ''}</div>
      <div class="alert-source">via ${esc(a.source)}</div>
    </div>
  `).join('');
}

/* ================================================================
   STATS PANEL
   ================================================================ */
function updateStats(articles, sources, cats, alerts) {
  const set = (id, val) => { const el = DOM.get(id); if (el) el.textContent = val; };
  set('statArticles', articles);
  set('statSources',  sources);
  set('statCats',     cats);
  set('statAlerts',   alerts);
}

/* ================================================================
   UI BUILDERS — Category & Country nav
   ================================================================ */
function buildCategoryNav() {
  const nav = DOM.get('catNav');
  if (!nav) return;
  nav.innerHTML = CATEGORIES.map(cat => `
    <button class="f-btn${cat === 'All' ? ' active' : ''}"
            data-cat="${cat}"
            onclick="setCategory('${cat}', this)">
      ${cat !== 'All' ? (CAT_EMOJI[cat] || '') + ' ' : ''}${cat}
    </button>
  `).join('');
}

function buildCountryNav() {
  const nav = DOM.get('countryNav');
  if (!nav) return;
  nav.innerHTML = COUNTRIES.map(c => `
    <button class="c-btn${c.id === 'Global' ? ' active' : ''}"
            data-country="${c.id}"
            onclick="setCountry('${c.id}', this)">
      <span class="c-flag">${c.flag}</span>${c.id}
    </button>
  `).join('');
}

/* ================================================================
   USER INTERACTIONS
   ================================================================ */
function setCategory(cat, btn) {
  State.currentCat = cat;
  document.querySelectorAll('.f-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyFilters();
  scrollToNews();
}

function setCountry(country, btn) {
  State.currentCountry = country;
  document.querySelectorAll('.c-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyFilters();
}

function handleSearch(e) {
  State.searchQuery = (e.target.value || '').trim();
  applyFilters();
}

function searchFor(keyword) {
  State.searchQuery = keyword;
  const input = DOM.get('searchInput');
  if (input) input.value = keyword;
  applyFilters();
  scrollToNews();
}

function loadMore() {
  State.page++;
  renderNews();
}

function scrollToNews() {
  const el = DOM.get('newsSection');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── Dark mode ── */
function toggleDarkMode() {
  State.darkMode = !State.darkMode;
  document.documentElement.setAttribute('data-theme', State.darkMode ? 'dark' : 'light');
  const btn = DOM.get('darkBtn');
  if (btn) btn.textContent = State.darkMode ? '☀️' : '🌙';
  localStorage.setItem('gsn-theme', State.darkMode ? 'dark' : 'light');
}

/* ── Refresh with spin animation ── */
function refreshFeeds() {
  const btn = DOM.get('refreshBtn');
  if (btn) {
    btn.classList.add('spin-active');
    setTimeout(() => btn.classList.remove('spin-active'), 700);
  }
  loadAllFeeds();
}

/* ================================================================
   INIT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ── Theme ── */
  const savedTheme  = localStorage.getItem('gsn-theme');
  const prefDark    = window.matchMedia('(prefers-color-scheme: dark)').matches;
  State.darkMode    = savedTheme ? savedTheme === 'dark' : prefDark;
  document.documentElement.setAttribute('data-theme', State.darkMode ? 'dark' : 'light');
  const darkBtn = DOM.get('darkBtn');
  if (darkBtn) darkBtn.textContent = State.darkMode ? '☀️' : '🌙';

  /* ── Build nav ── */
  buildCategoryNav();
  buildCountryNav();

  /* ── Wire search ── */
  const searchInput = DOM.get('searchInput');
  if (searchInput) searchInput.addEventListener('input', handleSearch);

  /* ── Wire load more ── */
  const lmBtn = DOM.get('loadMoreBtn');
  if (lmBtn) lmBtn.addEventListener('click', loadMore);

  /* ── Set today's date header ── */
  const dateEl = DOM.get('todayDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday:'long', year:'numeric', month:'long', day:'numeric'
    });
  }

  /* ── Start fetching ── */
  loadAllFeeds();
});
