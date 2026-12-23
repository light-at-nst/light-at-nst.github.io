const projects = [{
        n: '01',
        name: 'Gemini Scraper',
        descriptor: 'Browser-based conversation archival and transformation system.',
        overview: 'A browser-integrated tool for extracting, organising, inspecting, and transforming conversations from Google Gemini. It combines dynamic page extraction with local storage and flexible export workflows.',
        tech: 'Vanilla JavaScript · Tampermonkey · DOM APIs · IndexedDB · browser APIs',
        highlights: ['Conversation harvesting and structured extraction', 'Custom asynchronous DOM-to-Markdown conversion', 'Code-block and media extraction', 'Local IndexedDB persistence and cache management', 'Cross-tab synchronisation and state coordination', 'Selective conversation transformation and inspection/editing', 'JSON and ZIP export, including a custom ZIP archive writer'],
        status: 'Functional; currently unmaintained.'
    },
    {
        n: '02',
        name: 'Fourier Art',
        descriptor: 'Image reconstruction through Fourier analysis and epicycles.',
        overview: 'A Python project that turns image-based drawings into sampled complex paths, reconstructs them using Fourier transforms, and visualises the result through rotating epicycles.',
        tech: 'Python · NumPy · OpenCV · Matplotlib',
        highlights: ['Image preprocessing and threshold-based extraction', 'Zhang-Suen skeletonisation', 'Skeleton-to-graph conversion and graph traversal', 'Path reconstruction and equal arc-length resampling', 'Complex-number representation and FFT processing', 'Frequency truncation and inverse reconstruction', 'Epicycle animation and optional GIF output'],
        status: 'Under development. The current refactor is broken; older versions worked.'
    },
    {
        n: '03',
        name: 'AniScrape',
        descriptor: 'Multi-source anime search and media CLI.',
        overview: 'A modular Python command-line application for searching anime across multiple providers, resolving episode sources, and coordinating downloads or streaming through external media tools.',
        tech: 'Python · HTTP/API integrations · yt-dlp · FFmpeg · mpv',
        highlights: ['Modular provider/source architecture', 'Search, download, and stream commands', 'Episode and quality selection', 'Provider-specific media resolution', 'Subtitle extraction and processing', 'FFmpeg-based subtitle muxing', 'mpv playback integration'],
        status: 'Under maintenance; currently broken due to changes in supported websites/providers. yt-dlp and FFmpeg are used for media workflows; mpv is used for playback.'
    },
    {
        n: '04',
        name: 'NScrape',
        descriptor: 'DOM-based assignment and question extractor.',
        overview: 'A Tampermonkey userscript that extracts assignment questions and editor code from the NST programming environment, converting rich page content into structured Markdown through a custom recursive DOM parser.',
        tech: 'Dependency-free Vanilla JavaScript · Tampermonkey · DOM APIs',
        highlights: ['DOM-based question and code extraction', 'Custom recursive HTML-to-Markdown conversion', 'Nested lists, tables, links, images, and formatting', 'Code blocks, blockquotes, and horizontal rules', 'KaTeX source extraction from MathML annotations', 'Handling of unusual list-item DOM structures'],
        status: 'Complete and functional.'
    },
    {
        n: '05',
        name: 'NFetch',
        descriptor: 'Authenticated API-based assignment extractor.',
        overview: 'A Tampermonkey userscript that retrieves assignment data directly from the NST backend API, resolves nested question records, transforms structured responses, and generates Markdown documentation.',
        tech: 'Dependency-free Vanilla JavaScript · Tampermonkey · Fetch API · browser storage · JSON processing',
        highlights: ['Authenticated API requests using browser-held credentials/tokens', 'Assignment and question metadata mapping', 'Nested question-hash resolution', 'Pagination handling', 'JSON flattening and data transformation', 'Embedded HTML-to-Markdown conversion', 'Markdown export and clipboard support'],
        status: 'Functional and under further development.'
    },
    {
        n: '06',
        name: 'ChatGPT Scraper',
        descriptor: 'Virtualised conversation transcript exporter.',
        overview: 'A lightweight browser userscript that exports ChatGPT conversations as structured JSON. It traverses the virtualised transcript by scrolling through rendered windows and deduplicates turns to reconstruct the conversation.',
        tech: 'Dependency-free Vanilla JavaScript · Tampermonkey · DOM APIs · browser storage',
        highlights: ['Virtualised transcript traversal', 'Stable turn-key identification and Map-based deduplication', 'Scroll-window harvesting and scroll-position restoration', 'Paired prompt/response and role-based message formats', 'Range selection, including negative indexing', 'Recent export history', 'JSON download and clipboard export'],
        status: 'Recently repaired and functional in current use; further validation and maintenance may still be needed.'
    }
];

const projectOrder = ['Gemini Scraper', 'ChatGPT Scraper', 'NScrape', 'NFetch', 'AniScrape', 'Fourier Art'];
const orderedProjects = projectOrder.map((name, index) => ({
    ...projects.find((project) => project.name === name),
    n: String(index + 1).padStart(2, '0')
}));

const projectList = document.querySelector('#project-list');
projectList.innerHTML = orderedProjects.map((project) => `
  <article class="project project-${project.n}" data-animate-target="project-${project.n}">
    <header class="project-header" data-animate-target="project-${project.n}-header">
      <span class="project-number">${project.n} / 06</span>
      <p class="project-desc">${project.descriptor}</p>
    </header>
    <div class="project-main" data-animate-target="project-${project.n}-content">
      <h3 class="project-title">${project.name}</h3>
      <p class="project-overview">${project.overview}</p>
    </div>
    <div class="project-meta">
      <div class="project-tech"><h4>Technology</h4><p>${project.tech}</p></div>
      <div class="project-highlights"><h4>Engineering highlights</h4><ul>${project.highlights.map((item) => `<li>${item}</li>`).join('')}</ul></div>
    </div>
    <footer class="project-footer"><div><h4>Current status</h4><p class="status">${project.status}</p></div><span class="project-mark" aria-hidden="true">${project.n}</span></footer>
  </article>`).join('');

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('nav');
toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    nav.classList.toggle('is-open', !isOpen);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
}));