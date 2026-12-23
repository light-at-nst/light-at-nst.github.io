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
    <header class="project-header">
      <span class="project-number">${project.n} / 06</span>
      <p class="project-desc">${project.descriptor}</p>
    </header>
    <div class="project-main">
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

/* Phase 2: Five agents construct real DOM targets. This subsystem is intentionally
   independent from the content renderer above so the static portfolio stays usable. */
const Construction = (() => {
    const REGION = {
        UPPER: 'upper',
        MIDDLE: 'middle',
        BOTTOM: 'bottom'
    };
    const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const random = (min, max) => min + Math.random() * (max - min);

    const animate = (duration, update, cancelled = () => false) => new Promise((resolve) => {
        const start = performance.now();
        const tick = (now) => {
            if (cancelled()) {
                resolve(false);
                return;
            }
            const progress = clamp((now - start) / duration, 0, 1);
            update(ease(progress), progress);
            if (progress < 1) requestAnimationFrame(tick);
            else resolve(true);
        };
        requestAnimationFrame(tick);
    });

    class RevealEngine {
        static polygon(progress) {
            const diagonal = clamp(progress, 0, 1) * 2;
            if (diagonal <= 1) {
                const edge = `${diagonal * 100}%`;
                return `polygon(0 0, ${edge} 0, 0 ${edge})`;
            }
            const edge = `${(diagonal - 1) * 100}%`;
            return `polygon(0 0, 100% 0, 100% ${edge}, ${edge} 100%, 0 100%)`;
        }

        hide(target) {
            target.element.classList.add('construction-target');
            this.set(target, 0);
        }

        set(target, progress) {
            target.progress = progress;
            const clip = RevealEngine.polygon(progress);
            target.element.style.clipPath = clip;
            target.element.style.webkitClipPath = clip;
            target.element.style.willChange = 'clip-path';
        }

        complete(target) {
            target.progress = 1;
            [target.element, ...(target.textParts || []).map((part) => part.element)].forEach((element) => {
                element.style.clipPath = '';
                element.style.webkitClipPath = '';
                element.style.maskImage = '';
                element.style.webkitMaskImage = '';
                element.style.maskSize = '';
                element.style.webkitMaskSize = '';
                element.style.maskPosition = '';
                element.style.webkitMaskPosition = '';
                element.style.maskRepeat = '';
                element.style.webkitMaskRepeat = '';
                element.style.maskComposite = '';
                element.style.webkitMaskComposite = '';
            });
            target.element.style.willChange = '';
            target.element.classList.remove('construction-target');
        }

        revealAll(targets) {
            targets.forEach((target) => this.complete(target));
        }
    }

    class ElementRegistry {
        constructor() {
            this.targets = [];
        }

        regionFor(name) {
            if (name === 'header' || name.startsWith('hero')) return REGION.UPPER;
            if (name === 'future' || name === 'contact') return REGION.BOTTOM;
            return REGION.MIDDLE;
        }

        priorityFor(name) {
            if (name === 'header') return 100;
            if (name === 'hero-title') return 98;
            if (name.startsWith('hero')) return 92;
            if (name === 'work-heading') return 82;
            if (name.startsWith('project')) return 68;
            if (name.startsWith('about')) return 62;
            if (name.startsWith('toolkit') || name === 'tool-list') return 57;
            if (name === 'future') return 48;
            return 42;
        }

        discover() {
            this.targets = [...document.querySelectorAll('[data-animate-target]')]
                .filter((element) => !element.parentElement.closest('[data-animate-target]'))
                .map((element, index) => {
                    const name = element.dataset.animateTarget;
                    return {
                        id: `${name}-${index}`,
                        name,
                        element,
                        region: this.regionFor(name),
                        type: element.dataset.constructionType === 'normal' ? 'normal' : element.textContent.trim() ? 'text' : 'normal',
                        priority: this.priorityFor(name),
                        state: 'queued',
                        progress: 0,
                        rect: null
                    };
                });
            this.measure();
            return this.targets;
        }

        measure() {
            this.targets.forEach((target) => {
                const rect = target.element.getBoundingClientRect();
                target.rect = {
                    left: rect.left + window.scrollX,
                    top: rect.top + window.scrollY,
                    width: rect.width,
                    height: rect.height,
                    right: rect.right + window.scrollX,
                    bottom: rect.bottom + window.scrollY
                };
            });
        }

        progress(region) {
            const relevant = this.targets.filter((target) => target.region === region);
            if (!relevant.length) return 1;
            return relevant.filter((target) => target.state === 'complete').length / relevant.length;
        }

        allComplete() {
            return this.targets.every((target) => target.state === 'complete');
        }
    }

    class CursorAgent {
        constructor(manager, index, primaryRegion) {
            this.manager = manager;
            this.index = index;
            this.primaryRegion = primaryRegion;
            this.currentRegion = primaryRegion;
            this.busy = false;
            this.parked = false;
            this.mode = 'pointer';
            this.documentPosition = null;
            this.currentTarget = null;
            this.operation = 0;
            this.element = document.createElement('div');
            this.element.className = 'construction-cursor';
            this.element.dataset.cursor = index;
            this.element.innerHTML = `<span class="cursor-tip"></span><span class="cursor-label">C-${String(index + 1).padStart(2, '0')}</span>`;
            manager.overlay.append(this.element);
        }

        deploy(position) {
            this.documentPosition = position;
            this.render();
            this.element.classList.add('is-visible');
        }

        render() {
            if (!this.documentPosition) return;
            const x = this.documentPosition.x - window.scrollX;
            const y = this.documentPosition.y - window.scrollY;
            this.element.style.transform = `translate3d(${x}px,${y}px,0)`;
        }

        setPosition(position) {
            this.documentPosition = position;
            this.render();
        }

        setMode(mode) {
            this.mode = mode;
            this.element.classList.toggle('is-text', mode === 'text');
            this.element.querySelector('.cursor-label').textContent = mode === 'text' ? 'TYPE' : `C-${String(this.index + 1).padStart(2, '0')}`;
        }

        moveTo(position, duration, alive = () => true) {
            const start = this.documentPosition || position;
            return animate(duration, (progress) => this.setPosition({
                x: start.x + (position.x - start.x) * progress,
                y: start.y + (position.y - start.y) * progress
            }), () => !alive());
        }

        targetPoint(target, progress) {
            const rect = target.rect;
            return {
                x: rect.left + rect.width * progress,
                y: rect.top + rect.height * progress
            };
        }

        async construct(target, immediate = false) {
            const operation = ++this.operation;
            const alive = () => this.operation === operation && !this.manager.completed;
            this.busy = true;
            this.parked = false;
            this.currentRegion = target.region;
            this.currentTarget = target;
            await wait(immediate ? random(0, 85) : random(35, 420));
            if (!alive()) return;
            const approach = this.targetPoint(target, .015);
            const distance = Math.hypot((this.documentPosition?.x || approach.x) - approach.x, (this.documentPosition?.y || approach.y) - approach.y);
            if (!await this.moveTo(approach, clamp(150 + distance * .2 + random(-45, 70), 150, 560), alive) || !alive()) return;
            await wait(random(35, 105));
            if (!alive()) return;
            const diagonal = Math.hypot(target.rect.width, target.rect.height);
            if (!await animate(clamp(390 + diagonal * .38 + random(-90, 130), 430, 1220), (progress) => {
                    this.setPosition(this.targetPoint(target, progress));
                    this.manager.reveal.set(target, progress);
                }, () => !alive()) || !alive()) return;
            if (target.type === 'text' && target.textWriting) this.manager.normalFinished(target);
            else this.manager.completeTarget(target);
            this.busy = false;
            this.currentRegion = this.primaryRegion;
            this.currentTarget = null;
        }

        async write(target, immediate = false) {
            const operation = ++this.operation;
            const alive = () => this.operation === operation && !this.manager.completed;
            this.busy = true;
            this.parked = false;
            this.currentRegion = target.region;
            this.currentTarget = target;
            this.setMode('text');
            const entries = (target.textParts || []).flatMap((part) => part.lines.map((line, index) => ({
                part,
                line,
                index
            })));
            if (!entries.length) {
                this.setMode('pointer');
                this.busy = false;
                this.currentRegion = this.primaryRegion;
                this.currentTarget = null;
                this.manager.textFinished(target);
                return;
            }
            await wait(immediate ? random(0, 70) : random(80, 360));
            if (!alive()) return;
            for (const entry of entries) {
                const {
                    part,
                    line,
                    index
                } = entry;
                if (!await this.moveTo({
                        x: line.left,
                        y: line.top + line.height * .72
                    }, random(90, 210), alive) || !alive()) return;
                if (!await animate(clamp(95 + line.width * .34, 105, 290), (progress) => {
                        this.setPosition({
                            x: line.left + line.width * progress,
                            y: line.top + line.height * .72
                        });
                        this.manager.setTextMask(part, index, progress);
                    }, () => !alive()) || !alive()) return;
            }
            this.setMode('pointer');
            this.busy = false;
            this.currentRegion = this.primaryRegion;
            this.currentTarget = null;
            this.manager.textFinished(target);
        }

        cancel() {
            if (this.currentTarget?.state === 'claimed') this.manager.resetTarget(this.currentTarget);
            this.operation += 1;
            this.busy = false;
            this.parked = false;
            this.currentTarget = null;
            this.currentRegion = this.primaryRegion;
            this.setMode('pointer');
        }

        async park(side) {
            if (this.busy || this.parked) return;
            this.parked = true;
            const operation = ++this.operation;
            const alive = () => this.operation === operation && !this.manager.completed && this.parked;
            await this.moveTo({
                x: window.scrollX + (side === 'left' ? -96 : window.innerWidth + 96),
                y: window.scrollY + window.innerHeight * (.16 + (this.index % 4) * .19)
            }, random(180, 360), alive);
        }

        retire() {
            this.element.classList.add('is-exiting');
        }
    }

    class ConstructionManager {
        constructor() {
            this.registry = new ElementRegistry();
            this.reveal = new RevealEngine();
            this.agents = [];
            this.overlay = null;
            this.state = 'INITIALISING';
            this.completed = false;
            this.formation = '3-1-1';
            this.cursorFrame = null;
            this.resizeTimer = null;
            this.scrollFrame = null;
            this.handleResize = this.handleResize.bind(this);
            this.handleScroll = this.handleScroll.bind(this);
        }

        supportsConstruction() {
            return !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
                'requestAnimationFrame' in window &&
                CSS.supports('clip-path', 'polygon(0 0, 100% 0, 0 100%)');
        }

        async waitForLayout() {
            const images = [...document.images];
            const imagesReady = Promise.all(images.map((image) => image.complete ?
                Promise.resolve() :
                new Promise((resolve) => {
                    image.addEventListener('load', resolve, {
                        once: true
                    });
                    image.addEventListener('error', resolve, {
                        once: true
                    });
                })));
            const fontsReady = document.fonts?.ready || Promise.resolve();
            await Promise.race([Promise.all([imagesReady, fontsReady]), wait(2800)]);
            await frame();
            await frame();
        }

        async start() {
            if (!this.supportsConstruction()) return this.fallback();
            document.body.classList.add('construction-pending');
            document.body.setAttribute('aria-busy', 'true');
            try {
                this.state = 'PREPARING_TARGETS';
                await this.waitForLayout();
                this.registry.discover();
                if (this.registry.targets.length < 5 || this.registry.targets.some((target) => !target.rect.width || !target.rect.height)) throw new Error('Targets could not be measured');
                this.registry.targets.forEach((target) => this.reveal.hide(target));
                this.createOverlay();
                document.body.classList.remove('construction-pending');
                document.body.classList.add('construction-active');
                this.state = 'DEPLOYING_CURSORS';
                this.deployAgents();
                this.beginCursorFrame();
                window.addEventListener('resize', this.handleResize, {
                    passive: true
                });
                window.addEventListener('scroll', this.handleScroll, {
                    passive: true
                });
                window.addEventListener('keydown', (event) => {
                    if (event.key === 'Escape') this.finalise();
                }, {
                    once: true
                });
                await wait(260);
                this.state = 'CONSTRUCTING';
                this.startInitialFormation();
            } catch (error) {
                this.fallback();
            }
        }

        createOverlay() {
            this.overlay = document.createElement('div');
            this.overlay.className = 'construction-overlay';
            this.overlay.setAttribute('aria-hidden', 'true');
            document.body.append(this.overlay);
        }

        deployAgents() {
            const primaries = [REGION.UPPER, REGION.UPPER, REGION.UPPER, REGION.MIDDLE, REGION.BOTTOM];
            this.agents = primaries.map((region, index) => new CursorAgent(this, index, region));
            this.agents.forEach((agent, index) => agent.deploy({
                x: window.scrollX + window.innerWidth * (.1 + index * .18),
                y: window.scrollY + window.innerHeight * (.76 + (index % 2) * .08)
            }));
        }

        startInitialFormation() {
            const textTarget = this.registry.targets.find((target) => target.type === 'text' && target.state === 'queued');
            if (textTarget) this.startTarget(this.agents[0], textTarget);
            this.dispatch();
        }

        getFormation() {
            const upper = this.registry.progress(REGION.UPPER);
            const middle = this.registry.progress(REGION.MIDDLE);
            const bottom = this.registry.progress(REGION.BOTTOM);
            const next = upper < .56 || (middle > .82 && bottom < .7) ? '3-1-1' : '2-2-1';
            this.formation = next;
            document.body.dataset.constructionFormation = next;
            return next === '3-1-1' ?
                {
                    [REGION.UPPER]: 3,
                    [REGION.MIDDLE]: 1,
                    [REGION.BOTTOM]: 1
                } :
                {
                    [REGION.UPPER]: 2,
                    [REGION.MIDDLE]: 2,
                    [REGION.BOTTOM]: 1
                };
        }

        inViewport(target) {
            return target.rect.top < window.scrollY + window.innerHeight * .96 && target.rect.bottom > window.scrollY + 42;
        }

        withinTransferWindow(target) {
            const margin = window.innerHeight * .22;
            return target.rect.bottom > window.scrollY - margin && target.rect.top < window.scrollY + window.innerHeight + margin;
        }

        claim(agent, target) {
            target.state = 'claimed';
            target.agent = agent.index;
        }

        startTarget(agent, target, immediate = false) {
            if (target.type === 'text') {
                const partner = this.agents.find((candidate) => candidate !== agent && !candidate.busy && !candidate.parked);
                if (!partner) return false;
                this.claim(agent, target);
                this.prepareTextMask(target);
                partner.write(target, immediate);
            } else this.claim(agent, target);
            agent.construct(target, immediate).then(() => this.dispatch());
            return true;
        }

        chooseTarget(agent) {
            const formation = this.getFormation();
            const activeByRegion = this.agents.reduce((count, candidate) => {
                if (candidate.busy) count[candidate.currentRegion] += 1;
                return count;
            }, {
                [REGION.UPPER]: 0,
                [REGION.MIDDLE]: 0,
                [REGION.BOTTOM]: 0
            });
            const candidates = this.registry.targets.filter((target) => target.state === 'queued' && this.inViewport(target));
            if (!candidates.length) return null;
            return candidates.map((target) => {
                const score = (() => {
                    const regionalNeed = formation[target.region] - activeByRegion[target.region];
                    const primaryBonus = target.region === agent.primaryRegion ? 7 : 0;
                    const proximity = Math.max(0, 18 - (target.rect.top - window.scrollY) / Math.max(1, window.innerHeight) * 7);
                    return target.priority + regionalNeed * 13 + primaryBonus + proximity + random(0, 4);
                })();
                return {
                    target,
                    score
                };
            }).sort((a, b) => b.score - a.score)[0].target;
        }

        dispatch(immediate = false) {
            if (this.completed) return;
            const queuedInView = this.registry.targets.some((target) => target.state === 'queued' && this.inViewport(target));
            if (queuedInView) this.agents.filter((agent) => !agent.busy && agent.parked).forEach((agent) => {
                agent.parked = false;
            });
            this.agents.forEach((agent) => {
                if (agent.busy || agent.parked) return;
                const target = this.chooseTarget(agent);
                if (!target) return;
                this.startTarget(agent, target, immediate);
            });
            this.agents.filter((agent) => !agent.busy && !agent.parked).forEach((agent) => agent.park(agent.index % 2 ? 'right' : 'left'));
        }

        completeTarget(target) {
            if (target.state === 'complete') return;
            target.state = 'complete';
            this.reveal.complete(target);
            if (this.registry.allComplete()) this.finalise();
            else this.dispatch();
        }

        normalFinished(target) {
            target.normalDone = true;
            if (target.textDone) this.completeTarget(target);
        }

        textFinished(target) {
            target.textDone = true;
            target.textWriting = false;
            if (target.normalDone) this.completeTarget(target);
            this.dispatch();
        }

        textElements(element) {
            const selector = 'h1,h2,h3,h4,p,a,dt,dd,li,small,span,b';
            const elements = [...element.querySelectorAll(selector)];
            if (element.matches(selector)) elements.unshift(element);
            return [...new Set(elements)].filter((candidate) => candidate.textContent.trim() &&
                !candidate.querySelector('[data-animate-target]') &&
                (!['SPAN', 'B'].includes(candidate.tagName) || !candidate.parentElement.closest('h1,h2,h3,h4,p,a,dt,dd,li,small')));
        }

        prepareTextMask(target) {
            target.textParts = this.textElements(target.element).map((element) => {
                const rect = element.getBoundingClientRect();
                return {
                    element,
                    lines: this.textLines(element),
                    rect: {
                        left: rect.left + window.scrollX,
                        top: rect.top + window.scrollY
                    }
                };
            }).filter((part) => part.lines.length);
            target.textWriting = target.textParts.length > 0;
            target.textDone = !target.textWriting;
            if (target.textWriting) target.textParts.forEach((part) => this.setTextMask(part, 0, 0));
        }

        setTextMask(part, activeLine, progress) {
            const masks = part.lines.map((line, index) => {
                const amount = index < activeLine ? 1 : index === activeLine ? progress : 0;
                return amount <= 0 ? 'linear-gradient(transparent,transparent)' : `linear-gradient(to right,#000 0 ${amount * 100}%,transparent ${amount * 100}% 100%)`;
            });
            const sizes = part.lines.map((line) => `${Math.max(1, line.width)}px ${Math.max(1, line.height)}px`);
            const positions = part.lines.map((line) => `${line.left - part.rect.left}px ${line.top - part.rect.top}px`);
            const repeats = part.lines.map(() => 'no-repeat');
            part.element.style.maskImage = masks.join(',');
            part.element.style.webkitMaskImage = masks.join(',');
            part.element.style.maskSize = sizes.join(',');
            part.element.style.webkitMaskSize = sizes.join(',');
            part.element.style.maskPosition = positions.join(',');
            part.element.style.webkitMaskPosition = positions.join(',');
            part.element.style.maskRepeat = repeats.join(',');
            part.element.style.webkitMaskRepeat = repeats.join(',');
            part.element.style.maskComposite = part.lines.map(() => 'add').join(',');
            part.element.style.webkitMaskComposite = part.lines.map(() => 'source-over').join(',');
        }

        resetTarget(target) {
            if (target.state === 'complete') return;
            target.state = 'queued';
            target.progress = 0;
            target.normalDone = false;
            target.textDone = false;
            target.textWriting = false;
            (target.textParts || []).forEach((part) => {
                part.element.style.maskImage = '';
                part.element.style.webkitMaskImage = '';
            });
            target.textParts = null;
            this.reveal.hide(target);
        }

        textLines(element) {
            try {
                const rects = [];
                const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
                    acceptNode: (node) => node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
                });
                let node;
                while ((node = walker.nextNode())) {
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    [...range.getClientRects()].forEach((rect) => {
                        if (rect.width && rect.height) rects.push({
                            left: rect.left + window.scrollX,
                            right: rect.right + window.scrollX,
                            top: rect.top + window.scrollY,
                            bottom: rect.bottom + window.scrollY,
                            height: rect.height
                        });
                    });
                }
                return rects.sort((a, b) => a.top - b.top || a.left - b.left).reduce((lines, rect) => {
                    const current = lines[lines.length - 1];
                    if (current && Math.abs(current.top - rect.top) < 3) {
                        current.left = Math.min(current.left, rect.left);
                        current.right = Math.max(current.right, rect.right);
                        current.height = Math.max(current.height, rect.height);
                    } else lines.push({
                        ...rect
                    });
                    return lines;
                }, []).map((line) => ({
                    ...line,
                    width: line.right - line.left
                }));
            } catch (error) {
                return [];
            }
        }

        beginCursorFrame() {
            const update = () => {
                if (this.completed) return;
                this.agents.forEach((agent) => agent.render());
                this.cursorFrame = requestAnimationFrame(update);
            };
            this.cursorFrame = requestAnimationFrame(update);
        }

        handleResize() {
            window.clearTimeout(this.resizeTimer);
            this.resizeTimer = window.setTimeout(() => this.registry.measure(), 140);
        }

        handleScroll() {
            if (this.completed) return;
            if (this.scrollFrame) return;
            this.scrollFrame = requestAnimationFrame(() => {
                this.scrollFrame = null;
                if (this.completed) return;
                this.state = 'VIEWPORT_CHANGE';
                this.agents.forEach((agent) => {
                    if (agent.currentTarget && !this.withinTransferWindow(agent.currentTarget)) agent.cancel();
                });
                const queuedInView = this.registry.targets.some((target) => target.state === 'queued' && this.inViewport(target));
                if (queuedInView) this.agents.filter((agent) => !agent.busy).forEach((agent) => {
                    agent.parked = false;
                });
                this.state = 'CONSTRUCTING';
                this.dispatch(true);
            });
        }

        async finalise() {
            if (this.completed) return;
            this.completed = true;
            this.state = 'FINALISING';
            this.reveal.revealAll(this.registry.targets);
            this.agents.forEach((agent) => agent.retire());
            await wait(340);
            this.overlay?.remove();
            cancelAnimationFrame(this.cursorFrame);
            cancelAnimationFrame(this.scrollFrame);
            document.body.classList.remove('construction-active', 'construction-pending');
            document.body.removeAttribute('aria-busy');
            delete document.body.dataset.constructionFormation;
            window.removeEventListener('resize', this.handleResize);
            window.removeEventListener('scroll', this.handleScroll);
            this.state = 'COMPLETED';
        }

        fallback() {
            this.state = 'FALLBACK';
            this.completed = true;
            this.reveal.revealAll(this.registry.targets);
            this.overlay?.remove();
            cancelAnimationFrame(this.cursorFrame);
            cancelAnimationFrame(this.scrollFrame);
            document.body.classList.remove('construction-active', 'construction-pending');
            document.body.removeAttribute('aria-busy');
            delete document.body.dataset.constructionFormation;
            window.removeEventListener('resize', this.handleResize);
            window.removeEventListener('scroll', this.handleScroll);
        }
    }

    return ConstructionManager;
})();

new Construction().start();