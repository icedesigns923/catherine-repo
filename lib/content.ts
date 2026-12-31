import { ServiceSlug } from './routes';

export interface ServiceDetail {
  id: string;
  number: string;
  slug: ServiceSlug;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  whoItHelps: string[];
  commonProblems: string[];
  whatIceDoes: string[];
  deliverables: string[];
  processSteps: { step: string; detail: string }[];
  expectedOutcomes: string[];
  faqs: { question: string; answer: string }[];
  relatedPostSlugs: string[];
}

export interface CategorySeed {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export interface PostSeed {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  categoryId: string;
  categoryName: string;
  authorName: string;
  featuredImage: string;
  featuredImageAlt: string;
  videoUrl?: string;
  seoTitle: string;
  metaDescription: string;
  relatedServiceSlug: ServiceSlug;
  readTime: string;
  publishedAt: string;
  status: 'published';
}

export interface SoftwareSeed {
  id: string;
  name: string;
  slug: string;
  category: string;
  summary: string;
  bestFor: string;
  strengths: string;
  limitations: string;
  pricingNote: string;
  status: 'published';
  displayOrder: number;
}

export const SME_PROBLEMS = [
  {
    number: '01',
    title: 'Uncertain Profit & Delayed Records',
    detail:
      'Sales hit the bank or POS daily, yet owners still cannot verify weekly profit because expenses, credit sales, and supplier bills are scattered across notebooks and personal transfers.',
  },
  {
    number: '02',
    title: 'Stock Balances Built on Estimates',
    detail:
      'Closing inventory relies on assumptions instead of disciplined physical counts, leaving shrink, expired items, and unexplained stock variances undiscovered for months.',
  },
  {
    number: '03',
    title: 'Untracked Production Yields & Wastage',
    detail:
      'Juice producers, restaurants, and food manufacturers often lack consistent batch recipes, making it hard to measure raw material usage against actual finished output.',
  },
  {
    number: '04',
    title: 'Software That Staff Avoid Using',
    detail:
      'Accounting, POS, and inventory tools are purchased and abandoned because charts of accounts, item catalogues, and staff workflows were never configured around real Nigerian SME operations.',
  },
  {
    number: '05',
    title: 'Owner-Dependent Daily Operations',
    detail:
      'Every approval, price check, or supplier payment waits on the business owner because roles, checklists, and reconciliation routines are not documented or enforced.',
  },
  {
    number: '06',
    title: 'Advice Without Practical Follow-Through',
    detail:
      'Business owners need hands-on setup, clean reporting templates, staff coaching, and ongoing periodic reviews—not generic slides or one-off software recommendations.',
  },
];

export const WHO_WE_HELP = [
  {
    sector: 'Food, Beverage & Small-Scale Manufacturing',
    examples: 'Juice producers, bakeries, packaged food makers, light manufacturing units',
    focus: 'Raw material tracking, recipe bills of materials, batch yield logs, wastage controls, and unit production costing.',
  },
  {
    sector: 'Restaurants & Hospitality Businesses',
    examples: 'Quick-service restaurants, cafés, dining outlets, central kitchens, catering',
    focus: 'POS-to-bank reconciliation, daily kitchen stock counts, portion costing, and supplier payable tracking.',
  },
  {
    sector: 'Retail, Wholesale & Distribution Businesses',
    examples: 'Supermarkets, beverage distributors, FMCG wholesalers, multi-branch shops',
    focus: 'SKU master setup, reorder alerts, goods-received notes, cycle counting, and customer credit control.',
  },
  {
    sector: 'Professional Services & Growing SMEs',
    examples: 'Clinics, logistics firms, agencies, workshops, and expanding service businesses',
    focus: 'Clean invoicing, expense approval routines, monthly profit reporting, and customised digital workflows.',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discover',
    detail: 'We review how sales, cash, stock, production, and approvals actually move through your business today—identifying gaps and immediate risks.',
  },
  {
    step: '02',
    title: 'Recommend',
    detail: 'You receive a practical scope prioritising financial controls, record routines, and only the software tools that fit your team and budget.',
  },
  {
    step: '03',
    title: 'Set Up',
    detail: 'We configure your chart of accounts, SKU catalogue, recipes/BOMs, tracking sheets, or selected software with clean opening balances.',
  },
  {
    step: '04',
    title: 'Train',
    detail: 'Role-by-role coaching ensures cashiers, storekeepers, production leads, and supervisors know their exact daily and weekly routines.',
  },
  {
    step: '05',
    title: 'Review & Support',
    detail: 'Through structured monthly check-ins, variance reviews, and our client portal, your team stays consistent long after initial setup.',
  },
];

export const SERVICES_DATA: ServiceDetail[] = [
  {
    id: 'svc-bookkeeping',
    number: '01',
    slug: 'bookkeeping-financial-management',
    title: 'Bookkeeping & Financial Management',
    shortTitle: 'Bookkeeping & Finance',
    summary:
      'Establish disciplined daily sales and expense capture, bank and POS reconciliations, payables/receivables tracking, and clear monthly profit reporting.',
    description:
      'Many growing Nigerian SMEs generate steady revenue without knowing their true monthly margin. We structure your bookkeeping workflows so every naira entering or leaving cash, POS, and bank accounts is recorded, categorised, and reconciled on schedule.',
    imageUrl: '/images/service_finance_review_1796765481151.jpg',
    imageAlt: 'Nigerian business managers reviewing financial reconciliations and monthly expense reports',
    ctaLabel: 'Discuss Bookkeeping Setup',
    whoItHelps: [
      'Food & beverage businesses handling multiple POS terminals, cash, and bank transfers',
      'Wholesalers and retailers managing supplier credit and customer receivables',
      'Owners who rely on bank balance checks instead of reliable profit-and-loss statements',
    ],
    commonProblems: [
      'Unreconciled POS settlements, transfer disputes, and missing bank charges',
      'Personal and business expenses mixed in the same operational account',
      'Overdue supplier invoices or uncollected customer balances',
      'Late or inaccurate financial figures when applying for supplier terms or loans',
    ],
    whatIceDoes: [
      'Design a clear, SME-appropriate chart of accounts separating cost of goods sold from overheads',
      'Set up daily sales, cash, POS, and transfer reconciliation routines',
      'Establish supplier payable and customer receivable ageing schedules',
      'Produce monthly financial summaries covering revenue, margins, expenses, and cash movement',
    ],
    deliverables: [
      'Customised Chart of Accounts & Expense Classification Guide',
      'Daily Sales & POS Reconciliation Checklist',
      'Accounts Receivable & Payable Tracker',
      'Monthly Management Financial Summary Template & Review',
    ],
    processSteps: [
      { step: 'Week 1', detail: 'Audit current bank statements, POS logs, cash books, and expense records.' },
      { step: 'Week 2', detail: 'Structure chart of accounts, opening balances, and daily capture templates.' },
      { step: 'Week 3–4', detail: 'Train finance/admin staff and run supervised weekly reconciliations.' },
    ],
    expectedOutcomes: [
      'Consistent visibility into weekly cash position and monthly gross margin',
      'Faster detection of uncredited POS settlements or duplicate supplier payments',
      'Audit-ready financial records prepared systematically every month',
    ],
    faqs: [
      {
        question: 'Do we need expensive accounting software before starting?',
        answer:
          'No. We help you evaluate whether clean structured spreadsheets or an accessible SME accounting tool fits your transaction volume best before you spend on licences.',
      },
      {
        question: 'Can ICE work alongside our existing external auditor or tax consultant?',
        answer:
          'Yes. Clean weekly bookkeeping and reconciled schedules make annual tax filings and statutory audits much smoother and less costly.',
      },
    ],
    relatedPostSlugs: [
      'daily-pos-and-bank-reconciliation-for-nigerian-smes',
      'separating-gross-margin-from-cash-flow-in-food-businesses',
    ],
  },
  {
    id: 'svc-inventory',
    number: '02',
    slug: 'inventory-stock-management',
    title: 'Inventory & Stock Management',
    shortTitle: 'Inventory & Stock',
    summary:
      'Stop relying on stock estimates. Implement clean SKU coding, goods-received verification, physical count schedules, and variance investigation routines.',
    description:
      'Inventory is often the largest tie-up of working capital in retail, wholesale, and food businesses. We help you replace guesswork with reliable item codes, receiving logs, stock movement controls, and routine physical counts.',
    imageUrl: '/images/service_inventory_warehouse_1796765480558.jpg',
    imageAlt: 'Inventory officer verifying neatly labelled cartons on warehouse racks with a tablet',
    ctaLabel: 'Fix Stock Control',
    whoItHelps: [
      'Supermarkets, retail shops, and multi-branch outlets experiencing shrink',
      'Beverage distributors and FMCG wholesalers tracking cartons, crates, and single units',
      'Restaurants and juice producers managing perishable ingredients and packaging stock',
    ],
    commonProblems: [
      'Book stock quantities never match what is physically sitting on the shelves',
      'Frequent stock-outs on fast-moving items while slow stock ties up cash',
      'No formal receiving check when suppliers deliver short quantities or damaged goods',
      'Confusion between bulk purchase units (cartons/bags) and selling units (pieces/bottles)',
    ],
    whatIceDoes: [
      'Standardise item names, SKU codes, unit-of-measure conversions, and bin locations',
      'Establish Goods Received Notes (GRN), stock transfer slips, and wastage logs',
      'Design weekly cycle counts for high-value items and monthly full stocktakes',
      'Investigate root causes of variances across purchasing, storage, and sales',
    ],
    deliverables: [
      'Clean Master SKU Catalogue with Reorder Levels',
      'Receiving, Issue & Stock Transfer Control Forms',
      'Cycle Count & Physical Stocktake Standard Operating Procedure',
      'Monthly Stock Variance & Slow-Moving Inventory Report',
    ],
    processSteps: [
      { step: 'Phase 1', detail: 'Physical walkthrough of store/warehouse and clean-up of item master list.' },
      { step: 'Phase 2', detail: 'Baseline physical stock count and opening balance verification.' },
      { step: 'Phase 3', detail: 'Roll out movement controls, reorder thresholds, and variance reviews.' },
    ],
    expectedOutcomes: [
      'Measurable reduction in unexplained stock discrepancies over successive count cycles',
      'Better purchasing discipline driven by actual stock turnover rather than guesswork',
      'Clear accountability between storekeepers, kitchen/production teams, and sales staff',
    ],
    faqs: [
      {
        question: 'How do you handle items bought in bulk and sold in smaller units?',
        answer:
          'We configure clear unit-of-measure rules (e.g., 25kg bag to grams, or crate of 24 bottles to single units) so stock balances remain accurate at every stage.',
      },
      {
        question: 'Will we have to shut down operations for days to count stock?',
        answer:
          'Not necessarily. We structure fast category-by-category cycle counts alongside scheduled stocktakes so disruption stays minimal.',
      },
    ],
    relatedPostSlugs: [
      'why-physical-stock-counts-fail-and-how-to-run-cycle-counts',
      'controlling-packaging-and-ingredient-shrink-in-beverage-smes',
    ],
  },
  {
    id: 'svc-production',
    number: '03',
    slug: 'production-manufacturing-management',
    title: 'Production & Manufacturing Management',
    shortTitle: 'Production & Costing',
    summary:
      'Connect raw material issues to batch recipes, monitor yields and wastage accurately, track finished goods, and know your true unit production cost.',
    description:
      'For juice makers, bakeries, food processors, and small manufacturers, profit hides or leaks on the production floor. We build structured production logging from raw material requisition through batch yields, wastage recording, and finished-goods handover.',
    imageUrl: '/images/service_beverage_production_1796765480898.jpg',
    imageAlt: 'Production supervisor logging batch yield and raw material usage in a clean beverage facility',
    ctaLabel: 'Organise Production Tracking',
    whoItHelps: [
      'Juice, smoothie, zobo, yoghurt, and bottled beverage producers',
      'Food manufacturers, bakeries, spice processors, and central kitchens',
      'Light manufacturing SMEs transforming raw materials and packaging into finished SKUs',
    ],
    commonProblems: [
      'Raw materials disappear faster than finished product output can explain',
      'Product selling prices are set without knowing current unit cost of ingredients, packaging, and fuel',
      'Spoilage, broken bottles, or rejected batches are hidden instead of recorded',
      'No structured handover between storekeeper, production lead, and dispatch team',
    ],
    whatIceDoes: [
      'Document standardised Bills of Materials (BOMs) and batch recipes per SKU',
      'Set up raw material requisition slips and batch production yield sheets',
      'Track production wastage, packaging loss, and finished-goods transfer to warehouse',
      'Build dynamic unit-costing calculators reflecting current input prices',
    ],
    deliverables: [
      'Standardised Recipe / Bill of Materials (BOM) Register',
      'Batch Production & Yield Variance Log',
      'Raw Material Requisition & Finished Goods Handover Workflow',
      'Unit Production Cost & Margin Sensitivity Sheet',
    ],
    processSteps: [
      { step: 'Step 1', detail: 'Observe live production batches and measure actual input-to-output yields.' },
      { step: 'Step 2', detail: 'Build BOMs, wastage thresholds, and unit-costing sheets.' },
      { step: 'Step 3', detail: 'Train supervisors and implement weekly batch variance reviews.' },
    ],
    expectedOutcomes: [
      'Clear unit cost visibility before adjusting wholesale or retail prices',
      'Early visibility into abnormal ingredient usage or packaging loss',
      'Traceable movement from raw store to production batch to finished goods',
    ],
    faqs: [
      {
        question: 'What if ingredient prices fluctuate weekly in the market?',
        answer:
          'Our unit-costing templates link directly to latest purchase prices so you see margin impact immediately whenever fruit, sugar, bottle, or diesel prices shift.',
      },
    ],
    relatedPostSlugs: [
      'how-juice-and-food-producers-calculate-true-unit-cost',
      'controlling-packaging-and-ingredient-shrink-in-beverage-smes',
    ],
  },
  {
    id: 'svc-software',
    number: '04',
    slug: 'business-software-implementation',
    title: 'Business Software Setup & Implementation',
    shortTitle: 'Software Implementation',
    summary:
      'Select, configure, and roll out accounting, POS, or inventory software that matches your real workflows—without paying for bloated features you will never use.',
    description:
      'Buying software does not automatically create business control. We assess your needs objectively, recommend suitable tools, configure opening data cleanly, test workflows with your team, and support go-live.',
    imageUrl: '/images/hero_sme_operations_1796765481255.jpg',
    imageAlt: 'SME owner and operations advisor configuring business accounting and inventory software',
    ctaLabel: 'Plan Software Setup',
    whoItHelps: [
      'Businesses outgrowing manual notebooks or fragile spreadsheets',
      'SMEs whose current POS or accounting tool was poorly set up and never trusted',
      'Multi-outlet retailers or growing manufacturers needing connected stock and finance',
    ],
    commonProblems: [
      'Choosing software based on sales hype rather than offline reliability and Nigerian tax/currency needs',
      'Messy data migration carrying forward duplicate SKUs and wrong opening balances',
      'POS sales not matching inventory deductions or accounting ledgers',
      'Paying monthly subscriptions for software that only handles 20% of daily workflow',
    ],
    whatIceDoes: [
      'Conduct an unbiased operational & technical readiness assessment',
      'Compare software options honestly (strengths, limits, Naira/FX pricing, offline support)',
      'Configure master data: tax rates, chart of accounts, SKU lists, user roles, and permissions',
      'Run parallel testing and controlled cut-over from old records to live system',
    ],
    deliverables: [
      'Software Suitability & Cost-Fit Comparison Brief',
      'Cleaned Opening Data Migration Pack (Customers, Suppliers, SKUs, Balances)',
      'Configured Software Workspace & Role Permissions',
      'Go-Live Test Checklist & Post-Launch Stabilisation Support',
    ],
    processSteps: [
      { step: 'Assess', detail: 'Map transactions, internet/power realities, user count, and budget.' },
      { step: 'Configure', detail: 'Clean master lists and set up system accounts, permissions, and templates.' },
      { step: 'Cut Over', detail: 'Parallel test live entries, verify balances, and hand over cleanly.' },
    ],
    expectedOutcomes: [
      'Higher staff adoption because software mirrors real daily steps',
      'Clean opening balances so reports are trustworthy from month one',
      'Avoidance of unsuitable software licences and costly re-implementations',
    ],
    faqs: [
      {
        question: 'Does ICE Digital Services sell only one software brand?',
        answer:
          'No. We remain platform-agnostic and recommend tools based on your business model, budget, internet stability, and team capacity—even when structured spreadsheets are the better first step.',
      },
    ],
    relatedPostSlugs: [
      'choosing-pos-and-inventory-software-for-nigerian-smes',
      'why-physical-stock-counts-fail-and-how-to-run-cycle-counts',
    ],
  },
  {
    id: 'svc-training',
    number: '05',
    slug: 'staff-training-support',
    title: 'Staff Training & Ongoing Support',
    shortTitle: 'Training & Support',
    summary:
      'Practical, role-based coaching for cashiers, storekeepers, production leads, and accounts clerks—backed by plain-English SOPs and ongoing check-ins.',
    description:
      'Even the best business system fails if staff do not understand why or how to follow it. We train each team member on their exact daily responsibilities and provide ongoing support so standards hold when staff turnover happens.',
    imageUrl: '/images/service_finance_review_1796765481151.jpg',
    imageAlt: 'Business trainer coaching Nigerian SME team members on daily reporting routines',
    ctaLabel: 'Arrange Staff Training',
    whoItHelps: [
      'SMEs where staff revert to informal habits weeks after new tools are introduced',
      'Businesses experiencing high staff turnover in cashier, store, or admin roles',
      'Founders who want supervisors equipped to run daily checks independently',
    ],
    commonProblems: [
      'Staff enter transactions inconsistently or skip mandatory approval steps',
      'Only one person knows how the spreadsheet or software works',
      'New hires learn by word of mouth with no written role guides',
      'No structured helpline when reconciliations go out of balance',
    ],
    whatIceDoes: [
      'Deliver practical, hands-on workshops tailored to each job role',
      'Write concise 1-page visual job aids and daily/weekly closing checklists',
      'Conduct refresher coaching after audits or staff onboarding',
      'Provide scheduled remote and on-site support check-ins via our Client Portal',
    ],
    deliverables: [
      'Role-Based Training Sessions (Cashier, Store, Production, Accounts)',
      'Plain-Language Quick Reference SOP Cards',
      'New-Hire Onboarding Checklist for Operational Roles',
      'Monthly Support & Q&A Review Sessions (on agreed retainer)',
    ],
    processSteps: [
      { step: 'Baseline', detail: 'Identify skill gaps and recurring data-entry errors by role.' },
      { step: 'Coach', detail: 'Run practical sessions using your real invoices, SKUs, and workflows.' },
      { step: 'Sustain', detail: 'Provide refresher sessions and ongoing portal support tickets.' },
    ],
    expectedOutcomes: [
      'Fewer operational mistakes and faster end-of-day shift handovers',
      'Reduced disruption when onboarding replacement or new branch staff',
      'Confidence that daily discipline continues without constant founder policing',
    ],
    faqs: [
      {
        question: 'Can training be delivered remotely or on-site?',
        answer:
          'Both. Initial hands-on implementation training works best on-site or in small focused sessions, while refresher clinics and monthly reviews run smoothly online or in person.',
      },
    ],
    relatedPostSlugs: [
      'building-daily-closing-routines-without-micromanagement',
      'daily-pos-and-bank-reconciliation-for-nigerian-smes',
    ],
  },
  {
    id: 'svc-process',
    number: '06',
    slug: 'business-process-improvement',
    title: 'Business Process Improvement & Internal Controls',
    shortTitle: 'Process & Controls',
    summary:
      'Remove owner bottlenecks and close leakage points with practical approval limits, segregation of duties, SOPs, and weekly management scorecards.',
    description:
      'Growth stalls when every small decision depends on the founder—or when cash and goods move without checks. We redesign workflows so authority, approvals, and routine reconciliations are clear across your team.',
    imageUrl: '/images/service_inventory_warehouse_1796765480558.jpg',
    imageAlt: 'Operations review ensuring clear warehouse receiving and approval controls',
    ctaLabel: 'Review Internal Controls',
    whoItHelps: [
      'Founders feeling trapped in day-to-day approvals and firefighting',
      'Multi-location or expanding businesses preparing to delegate branch supervision',
      'SMEs concerned about cash leakage, unauthorised discounts, or unverified purchases',
    ],
    commonProblems: [
      'The same person raises purchase orders, receives stock, and approves supplier payment',
      'Staff issue credit notes, voids, or price overrides with no audit trail',
      'Verbal instructions replace documented responsibilities, causing blame during errors',
      'Expansion to a second outlet feels impossible because controls do not scale',
    ],
    whatIceDoes: [
      'Map end-to-end order-to-cash and procure-to-pay workflows',
      'Define clear segregation of duties scaled realistically for SME headcount',
      'Establish approval thresholds for discounts, expenses, write-offs, and credit',
      'Create a concise weekly owner control pack for fast oversight',
    ],
    deliverables: [
      'Current-vs-Target Operational Process Map',
      'Role Accountability & Approval Matrix (RACI)',
      'Core Standard Operating Procedures (Cash, Purchasing, Sales, Stock)',
      'Weekly Owner Control & Exception Review Pack',
    ],
    processSteps: [
      { step: 'Diagnose', detail: 'Interview key staff and trace real documents from request to payment.' },
      { step: 'Design', detail: 'Eliminate duplicate steps and insert practical verification checkpoints.' },
      { step: 'Embed', detail: 'Launch SOPs, approval limits, and weekly exception reporting.' },
    ],
    expectedOutcomes: [
      'Clearer accountability across departments with less founder firefighting',
      'Stronger protection against cash, discount, and inventory leakage',
      'Repeatable operating structure ready for additional branches or shifts',
    ],
    faqs: [
      {
        question: 'Won’t internal controls slow down a small team?',
        answer:
          'Good SME controls remove confusion rather than adding bureaucracy. We design lightweight checks that fit teams of 5 to 100+ staff without stalling customer service.',
      },
    ],
    relatedPostSlugs: [
      'building-daily-closing-routines-without-micromanagement',
      'separating-gross-margin-from-cash-flow-in-food-businesses',
    ],
  },
];

export const CATEGORIES_SEED: CategorySeed[] = [
  { id: 'cat-bookkeeping', name: 'Bookkeeping', slug: 'bookkeeping', description: 'Daily sales, expense tracking, and reconciliations.', displayOrder: 1 },
  { id: 'cat-profitability', name: 'Profitability', slug: 'profitability', description: 'Margins, pricing, and cash vs profit clarity.', displayOrder: 2 },
  { id: 'cat-inventory', name: 'Inventory', slug: 'inventory', description: 'Stock counts, SKU setup, and shrink control.', displayOrder: 3 },
  { id: 'cat-production', name: 'Production', slug: 'production', description: 'Recipes, BOMs, batch yields, and wastage tracking.', displayOrder: 4 },
  { id: 'cat-software', name: 'Business Software', slug: 'business-software', description: 'POS, accounting, and inventory tool guidance.', displayOrder: 5 },
  { id: 'cat-food', name: 'Food Business Systems', slug: 'food-business-systems', description: 'Operational playbooks for food and beverage SMEs.', displayOrder: 6 },
  { id: 'cat-ops', name: 'Business Operations', slug: 'business-operations', description: 'SOPs, approvals, and team accountability.', displayOrder: 7 },
];

export const POSTS_SEED: PostSeed[] = [
  {
    id: 'post-pos-reconciliation',
    title: 'How to Run Daily POS and Bank Reconciliations Without Missing Uncredited Transfers',
    slug: 'daily-pos-and-bank-reconciliation-for-nigerian-smes',
    excerpt:
      'A practical end-of-day routine for matching POS terminal printouts, bank transfer alerts, and cash drawer totals before shifts close.',
    body: `When sales happen across cash, multiple POS terminals, and instant bank transfers, relying on rough end-of-day totals almost always creates silent leaks. Disputed transfers, terminal settlement delays, and unrecorded bank charges can easily distort your weekly numbers.

### 1. Separate Sales Capture from Settlement Verification
Record total sales by payment channel at the close of every shift: Cash, POS Terminal A, POS Terminal B, and Direct Bank Transfer. Never lump POS and bank transfers into one generic line item.

### 2. Match Terminal Batch Reports Before Staff Leave
Every POS terminal prints an end-of-day batch summary. Staple that slip to the daily sales sheet and confirm that the terminal total matches your POS sales register. Flag failed-but-debited customer disputes immediately in a dedicated log.

### 3. Reconcile Bank Credits Next Morning
Because POS settlements and certain interbank transfers settle in batches or T+1, assign a morning check at 9:00 AM to verify yesterday's POS and transfer totals against actual bank statement credits—noting terminal fees separately as bank charges rather than subtracting them blindly from revenue.

### 4. Keep a Dedicated Petty Cash Float
Avoid paying suppliers or dispatch riders directly out of the cash sales drawer without vouchers. Maintain a fixed petty cash float with signed vouchers so daily cash sales can be banked or counted intact.`,
    categoryId: 'cat-bookkeeping',
    categoryName: 'Bookkeeping',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/service_finance_review_1796765481151.jpg',
    featuredImageAlt: 'Reviewing daily POS and bank reconciliation records',
    seoTitle: 'Daily POS and Bank Reconciliation Guide for Nigerian SMEs | ICE Digital Services',
    metaDescription: 'Practical end-of-day steps to reconcile cash, POS terminals, and bank transfers for Nigerian retail and food businesses.',
    relatedServiceSlug: 'bookkeeping-financial-management',
    readTime: '4 min read',
    publishedAt: '2026-10-12',
    status: 'published',
  },
  {
    id: 'post-cycle-counts',
    title: 'Why Annual Stocktakes Fail—and How Weekly Cycle Counts Catch Variances Early',
    slug: 'why-physical-stock-counts-fail-and-how-to-run-cycle-counts',
    excerpt:
      'Waiting until December to count inventory hides months of shrinkage and receiving errors. Here is how to run 20-minute weekly cycle counts.',
    body: `Many SMEs count their entire warehouse only once or twice a year. By the time a huge gap appears between book stock and shelf count, nobody remembers which delivery, batch, or shift caused the variance.

### What Is a Cycle Count?
Instead of counting 1,000 SKUs once a year, you count your highest-value and fastest-moving 20–30 items every week—rotating through the store on a fixed schedule.

### Three Rules for Accurate Counts
1. **Blind Count Sheets**: Print or generate count sheets that hide the expected system quantity so counters record what is actually on the shelf rather than matching the computer number.
2. **Freeze Pending Paperwork**: Ensure all Goods Received Notes (GRNs) and transfer slips for the day are posted before counting begins.
3. **Investigate Root Causes Within 48 Hours**: Look for unit-of-measure errors (cartons vs pieces), unrecorded staff consumption, or damaged/expired goods before adjusting balances.`,
    categoryId: 'cat-inventory',
    categoryName: 'Inventory',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/service_inventory_warehouse_1796765480558.jpg',
    featuredImageAlt: 'Inventory officer counting boxed stock in an organized warehouse',
    seoTitle: 'Weekly Cycle Counts for Nigerian Retailers & Distributors | ICE Digital Services',
    metaDescription: 'Learn how weekly cycle counts help Nigerian SMEs catch stock shrinkage, unit errors, and receiving discrepancies early.',
    relatedServiceSlug: 'inventory-stock-management',
    readTime: '5 min read',
    publishedAt: '2026-10-24',
    status: 'published',
  },
  {
    id: 'post-juice-unit-cost',
    title: 'How Juice Producers and Food Manufacturers Can Calculate True Unit Production Cost',
    slug: 'how-juice-and-food-producers-calculate-true-unit-cost',
    excerpt:
      'Ingredient prices are only part of the cost per bottle. Account for yield loss, bottles, caps, labels, power, and labour before setting distributor prices.',
    body: `Setting a wholesale price based on rough ingredient estimates is risky—especially when fresh produce yields vary by season and packaging costs shift regularly.

### Build a Standard Batch Bill of Materials (BOM)
For a standard 100-litre batch of fruit juice, list every input:
- Fresh fruit / concentrate weight issued from store
- Sweeteners, preservatives, and water treatment consumables
- Primary packaging (PET bottles, tamper-evident caps, shrink sleeves, labels)
- Secondary packaging (cartons, tape)

### Measure Actual Usable Output—Not Theoretical Volume
If 100 litres of mix fills 192 x 500ml bottles instead of 200 because of tank residue, foam, and 3 damaged bottles during capping, your real input cost must be divided across **192 saleable bottles**, not 200.

### Add Direct Conversion Costs
Track batch-level generator fuel/power allocation and direct production labour hours alongside packaging loss. Reviewing unit cost monthly ensures distributor margins never silently erode.`,
    categoryId: 'cat-production',
    categoryName: 'Production',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/service_beverage_production_1796765480898.jpg',
    featuredImageAlt: 'Beverage production supervisor tracking batch yields',
    seoTitle: 'Unit Production Costing for Juice & Food SMEs | ICE Digital Services',
    metaDescription: 'Calculate true unit cost per bottle or pack by tracking yields, packaging loss, and batch recipes in food manufacturing.',
    relatedServiceSlug: 'production-manufacturing-management',
    readTime: '5 min read',
    publishedAt: '2026-11-04',
    status: 'published',
  },
  {
    id: 'post-choosing-software',
    title: 'Choosing Accounting, POS, and Inventory Software Without Overbuying',
    slug: 'choosing-pos-and-inventory-software-for-nigerian-smes',
    excerpt:
      'Five practical questions Nigerian SMEs should answer before paying for a software subscription—including offline resilience and staff usability.',
    body: `Too many businesses pay for complex enterprise software when 80% of their headaches come from missing daily discipline, uncleaned SKU lists, or unreliable internet at the counter.

### 1. Does It Handle Unit Conversions?
If you buy sugar in 50kg bags and issue it in grams—or buy drinks in crates and sell single bottles—confirm the tool supports multi-unit conversions cleanly.

### 2. What Happens When Internet Drops?
For retail counters and restaurants, an offline-capable POS or reliable local sync prevents queues and handwritten workarounds that never get entered later.

### 3. Can You Restrict Staff Permissions?
Cashiers should not be able to delete paid invoices, change cost prices, or edit historical stock adjustments without supervisor approval.

### 4. What Is the Total Naira Cost Over 12 Months?
Evaluate user-seat pricing, FX exposure on USD-billed subscriptions, hardware compatibility, and ongoing staff training needs before signing up.`,
    categoryId: 'cat-software',
    categoryName: 'Business Software',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/hero_sme_operations_1796765481255.jpg',
    featuredImageAlt: 'SME team evaluating business software fit on a laptop',
    seoTitle: 'Choosing Business Software for Nigerian SMEs | ICE Digital Services',
    metaDescription: 'Avoid expensive software shelfware. Five practical criteria for selecting accounting, POS, and inventory tools in Nigeria.',
    relatedServiceSlug: 'business-software-implementation',
    readTime: '4 min read',
    publishedAt: '2026-11-14',
    status: 'published',
  },
  {
    id: 'post-food-margin-cashflow',
    title: 'Cash in the Bank vs. Real Profit: Why Busy Food Businesses Still Run Short of Cash',
    slug: 'separating-gross-margin-from-cash-flow-in-food-businesses',
    excerpt:
      'Understanding why high daily turnover does not guarantee profitability when payables, inventory buildup, and wastage go unmeasured.',
    body: `One of the most frustrating experiences for a restaurant or food producer is working seven days a week, seeing healthy daily sales, and still struggling to pay suppliers on time.

### Why Cash Diverges from Profit
1. **Unmonitored Credit & Unpaid Invoices**: Corporate catering or wholesale deliveries booked as sales do not become cash until collected.
2. **Dead or Slow-Moving Stock**: Over-ordering packaging or slow ingredients locks cash on warehouse shelves.
3. **Hidden Spoilage & Over-Portioning**: Giving 15% extra portion size or losing perishable fruit without recording wastage directly compresses gross margin.
4. **Owner Drawings Mixed with Operating Cash**: Unrecorded personal withdrawals disguise true business performance.

Separating weekly cash flow tracking from monthly profit-and-loss reporting gives you both visibility and breathing room.`,
    categoryId: 'cat-profitability',
    categoryName: 'Profitability',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/service_finance_review_1796765481151.jpg',
    featuredImageAlt: 'Reviewing gross margin and cash flow statements',
    seoTitle: 'Cash Flow vs Real Profit in Food Businesses | ICE Digital Services',
    metaDescription: 'Why high sales do not always equal profit for Nigerian food and beverage SMEs—and how to track both accurately.',
    relatedServiceSlug: 'bookkeeping-financial-management',
    readTime: '4 min read',
    publishedAt: '2026-11-22',
    status: 'published',
  },
  {
    id: 'post-packaging-shrink',
    title: 'Controlling Raw Material and Packaging Shrink in Food & Beverage SMEs',
    slug: 'controlling-packaging-and-ingredient-shrink-in-beverage-smes',
    excerpt:
      'Practical storekeeper handover controls for bottles, caps, labels, and high-value ingredients in small manufacturing units.',
    body: `In beverage and packaged food production, packaging materials (bottles, caps, tamper seals, cartons) often cost nearly as much as the liquid or food inside—yet they are rarely counted with the same discipline.

### Separate Raw Store from Production Floor
Never allow open access to main store inventory. Issue exact quantities per scheduled batch via a simple signed Material Requisition Sheet.

### Reconcile Bottles & Caps Against Finished Crates
If 500 empty bottles and 500 caps are issued for a batch, the production floor must account for all 500 at batch end: e.g., 486 filled bottles transferred to finished goods + 9 crushed/defective bottles logged as scrap + 5 unused bottles returned to store.

### Review Variances Weekly
A 5-minute weekly reconciliation of issued packaging against finished goods stops casual wastage and theft before it becomes normal.`,
    categoryId: 'cat-food',
    categoryName: 'Food Business Systems',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/service_beverage_production_1796765480898.jpg',
    featuredImageAlt: 'Beverage packaging crates and production tracking',
    seoTitle: 'Controlling Ingredient and Packaging Shrink in Food SMEs | ICE Digital Services',
    metaDescription: 'Simple requisition and batch reconciliation controls to cut packaging and ingredient losses in beverage manufacturing.',
    relatedServiceSlug: 'production-manufacturing-management',
    readTime: '4 min read',
    publishedAt: '2026-11-29',
    status: 'published',
  },
  {
    id: 'post-daily-routines',
    title: 'Building Daily Closing Routines So Your Business Runs Without Constant Micromanagement',
    slug: 'building-daily-closing-routines-without-micromanagement',
    excerpt:
      'How concise 1-page closing checklists, clear approval limits, and weekly exception reviews free SME owners from daily firefighting.',
    body: `Many business owners spend their evenings checking WhatsApp messages for sales figures, approving small expenses, and asking storekeepers why items ran out. The fix is not working harder—it is turning verbal expectations into lightweight routines.

### Replace Memory with 1-Page Shift Checklists
Every key role—Cashier, Storekeeper, Production Lead, Branch Supervisor—needs a concise checklist of 5–7 actions completed before signing off each day.

### Set Clear Approval Boundaries
Define exactly what supervisors can approve alone (e.g., routine restocking within reorder limits) versus what requires owner sign-off (e.g., discounts above 5%, stock write-offs, or unbudgeted supplier payments).

### Review Exceptions Weekly
Instead of checking every single receipt daily, review a structured weekly summary showing cash variances, stock adjustments, overdue receivables, and batch yields.`,
    categoryId: 'cat-ops',
    categoryName: 'Business Operations',
    authorName: 'ICE Editorial Team',
    featuredImage: '/images/hero_sme_operations_1796765481255.jpg',
    featuredImageAlt: 'Operations supervisor and business owner reviewing weekly summary',
    seoTitle: 'Daily Closing Routines for Nigerian SMEs | ICE Digital Services',
    metaDescription: 'Reduce owner dependency with clear closing checklists, approval limits, and weekly exception reporting.',
    relatedServiceSlug: 'business-process-improvement',
    readTime: '4 min read',
    publishedAt: '2026-12-03',
    status: 'published',
  },
];

export const SOFTWARE_SEED: SoftwareSeed[] = [
  {
    id: 'sw-zoho-books',
    name: 'Cloud SME Accounting (e.g. Zoho Books / QuickBooks Online)',
    slug: 'cloud-sme-accounting',
    category: 'Accounting & Finance',
    summary:
      'Structured double-entry bookkeeping, invoicing, expense categorisation, supplier bills, and financial statements for service, retail, and wholesale SMEs.',
    bestFor: 'Growing SMEs with 1–5 admin/finance users needing clean monthly P&L, receivables/payables, and multi-currency or VAT-ready invoicing.',
    strengths:
      'Strong reporting, automated customer reminders, role-based permissions, and structured audit trails once chart of accounts is properly configured.',
    limitations:
      'Requires reliable internet; USD-denominated plans fluctuate with FX rates; basic tiers have limited manufacturing/BOM depth.',
    pricingNote: 'Subscription depends on selected tier and active FX rate (confirmed during discovery; ICE does not mark up licences).',
    status: 'published',
    displayOrder: 1,
  },
  {
    id: 'sw-retail-pos',
    name: 'Retail & Multi-Outlet POS Systems (e.g. Loyverse / Odoo POS / Bumpa)',
    slug: 'retail-multi-outlet-pos',
    category: 'POS & Retail Inventory',
    summary:
      'Counter checkout, barcode scanning, shift cash management, and multi-outlet stock deduction for supermarkets, pharmacies, and retail stores.',
    bestFor: 'Retailers, cafés, and quick-service food outlets needing fast counter billing, offline resilience, and shift-close summaries.',
    strengths:
      'Quick staff onboarding, cashier shift Z-reports, low-stock alerts, and clear separation between cashier rights and manager overrides.',
    limitations:
      'Weak native accounting on entry-level POS tools—requires a disciplined daily/weekly bridge into bookkeeping records.',
    pricingNote: 'Free entry tiers exist for basic single-store POS; inventory/employee add-ons billed per store or module.',
    status: 'published',
    displayOrder: 2,
  },
  {
    id: 'sw-erp-manufacturing',
    name: 'Modular Inventory & Manufacturing ERP (e.g. Odoo / ERPNext)',
    slug: 'modular-inventory-manufacturing-erp',
    category: 'Manufacturing & Wholesale',
    summary:
      'Integrated Bills of Materials (BOMs), raw-to-finished-goods manufacturing orders, multi-warehouse stock transfers, and accounting.',
    bestFor: 'Food & beverage manufacturers, juice bottlers, and larger distributors needing recipe tracking, batch lots, and multi-department workflows.',
    strengths:
      'Connects purchasing, raw store, production floor, finished goods, and accounting under one system with strong customisation.',
    limitations:
      'Higher setup complexity; fails rapidly if deployed without cleaned SKU lists, documented SOPs, and dedicated staff training.',
    pricingNote: 'Implementation scope depends on selected modules, hosting approach, and user count.',
    status: 'published',
    displayOrder: 3,
  },
  {
    id: 'sw-structured-sheets',
    name: 'Controlled Spreadsheet Operating Systems (Google Sheets / Excel Templates)',
    slug: 'controlled-spreadsheet-systems',
    category: 'Starter & Hybrid Controls',
    summary:
      'Protected, formula-audited daily sales, POS reconciliation, stock card, and batch costing workbooks for SMEs not yet ready for paid ERP.',
    bestFor: 'Early-stage food producers, small restaurants, and single-branch shops establishing baseline discipline before buying software.',
    strengths:
      'Zero recurring licence cost, works cleanly with low bandwidth, transparent calculations, and fast to customise around local realities.',
    limitations:
      'Vulnerable to accidental edits if sheet protections and role locks are not enforced; harder to scale past high multi-branch volume.',
    pricingNote: 'Included within structured setup engagements without external licence fees.',
    status: 'published',
    displayOrder: 4,
  },
];

export const SME_CHECKLIST_SECTIONS = [
  {
    title: 'A. Daily Financial & Sales Controls',
    items: [
      'Separate sales totals recorded daily by channel: Cash, POS Terminals, and Bank Transfers.',
      'POS end-of-day batch settlement slips printed and stapled to daily sales summary.',
      'All customer transfer alerts verified against actual bank statement credits the next morning.',
      'Fixed petty cash float maintained with signed vouchers—never spending straight from sales drawer.',
      'Business bank account kept strictly separate from personal accounts and drawings.',
    ],
  },
  {
    title: 'B. Inventory & Storekeeping Discipline',
    items: [
      'Every product, raw material, and packaging item assigned a single standard name and SKU code.',
      'Goods Received Note (GRN) or delivery check signed before supplier stock enters the store.',
      'Clear unit-of-measure rules documented (e.g., carton/bag to single unit/gram).',
      'Weekly blind cycle counts run on top 20–30 high-value and fast-moving items.',
      'Damaged, expired, or sampled stock logged formally instead of quietly discarded.',
    ],
  },
  {
    title: 'C. Production & Food/Beverage Costing',
    items: [
      'Written recipe / Bill of Materials (BOM) documented for every finished product SKU.',
      'Raw materials and packaging issued against signed batch requisition sheets.',
      'Actual finished output vs. theoretical batch yield logged at the end of each run.',
      'Spoilage, broken containers, and rejected batches recorded per batch.',
      'Unit production cost updated whenever key ingredient or packaging prices move.',
    ],
  },
  {
    title: 'D. Governance, Software & Team Accountability',
    items: [
      'Cashier/sales staff cannot delete historical invoices or alter cost prices in software.',
      'Supplier payment approval separated from physical goods receiving where headcount allows.',
      'Written 1-page closing checklists posted for Cashier, Storekeeper, and Shift Supervisor.',
      'Customer credit limits and overdue receivable ageing reviewed every Monday.',
      'Monthly management summary reviewed covering Revenue, Gross Margin, Expenses, and Cash.',
    ],
  },
];
