export const PROJECTS = [
  {
    id: 'ronaraiksa',
    slug: 'ronarai',
    name: 'Ronarai',
    category: 'Restaurant website',
    group: 'Websites',
    role: 'UI/UX design & front-end development',
    link: 'https://ronaraiksa.com/',
    alt: 'Ronarai’s red and white restaurant website on a laptop',
    headline: 'Finding a dish on a small screen',
    brief: 'A restaurant menu needs to work on a phone, often while someone is deciding what to order. The site also had to introduce the restaurant to first-time visitors.',
    decision: 'I gave the menu a direct route from the home page and grouped dishes by category. I kept the photos and dish names in the same place on each card so people could scan the menu as they scrolled.',
    delivery: 'I designed the flow and reusable components in Figma, then built the responsive site with HTML, CSS, Bootstrap and JavaScript.',
    detail: 'Menu categories and food photography on the Ronarai website',
    stack: ['Figma', 'HTML5', 'CSS3', 'Bootstrap', 'JavaScript'],
    summary: 'Mobile-first restaurant website and visual menu built so guests can scan dishes fast while deciding what to order.',
    tags: ['ronarai', 'restaurant', 'food', 'menu', 'saudi', 'ksa', 'bootstrap', 'website', 'hospitality']
  },
  {
    id: 'nadvora',
    slug: 'nadvora',
    name: 'Nadvora',
    category: 'Travel & hospitality',
    group: 'Websites',
    role: 'Web design & front-end development',
    link: 'https://nadvoratravel.vercel.app/',
    alt: 'Nadvora travel homepage on a desktop monitor',
    headline: 'From a landscape to a shortlist',
    brief: 'A travel site has to give people a feel for a place and help them narrow down where to stay.',
    decision: 'I let landscape photography lead the opening screen and kept the copy short. On the destination page, I moved the filters close to the results and used a consistent structure for comparing stays.',
    delivery: 'I designed and built a responsive travel concept with a destination directory and accommodation pages.',
    detail: 'The destination and accommodation directory on a laptop',
    stack: ['Figma', 'HTML5', 'CSS3', 'JavaScript'],
    summary: 'Responsive travel storefront with a destination directory and consistent stay comparison views.',
    tags: ['nadvora', 'travel', 'hotel', 'stay', 'hospitality', 'booking', 'directory', 'website']
  },
  {
    id: 'finora',
    slug: 'finora',
    name: 'Finora',
    category: 'Personal finance dashboard',
    group: 'Products',
    role: 'Product design & development',
    link: 'https://finorapersonal.vercel.app/',
    alt: 'Finora’s personal finance dashboard with spending charts',
    headline: 'A monthly picture of personal spending',
    brief: 'I wanted a monthly overview that could answer two questions quickly. How much money is left, and where it went?',
    decision: 'I separated the balance and monthly totals from the detail views. A trend line shows change over time, while the spending breakdown lets someone investigate categories without reading a long transaction list.',
    delivery: 'I built this personal project with React and Recharts, including budgets, savings goals, recurring transactions and CSV exports.',
    detail: 'A second view of the Finora dashboard and its reports',
    stack: ['React', 'Recharts', 'Figma', 'JavaScript', 'CSV Exports'],
    summary: 'A personal finance dashboard built to answer two questions quickly: how much money is left, and where it went.',
    tags: ['finora', 'finance', 'dashboard', 'react', 'recharts', 'product', 'budget', 'app', 'chart', 'saas']
  },
  {
    id: 'gemini',
    slug: 'gemini-music-award',
    name: 'Gemini Music Award',
    category: 'Event & audition website',
    group: 'Websites',
    role: 'UI/UX design & front-end development',
    link: 'https://geminimusicaward.com/',
    alt: 'Gemini Music Talent Hunt’s black and gold website on a laptop',
    headline: 'Finding the right audition category',
    brief: 'The Gemini National Music Talent Hunt had five age categories. Entrants and parents needed to find the right group, check the rules and start an audition application.',
    decision: 'I paired registration with a direct link to the rules. I gave the age ranges a consistent layout so families could check eligibility before opening an application.',
    delivery: 'I built responsive audition pages alongside the jury profiles, event highlights, rewards and image carousel.',
    detail: 'Gemini audition landing page displayed on a phone',
    stack: ['Figma', 'Responsive Web', 'HTML5', 'CSS3', 'JavaScript'],
    summary: 'Event showcase & audition platform for the Gemini National Music Talent Hunt covering five age categories.',
    tags: ['gemini', 'music', 'award', 'event', 'audition', 'talent', 'website']
  },
  {
    id: 'freshcart',
    slug: 'freshcart',
    name: 'FreshCart',
    category: 'Grocery e-commerce',
    group: 'E-commerce',
    role: 'UI/UX design & development',
    link: 'https://freshcartgrocery.vercel.app/',
    alt: 'FreshCart grocery storefront shown on a laptop outdoors',
    headline: 'Building a grocery basket in fewer steps',
    brief: 'Grocery shoppers often need several things in one visit. I wanted to make it easy to move between departments and add products without opening every item.',
    decision: 'I used recognisable food photography for categories and kept prices, quantities and add controls in predictable positions. The same product layout carries across offers and category pages.',
    delivery: 'I designed and built this shopping project with a product catalogue, cart, checkout flow and an admin area for managing products.',
    detail: 'FreshCart category, offer and product layouts',
    stack: ['Figma', 'E-commerce UI', 'Front-End Dev', 'Cart & Admin Flow'],
    summary: 'Fast grocery storefront designed for shoppers picking multiple items across departments without losing speed.',
    tags: ['freshcart', 'grocery', 'ecommerce', 'e-commerce', 'shop', 'store', 'cart', 'checkout', 'admin']
  },
  {
    id: 'styleora',
    slug: 'styleora',
    name: 'Styleora',
    category: 'Fashion e-commerce',
    group: 'E-commerce',
    role: 'Web design & front-end development',
    link: 'https://styleorashop.vercel.app/',
    alt: 'Styleora fashion store with editorial campaign imagery',
    headline: 'From campaign imagery to a collection',
    brief: 'For this fashion storefront, I wanted the first screen to feel like a campaign while still giving shoppers a clear route to the collection.',
    decision: 'I kept the navigation short and placed the collection title over the photograph. Further down the page, consistent product images and restrained type make individual pieces easier to compare.',
    delivery: 'I designed and built the responsive storefront, including collection banners and product browsing layouts.',
    detail: null,
    stack: ['Figma', 'Editorial Storefront', 'HTML5', 'CSS3', 'JavaScript'],
    summary: 'Campaign-driven fashion storefront pairing bold lookbook imagery with clean collection browsing.',
    tags: ['styleora', 'fashion', 'clothing', 'ecommerce', 'e-commerce', 'shop', 'storefront', 'editorial']
  }
];

export const TOOL_GROUPS = [
  ['Design', [['figma', 'Figma'], ['photoshop', 'Photoshop'], ['canva', 'Canva']]],
  ['Development', [['html5', 'HTML'], ['css3', 'CSS3'], ['javascript', 'JavaScript'], ['react', 'React']]],
  ['AI & Productivity', [['antigravity', 'Antigravity'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['claude', 'Claude'], ['codex', 'Codex'], ['notion', 'Notion']]],
  ['Version Control & Hosting', [['git', 'Git'], ['github', 'GitHub'], ['vercel', 'Vercel']]]
];

export const BOWL_TOOLS = [
  ['figma', 'Figma'], ['photoshop', 'Adobe Photoshop'], ['canva', 'Canva'], ['html5', 'HTML5'],
  ['css3', 'CSS3'], ['javascript', 'JavaScript'], ['react', 'React'], ['antigravity', 'Antigravity'],
  ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['claude', 'Claude'], ['notion', 'Notion'],
  ['codex', 'Codex'], ['git', 'Git'], ['github', 'GitHub'], ['vercel', 'Vercel']
];

export const HOME_SERVICES = [
  [
    'UI/UX design',
    'We’ll map out what visitors need to do, test the flow in a clickable Figma prototype, and refine the screens before development. You’ll get an editable file with reusable components.'
  ],
  [
    'Website design',
    'I’ll plan the pages around your content, then design layouts for mobile and desktop. I’ll show how menus, forms and transitions should behave across screen sizes.'
  ],
  [
    'Front-end development',
    'I turn Figma or Photoshop designs into responsive pages using HTML, CSS and JavaScript. I check keyboard navigation, mobile layouts and loading performance before handoff.'
  ],
  [
    'Dashboard redesign',
    'I’ll review everyday tasks with your team and simplify tables, forms and navigation. For existing products, I can implement the changes inside your current interface.'
  ]
];

export const SERVICE_ITEMS = [
  {
    name: 'UI/UX design',
    sym: 'svc-uiux',
    art: '/assets/service-uiux.png',
    body: 'I map out how people move through your product and turn the key tasks into a clickable prototype. You get editable Figma screens, interaction notes and a reusable set of components.',
    linkTo: '/works/finora',
    linkLabel: 'See Finora'
  },
  {
    name: 'Website design',
    sym: 'svc-web',
    art: '/assets/service-web.png',
    body: 'I organise the content around what a visitor came to do, from finding a menu to choosing a destination. I design the navigation, page layouts and mobile states together.',
    linkTo: '/works/nadvora',
    linkLabel: 'See Nadvora'
  },
  {
    name: 'Front-end development',
    sym: 'svc-code',
    art: '/assets/service-code.png',
    body: 'I build responsive pages from Figma or Photoshop files. The handoff includes the source code, optimised assets and a walkthrough of how to update the content.',
    linkTo: '/works/gemini-music-award',
    linkLabel: 'See Gemini Music Award'
  },
  {
    name: 'Dashboard redesign',
    sym: 'svc-dash',
    art: '/assets/service-dashboard.png',
    body: 'I work through the existing workflows with your team, then refine the navigation, filters, tables and forms. I can also implement the changes within your current front end.',
    linkTo: '/about',
    linkLabel: 'My ERP experience'
  }
];

export const HOW_WE_WORK = [
  ['Define the brief', 'We agree on the audience, essential pages, deadlines and what you need at handoff. I use these decisions to outline the scope and estimate the work.'],
  ['Test the flow', 'I sketch the key screens and share a clickable prototype. We walk through the most important task together before refining the visual design.'],
  ['Build and review', 'I build the agreed screens and check how navigation, forms and content behave on different screen sizes. We review the working version together.'],
  ['Hand over the files', 'You receive the agreed design files or code, plus notes on components, content updates and deployment.']
];

export const PROFILE = {
  name: 'Muhammed K',
  title: 'UI/UX Designer & Front-End Developer',
  location: 'Kerala, India (IST)',
  email: 'muhammedklkm@gmail.com',
  whatsapp: '+91 96562 16086',
  whatsappUrl: 'https://wa.me/919656216086',
  linkedin: 'https://www.linkedin.com/in/kmuhammed/',
  github: 'https://github.com/muhammedklk',
  cv: '/assets/Muhammed-K-CV.pdf',
  experience: [
    {
      company: 'Duplex Solutions Co',
      period: 'February – July 2026 · Manjeri',
      role: 'UI/UX Designer',
      details: 'Redesigned the BizDot ERP dashboard and internal pages in Figma, then updated the existing interface. Also designed and built responsive websites for clients in Saudi Arabia, the UAE and Qatar.'
    },
    {
      company: 'Febno Technologies',
      period: 'January – February 2026 · Calicut',
      role: 'UI/UX Design Intern',
      details: 'Created wireframes and reusable components, then translated Figma layouts into responsive pages using HTML, CSS, JavaScript and Bootstrap.'
    }
  ],
  education: [
    { period: '2025 · Techno Dot Academy', title: 'Skill Diploma in UI/UX Designing' },
    { period: '2022 – 2025 · Sree Narayana Guru Open University', title: 'BA in Arabic' }
  ],
  tools: {
    Design: ['Figma', 'Photoshop', 'Canva'],
    Development: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap'],
    AI: ['Antigravity', 'ChatGPT', 'Gemini', 'Claude', 'Codex', 'Notion'],
    Shipping: ['Git', 'GitHub', 'Vercel']
  },
  services: [
    ['UI/UX Design', 'Clickable Figma prototypes, user flows, wireframes, and reusable design systems (seen in Finora & BizDot ERP).'],
    ['Website Design', 'Conversion-focused marketing & business websites built around mobile navigation (like Ronarai & Nadvora).'],
    ['Front-End Development', 'Responsive production pages from Figma/Photoshop files using HTML, CSS, JavaScript, React & Bootstrap.'],
    ['Dashboard Redesign', 'Simplifying dense ERP/SaaS tables, filters, forms, and reports in Figma and live front-end code.']
  ],
  workflow: [
    '1. Define the brief — align on audience, core pages, timeline, and deliverables.',
    '2. Test the flow — build a clickable Figma prototype for the most important user journeys.',
    '3. Build & review — implement responsive screens across desktop and phone widths.',
    '4. Hand over — deliver Figma files, clean front-end code, assets, and update notes.'
  ]
};
