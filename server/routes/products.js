const router = require('express').Router();

const PRODUCTS = [
  {
    id: 'elite-baltop',
    name: 'ELITE Baltop',
    tagline: 'Professional baltop system, 100% customizable',
    description: 'ELITE Baltop is an advanced economy leaderboard plugin that turns a simple baltop command into a fully interactive, cinematic experience for modern Minecraft servers. Real-time balance tracking, smooth zero-lag navigation, and a stunning customizable GUI.',
    price: 4.99,
    version: 'v3.1.17.9',
    purchases: 11,
    downloads: 16,
    views: 2614,
    rating: 5.0,
    reviews: 7,
    published: '2025-10-10',
    updated: '2026-02-17',
    bbb_url: 'https://builtbybit.com/resources/elite-baltop.79513/',
    tags: ['Economy','GUI','Core','Folia','Paper','Purpur'],
    features: [
      'Real-time balance leaderboard GUI',
      'Instant player search via anvil GUI',
      'Discord live leaderboard webhooks',
      'MySQL & YAML storage',
      'PlaceholderAPI support',
      '18 language translations',
      'Zero-lag async architecture',
      '51 updates & counting'
    ]
  },
  {
    id: 'elite-rtp',
    name: 'ELITE RTP',
    tagline: 'Professional RTP system, 100% customizable',
    description: 'ELITE RTP is an advanced random teleport plugin that transforms basic /rtp into a fully interactive, cinematic experience. Instant teleports with smart location pre-generation, smooth zero-lag navigation, and a stunning customizable GUI showcasing world options.',
    price: 5.99,
    version: 'v2.4.1',
    purchases: 9,
    downloads: 11,
    views: 1134,
    rating: 5.0,
    reviews: 5,
    published: '2025-10-20',
    updated: '2026-02-12',
    bbb_url: 'https://builtbybit.com/resources/elite-rtp.79591/',
    tags: ['Economy','World','GUI','Survival','Paper','Folia'],
    features: [
      'Smart location pre-generation cache',
      'Multi-world support with world selector GUI',
      'Premium tier & permission system',
      'Vault economy integration (paid teleports)',
      'Discord webhook integration',
      'PlaceholderAPI support',
      'Warmup & cooldown system',
      '10 updates & counting'
    ]
  },
  {
    id: 'elite-pay-core',
    name: 'ELITE Pay Core',
    tagline: 'Professional Payments System, 100% customizable',
    description: 'ELITE Pay Core is an advanced payment and transaction management plugin that transforms basic money transfers into a fully interactive, professional economy system. Accurate transaction history tracking, seamless GUI navigation, and a beautifully customizable interface.',
    price: 3.99,
    version: 'v1.1.3',
    purchases: 1,
    downloads: 3,
    views: 392,
    rating: 5.0,
    reviews: 1,
    published: '2026-01-17',
    updated: '2026-02-11',
    bbb_url: 'https://builtbybit.com/resources/elite-pay-core.82433/',
    tags: ['Economy','GUI','Reward','Folia','Paper','Purpur'],
    features: [
      'Full transaction history GUI',
      'Payment request & confirmation system',
      'Three Discord notification types',
      'MySQL & YAML storage',
      'PlaceholderAPI support',
      'Admin money management commands',
      'Immersive sound effects per action',
      'Anti-fraud rate limiting'
    ]
  }
];

router.get('/', (req, res) => res.json({ products: PRODUCTS }));
router.get('/:id', (req, res) => {
  const p = PRODUCTS.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json({ product: p });
});

module.exports = router;
