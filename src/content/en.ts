import type { SiteContent } from './types'
import { CONTACT_EMAIL, PUREPIXEL_URLS, BUILD_DATE } from '../site.config'
export const en: SiteContent = {
  locale: 'en',
  htmlLang: 'en',
  path: '/',
  meta: {
    title: 'SoloFlowOS — Productized FDE AI Toolkit for SMEs',
    description:
      'SoloFlowOS builds ready-to-run AI tools for small and mid-sized teams: local-first processing, guardrails you can verify, and limits stated plainly. First tool: PurePixel.',
    ogTitle: 'SoloFlowOS — Forward-deployed AI engineering, productized for SMEs',
    ogImage: '/og-en.png',
    ogImageAlt:
      'SoloFlowOS — Productized FDE AI Toolkit for SMEs. PurePixel: processed on-device, PNG allow-list IHDR/IDAT/IEND, PSNR ≥ 42.5 dB.',
  },
  statusLabel: {
    live: 'Live',
    dev: 'In development',
    soon: 'Coming soon',
  },
  nav: {
    skip: 'Skip to content',
    brandSub: 'FDE AI Toolkit',
    tools: 'Tools',
    principles: 'FDE Principles',
    useCases: 'Use Cases',
    contact: 'Contact',
    menu: 'Menu',
  },
  hero: {
    pill: 'Productized FDE · Local-first · Verifiable',
    h1: 'Forward-deployed AI engineering, productized for SMEs.',
    h1Dim: "Runs on your device. Reports what it checked. States what it can't do.",
    lead: 'SoloFlowOS turns the recurring work of a forward-deployed engineer — pre-delivery data cleanup, output checks, automation guardrails — into tools a small team can run today. Files are processed where they already are, and every result comes with a measurable pass or fail.',
    primary: {
      label: 'Try PurePixel free',
      href: PUREPIXEL_URLS.en,
    },
    secondary: {
      label: 'Book an FDE consultation',
      href: '#contact',
    },
    note: 'No account needed. Images never leave your browser.',
    receipt: {
      title: 'Delivery check',
      file: 'hero-banner_final.png',
      example: 'Example',
      rows: [
        {
          k: 'Metadata chunks',
          v: 'tEXt iTXt eXIf iCCP caBX',
          result: '5 removed',
          tone: 'rm',
        },
        {
          k: 'PNG allow-list',
          v: 'IHDR · IDAT · IEND',
          result: 'Pass',
          tone: 'ok',
        },
        {
          k: 'RGB PSNR',
          v: '47.9 dB (min 42.5)',
          result: 'Pass',
          tone: 'ok',
        },
        {
          k: 'Luminance SSIM',
          v: '0.998 (min 0.995)',
          result: 'Pass',
          tone: 'ok',
        },
        {
          k: 'Max channel change',
          v: '3/255 (max 5)',
          result: 'Pass',
          tone: 'ok',
        },
        {
          k: 'Bytes uploaded',
          v: '0',
          result: 'Pass',
          tone: 'ok',
        },
      ],
      boundary: 'SynthID: not verified — no detector integrated.',
      caption: "Illustrative layout modeled on PurePixel's inspection report. Real values differ per image.",
    },
    beacons: [
      {
        source: 'PurePixel · Live',
        value: '0 bytes',
        label: 'of image data uploaded',
        note: 'Decoding, checks and re-encoding run in a browser Web Worker.',
      },
      {
        source: 'PurePixel · Live',
        value: '≥ 42.5 dB',
        label: 'PSNR guardrail · SSIM ≥ 0.995',
        note: 'Checked on every Universal-mode output. Below threshold, strength steps down or the original pixels are kept.',
      },
      {
        source: 'PurePixel · Live',
        value: '3 chunks',
        label: 'PNG allow-list: IHDR · IDAT · IEND',
        note: 'Verified with CRC32 and pixel read-back before download.',
      },
    ],
  },
  tools: {
    eyebrow: 'Tools',
    h2: 'Shipped tools publish their guardrails. Unshipped ones say so.',
    lead: 'Each tool does one delivery job, runs where the data already is, and lists the checks it passes. Anything not yet released is labeled In development or Coming soon.',
    flagship: {
      title: 'Sanitize AI images before client delivery.',
      body: 'Strips prompts, ComfyUI workflows, EXIF/GPS, XMP, ICC and C2PA data from PNG, JPEG and WebP files, rebuilds a clean PNG, and attempts to weaken classic invisible watermarks (LSB, DWT-DCT) within measured quality limits. Three modes: Universal, Pixel copy and RGB only.',
      badges: ['Web Worker', 'IHDR/IDAT/IEND', 'PSNR ≥ 42.5 dB', 'SSIM ≥ 0.995', 'Δ ≤ 5/255'],
      open: 'Open PurePixel',
      limits: 'Read its limits',
      panel: 'Published guardrails',
      guards: [
        ['Processing location', 'Browser Web Worker · 0 bytes uploaded'],
        ['PNG output chunks', 'IHDR · IDAT · IEND only'],
        ['Integrity check', 'CRC32 + pixel read-back'],
        ['Quality gate (Universal)', 'PSNR ≥ 42.5 dB · SSIM ≥ 0.995'],
        ['Free tier', '5 images per batch · local ZIP'],
      ],
      boundary:
        'Not verified: Google SynthID (no detector integrated). Out of scope: visible logos and text.',
      app: {
        description:
          'Sanitizes AI images before client delivery: strips prompts, ComfyUI workflows, EXIF/GPS, XMP, ICC and C2PA data, rebuilds a clean PNG, and attempts to weaken classic invisible watermarks within measured quality limits. Runs entirely in the browser.',
        applicationSubCategory: 'Image metadata sanitization',
        featureList: [
          '100% in-browser processing in a Web Worker; images are never uploaded',
          'PNG output restricted to the IHDR, IDAT and IEND chunks, verified with CRC32 and pixel read-back',
          'Universal mode quality guardrail: RGB PSNR ≥ 42.5 dB, luminance SSIM ≥ 0.995, per-channel change ≤ 5/255',
          'Universal, Pixel copy and RGB only modes',
          'Free batches of up to five images with local ZIP export',
        ],
      },
    },
    cards: [
      {
        name: 'DocSanitize',
        title: 'Clean documents before they leave the company.',
        body: 'For proposals, contracts and reports sent to clients.',
        status: 'dev',
        sub: 'Planned scope',
        list: [
          'Remove author, editor and software metadata from PDF and Office files',
          'Strip or flatten tracked changes, comments and hidden content',
          'Process locally and produce a per-file report of what was removed',
        ],
        link: 'Request early access',
        topic: 'docsanitize-early-access',
      },
      {
        name: 'FlowGuard',
        title: 'Guardrails and audit logs for multi-agent automation.',
        body: 'For small teams running AI agents and scripts against real customer data.',
        status: 'dev',
        sub: 'Planned scope',
        list: [
          'Policy checks before an agent sends, writes or calls an external API',
          'An append-only log of every automated action',
          'Deterministic replay of failed runs for review',
        ],
        link: 'Request early access',
        topic: 'flowguard-early-access',
      },
      {
        name: 'FDE Sprint',
        title: 'A fixed-scope FDE engagement for one workflow.',
        body: 'We map one delivery or automation workflow with your team, set up the relevant SoloFlowOS tools on your own machines, and hand over a written guardrail checklist you can keep running without us.',
        status: 'soon',
        sub: 'Fixed scope · Fixed price · Format and pricing to be announced',
        list: [],
        link: 'Register interest',
        topic: 'fde-sprint',
      },
    ],
  },
  principles: {
    eyebrow: 'FDE Principles',
    h2: 'Four rules every tool has to pass before it ships.',
    lead: 'Forward-deployed engineering means working where the data and the deadline are. These principles are how we keep that work small, safe and checkable.',
    items: [
      {
        no: '01',
        name: 'Local-First Privacy',
        title: 'Local-first privacy',
        claim: 'Your files stay on your hardware.',
        body: 'Processing runs on the device that already holds the data — in a browser Web Worker or a local app. With no upload step there is no upload to breach, no server-side retention to audit, and the tool keeps working offline.',
        proof: 'In PurePixel: 0 bytes of image data are sent to any server.',
      },
      {
        no: '02',
        name: 'Deterministic Verification',
        title: 'Deterministic verification',
        claim: 'Every claim comes with a check.',
        body: 'Outputs are validated by rules a machine can re-run: chunk allow-lists, checksums, fixed quality thresholds. When a check fails, the tool backs off or refuses — and says which check failed.',
        proof:
          'In PurePixel: CRC32 and pixel read-back on every PNG; a PSNR/SSIM gate on every Universal-mode output.',
      },
      {
        no: '03',
        name: 'Honest Boundaries',
        title: 'Honest boundaries',
        claim: "We publish what we can't do.",
        body: 'Limits sit next to features, not in the terms of service. Capabilities we have not measured are labeled unverified, and products we have not shipped are labeled as roadmap.',
        proof: 'In PurePixel: SynthID removal is listed as unverified; visible logo removal is out of scope.',
      },
      {
        no: '04',
        name: 'Zero Cloud Lock-in',
        title: 'Zero cloud lock-in',
        claim: 'Nothing to migrate off.',
        body: 'No mandatory accounts, no proprietary file formats, no per-seat cloud runtime. Outputs are standard files your existing tools already open, so stopping is as easy as starting.',
        proof: 'In PurePixel: standard PNG and ZIP output, no account required.',
      },
    ],
  },
  useCases: {
    eyebrow: 'Use Cases',
    h2: 'Where small teams carry enterprise-grade delivery risk.',
    lead: 'Three workflows we built for first. Each names the tool that handles it today — or says that it is still in development.',
    riskLabel: 'The risk',
    withLabel: 'With SoloFlowOS',
    items: [
      {
        segment: 'Design & ad agencies',
        title: 'Client delivery without leaking your pipeline.',
        risk: 'AI-assisted assets carry prompts, ComfyUI graphs, model names and local file paths in their metadata. Handing the file to a client hands over your process.',
        with: 'Run deliverables through PurePixel before upload, and attach its chunk report to the handoff as proof of what was removed.',
        tools: [
          {
            name: 'PurePixel',
            status: 'live',
          },
        ],
      },
      {
        segment: 'E-commerce teams',
        title: 'Product images that carry only pixels.',
        risk: 'Studio shots and AI-edited product images can carry GPS coordinates, device serials and generator data straight into public listings.',
        with: "Batch-sanitize listing images locally, then apply each marketplace's own AI-labeling rules. Sanitization cleans files; it does not replace disclosure.",
        tools: [
          {
            name: 'PurePixel',
            status: 'live',
          },
        ],
      },
      {
        segment: 'Operations & internal tools',
        title: 'Automations with guardrails you can audit.',
        risk: 'Small teams wire agents and scripts into email, spreadsheets and customer records, often with no record of what ran and no rule for when to stop.',
        with: 'An FDE Sprint scopes one workflow and its stop rules first; FlowGuard will add pre-action policy checks and run logs once released.',
        tools: [
          {
            name: 'FDE Sprint',
            status: 'soon',
          },
          {
            name: 'FlowGuard',
            status: 'dev',
          },
        ],
      },
    ],
  },
  faq: {
    eyebrow: 'FAQ',
    h2: 'Questions from decision-makers and technical leads.',
    items: [
      {
        q: 'What does "productized FDE" mean?',
        a: "A forward-deployed engineer (FDE) works inside a customer's environment to make software fit real workflows. SoloFlowOS packages the recurring parts of that work — file sanitization, delivery checks and automation guardrails — into tools a small team can run without hiring one.",
      },
      {
        q: 'Do our files ever reach SoloFlowOS servers?',
        a: 'Not for processing. PurePixel decodes, checks and re-encodes images entirely in a browser Web Worker, so image data is never uploaded, and it keeps working offline once loaded. The only data this website receives is what you type into the contact form.',
      },
      {
        q: 'How can we verify the output instead of trusting it?',
        a: 'PurePixel lists every PNG chunk it removed and kept, allows only IHDR, IDAT and IEND in its output, verifies CRC32 and pixel read-back, and reports PSNR and SSIM against fixed thresholds (≥ 42.5 dB and ≥ 0.995). Any independent PNG chunk viewer can confirm the result.',
      },
      {
        q: 'Can PurePixel remove Google SynthID or guarantee watermark removal?',
        a: 'No. No SynthID detector is integrated, so its effect is unverified and we do not claim removal. Universal mode only attempts to weaken classic invisible watermarks such as LSB and DWT-DCT, and recompression or resizing can change the result. Metadata stripping is deterministic; watermark reduction is not guaranteed.',
      },
      {
        q: 'Does sanitizing AI images make us compliant with AI-labeling rules?',
        a: "No. Sanitization is a privacy and delivery-hygiene step, not a compliance certification. You still need to follow each platform's and jurisdiction's AI-content disclosure rules, and you should only process images you have the rights to.",
      },
      {
        q: 'When will DocSanitize, FlowGuard and FDE Sprint be available?',
        a: 'They have no public release date yet, which is why they are labeled In development or Coming soon. Register interest through the contact form and we will email you when early access opens. We will not add you to a newsletter.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    h2: 'Tell us about one workflow.',
    lead: 'For FDE Sprint interest, PurePixel for your team, or early access to DocSanitize and FlowGuard. We reply by email — no newsletter, no sales sequence.',
    next: 'What happens next',
    steps: [
      'We read your workflow description.',
      'We reply with questions or a fit assessment — including when we are not the right fit.',
      'If it fits, we propose a fixed scope before any work starts.',
    ],
    data: 'Your message is stored in Cloudflare KV for up to 12 months, used only to reply, and never sold or shared. See Privacy.',
    labels: {
      name: 'Name (required)',
      email: 'Work email (required)',
      company: 'Company',
      teamSize: 'Team size',
      topic: 'Topic (required)',
      message: "What workflow, which files, what's the risk?",
      consent: 'I agree that SoloFlowOS stores this message to reply to me. Privacy',
      website: 'Leave this field empty',
    },
    select: 'Select…',
    topics: {
      'fde-sprint': 'FDE Sprint',
      'purepixel-teams': 'PurePixel for teams',
      'docsanitize-early-access': 'DocSanitize early access',
      'flowguard-early-access': 'FlowGuard early access',
      other: 'Something else',
    },
    placeholder:
      'e.g. We deliver around 200 AI-assisted images a month to retail clients and need a repeatable pre-delivery check.',
    submit: 'Send inquiry',
    sending: 'Sending…',
    feedback: {
      required: 'Please fill in this field.',
      email: 'Enter a valid email address.',
      short: 'Add a sentence or two about the workflow (at least 10 characters).',
      consent: 'Please confirm so we can store your message.',
      success: "Received. We'll reply to {email}.",
      invalid: 'Some fields need attention.',
      limited: 'Too many attempts. Please wait a minute and try again.',
      failed: `We couldn't send this right now. Email us at ${CONTACT_EMAIL} instead.`,
      noscript: `This form needs JavaScript. You can also email ${CONTACT_EMAIL}.`,
    },
  },
  footer: {
    lines: ['Productized FDE AI Toolkit for SMEs.', 'Local-first tools with guardrails you can verify.'],
    company: 'Company',
    machines: 'For machines',
  },
  privacy: {
    title: 'Privacy — SoloFlowOS',
    description:
      'What the SoloFlowOS website collects through its contact form, where it is stored, and how long it is kept.',
    h1: 'Privacy',
    intro:
      'This page covers the SoloFlowOS website at soloflowos.com. Each tool, such as PurePixel, publishes its own processing details.',
    sections: [
      [
        'What we collect',
        'For inquiries, we collect what you submit through the contact form: name, work email, company, team size, topic and message. We also record the submission time and the country reported by Cloudflare for the request. We do not store IP addresses or browser fingerprints.',
      ],
      ['Where it is stored', 'We store inquiries in Cloudflare Workers KV. When email alerts are enabled, a copy goes to the SoloFlowOS team inbox.'],
      ['How long we keep it', 'KV records expire automatically after 12 months. Email copies follow separate mailbox retention settings.'],
      [
        'How we use it',
        'Only to reply to your inquiry and, if you asked for early access, to tell you when it opens. We do not sell or share it, and we do not add you to a newsletter.',
      ],
      ['Cookies and analytics', 'We may use Cloudflare Web Analytics to measure traffic and page performance without cookies. We run no advertising scripts.'],
      [
        'Deletion requests',
        `Email ${CONTACT_EMAIL} from the address you used, and we will delete your inquiry.`,
      ],
    ],
    updated: `Last updated: ${BUILD_DATE}`,
  },
  notFound: {
    title: 'Page not found — SoloFlowOS',
    h1: "This page doesn't exist.",
    body: 'The link may be outdated, or the address may have a typo.',
    back: 'Back to SoloFlowOS',
  },
}
