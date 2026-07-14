"use strict";
/**
 * LAYER 1: Curriculum Definition
 *
 * This file contains ONLY the raw curriculum hierarchy.
 * No educational content, no metadata, no generated text.
 * Stable slug-based IDs that will never change regardless of order.
 *
 * ID format:
 *   Stage:   {track}.{stage-slug}
 *   Module:  {track}.{stage-slug}.{module-slug}
 *   Lesson:  {track}.{stage-slug}.{module-slug}.lesson
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.curriculumBlueprint = exports.CURRICULUM_VERSION = void 0;
exports.CURRICULUM_VERSION = 1;
// ─── Helper ───────────────────────────────────────────────────────────────────
function slug(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function feLesson(stageSlug, title) {
    return { id: `frontend.${stageSlug}.${slug(title)}`, title };
}
function feModule(stageSlug, title) {
    const moduleSlug = slug(title);
    return {
        id: `frontend.${stageSlug}.${moduleSlug}`,
        title,
        lessons: [{ id: `frontend.${stageSlug}.${moduleSlug}.lesson`, title: `Mastering ${title}` }],
    };
}
function trackModule(track, stageSlug, title) {
    const moduleSlug = slug(title);
    return {
        id: `${track}.${stageSlug}.${moduleSlug}`,
        title,
        lessons: [{ id: `${track}.${stageSlug}.${moduleSlug}.lesson`, title: `Mastering ${title}` }],
    };
}
function trackStage(track, stageSlug, title, moduleTitles) {
    return {
        id: `${track}.${stageSlug}`,
        track,
        title,
        modules: moduleTitles.map((moduleTitle) => trackModule(track, stageSlug, moduleTitle)),
    };
}
function csModule(stageSlug, title) {
    return {
        id: `computer-science.${stageSlug}.module`,
        title,
        lessons: [{ id: `computer-science.${stageSlug}.lesson`, title: `${title} — Algorithms & Data Structures` }],
    };
}
function psModule(stageSlug, title, problemTarget) {
    return {
        id: `problem-solving.${stageSlug}.module`,
        title,
        lessons: [{ id: `problem-solving.${stageSlug}.lesson`, title: `${title} (Target: ${problemTarget} problems)` }],
    };
}
// ─── Track 1: Frontend Engineering ───────────────────────────────────────────
const FRONTEND_STAGES = [
    {
        id: "frontend.javascript-core",
        track: "frontend",
        title: "JavaScript Core",
        modules: [
            feModule("javascript-core", "Objects"),
            feModule("javascript-core", "Object Internals"),
            feModule("javascript-core", "Reference vs Value"),
            feModule("javascript-core", "Memory Model"),
            feModule("javascript-core", "Stack & Heap"),
            feModule("javascript-core", "Shallow Copy"),
            feModule("javascript-core", "Deep Copy"),
            feModule("javascript-core", "Prototype"),
            feModule("javascript-core", "Prototype Chain"),
            feModule("javascript-core", "Classes"),
            feModule("javascript-core", "Execution Context"),
            feModule("javascript-core", "Lexical Environment"),
            feModule("javascript-core", "Functions Internals"),
            feModule("javascript-core", "Event Loop"),
            feModule("javascript-core", "Promise Internals"),
            feModule("javascript-core", "Async/Await Internals"),
            feModule("javascript-core", "Modules"),
            feModule("javascript-core", "Error Handling"),
            feModule("javascript-core", "Memory Management"),
            feModule("javascript-core", "Garbage Collection"),
            feModule("javascript-core", "Advanced Patterns"),
        ],
    },
    {
        id: "frontend.browser-internals",
        track: "frontend",
        title: "Browser Internals",
        modules: [
            feModule("browser-internals", "Browser Architecture"),
            feModule("browser-internals", "Rendering Pipeline"),
            feModule("browser-internals", "HTML Parser"),
            feModule("browser-internals", "DOM"),
            feModule("browser-internals", "CSSOM"),
            feModule("browser-internals", "Render Tree"),
            feModule("browser-internals", "Layout"),
            feModule("browser-internals", "Paint"),
            feModule("browser-internals", "Composite"),
            feModule("browser-internals", "Reflow"),
            feModule("browser-internals", "Repaint"),
            feModule("browser-internals", "Event Propagation"),
            feModule("browser-internals", "Event Delegation"),
            feModule("browser-internals", "Web APIs"),
            feModule("browser-internals", "LocalStorage"),
            feModule("browser-internals", "SessionStorage"),
            feModule("browser-internals", "Cookies"),
            feModule("browser-internals", "IndexedDB"),
            feModule("browser-internals", "Fetch"),
            feModule("browser-internals", "Network"),
            feModule("browser-internals", "Caching"),
        ],
    },
    {
        id: "frontend.react-internals",
        track: "frontend",
        title: "React Internals",
        modules: [
            feModule("react-internals", "Virtual DOM"),
            feModule("react-internals", "Fiber"),
            feModule("react-internals", "Scheduler"),
            feModule("react-internals", "Reconciliation"),
            feModule("react-internals", "Diffing"),
            feModule("react-internals", "Render Phase"),
            feModule("react-internals", "Commit Phase"),
            feModule("react-internals", "React Rendering"),
            feModule("react-internals", "State Management"),
            feModule("react-internals", "Context Internals"),
            feModule("react-internals", "Memoization"),
            feModule("react-internals", "Concurrent Rendering"),
            feModule("react-internals", "Suspense"),
            feModule("react-internals", "Hydration"),
            feModule("react-internals", "Server Components"),
        ],
    },
    {
        id: "frontend.software-architecture",
        track: "frontend",
        title: "Software Architecture",
        modules: [
            feModule("software-architecture", "SOLID"),
            feModule("software-architecture", "DRY"),
            feModule("software-architecture", "KISS"),
            feModule("software-architecture", "YAGNI"),
            feModule("software-architecture", "Composition"),
            feModule("software-architecture", "Design Patterns"),
            feModule("software-architecture", "Layered Architecture"),
            feModule("software-architecture", "Feature-based Architecture"),
            feModule("software-architecture", "Modular Architecture"),
            feModule("software-architecture", "State Architecture"),
            feModule("software-architecture", "Dependency Injection"),
            feModule("software-architecture", "Scalability"),
            feModule("software-architecture", "Maintainability"),
        ],
    },
    {
        id: "frontend.typescript",
        track: "frontend",
        title: "TypeScript",
        modules: [
            feModule("typescript", "Basic Types"),
            feModule("typescript", "Interfaces"),
            feModule("typescript", "Type Aliases"),
            feModule("typescript", "Generics"),
            feModule("typescript", "Utility Types"),
            feModule("typescript", "Mapped Types"),
            feModule("typescript", "Conditional Types"),
            feModule("typescript", "Infer"),
            feModule("typescript", "Declaration Merging"),
            feModule("typescript", "tsconfig"),
        ],
    },
    {
        id: "frontend.testing",
        track: "frontend",
        title: "Testing",
        modules: [
            feModule("testing", "Unit Testing"),
            feModule("testing", "Integration Testing"),
            feModule("testing", "E2E Testing"),
            feModule("testing", "Mocking"),
            feModule("testing", "Test Strategy"),
            feModule("testing", "Coverage"),
        ],
    },
    {
        id: "frontend.performance-engineering",
        track: "frontend",
        title: "Performance Engineering",
        modules: [
            feModule("performance-engineering", "Rendering Performance"),
            feModule("performance-engineering", "Bundle Optimization"),
            feModule("performance-engineering", "Lazy Loading"),
            feModule("performance-engineering", "Code Splitting"),
            feModule("performance-engineering", "Profiling"),
            feModule("performance-engineering", "Lighthouse"),
            feModule("performance-engineering", "Core Web Vitals"),
        ],
    },
    {
        id: "frontend.backend-fundamentals",
        track: "frontend",
        title: "Backend Fundamentals",
        modules: [
            feModule("backend-fundamentals", "HTTP"),
            feModule("backend-fundamentals", "REST"),
            feModule("backend-fundamentals", "GraphQL"),
            feModule("backend-fundamentals", "Authentication"),
            feModule("backend-fundamentals", "Authorization"),
            feModule("backend-fundamentals", "JWT"),
            feModule("backend-fundamentals", "Cookies & Sessions"),
            feModule("backend-fundamentals", "CORS"),
            feModule("backend-fundamentals", "WebSockets"),
            feModule("backend-fundamentals", "Caching Strategies"),
            feModule("backend-fundamentals", "Database Basics"),
        ],
    },
    {
        id: "frontend.product-engineering",
        track: "frontend",
        title: "Product Engineering",
        modules: [
            feModule("product-engineering", "Accessibility"),
            feModule("product-engineering", "WCAG"),
            feModule("product-engineering", "Semantic HTML"),
            feModule("product-engineering", "Keyboard Navigation"),
            feModule("product-engineering", "Web Security"),
            feModule("product-engineering", "OWASP Top 10"),
            feModule("product-engineering", "Authentication"),
            feModule("product-engineering", "Authorization"),
            feModule("product-engineering", "OAuth"),
            feModule("product-engineering", "JWT"),
            feModule("product-engineering", "Cookies"),
            feModule("product-engineering", "Sessions"),
            feModule("product-engineering", "CSP"),
            feModule("product-engineering", "XSS"),
            feModule("product-engineering", "CSRF"),
            feModule("product-engineering", "CORS"),
            feModule("product-engineering", "Browser Storage"),
            feModule("product-engineering", "Service Workers"),
            feModule("product-engineering", "PWA"),
            feModule("product-engineering", "SEO"),
            feModule("product-engineering", "Internationalization (i18n)"),
            feModule("product-engineering", "Error Monitoring"),
            feModule("product-engineering", "Logging"),
            feModule("product-engineering", "Analytics"),
            feModule("product-engineering", "Feature Flags"),
            feModule("product-engineering", "Performance Profiling"),
        ],
    },
    {
        id: "frontend.advanced-projects",
        track: "frontend",
        title: "Advanced Projects",
        modules: [
            feModule("advanced-projects", "Full-Stack App"),
            feModule("advanced-projects", "Design System"),
            feModule("advanced-projects", "OSS Contribution"),
            feModule("advanced-projects", "Interview Capstone"),
        ],
    },
];
// ─── Track 1 Extension: Software Engineering Foundations ──────────────────────
const COMPUTER_SYSTEMS_STAGES = [
    {
        id: "frontend.computer-systems",
        track: "computer-systems",
        title: "Computer Systems",
        modules: [
            feModule("computer-systems", "How Computers Work"),
            feModule("computer-systems", "Binary & Number Systems"),
            feModule("computer-systems", "CPU"),
            feModule("computer-systems", "Memory"),
            feModule("computer-systems", "RAM vs Disk"),
            feModule("computer-systems", "Stack vs Heap"),
            feModule("computer-systems", "Process vs Thread"),
            feModule("computer-systems", "Compiler vs Interpreter"),
            feModule("computer-systems", "Performance Basics"),
        ],
    },
];
const OPERATING_SYSTEMS_STAGES = [
    {
        id: "frontend.operating-systems",
        track: "computer-systems",
        title: "Operating Systems",
        modules: [
            feModule("operating-systems", "Operating Systems Basics"),
            feModule("operating-systems", "Processes"),
            feModule("operating-systems", "Threads"),
            feModule("operating-systems", "Scheduling"),
            feModule("operating-systems", "Synchronization"),
            feModule("operating-systems", "Deadlocks"),
            feModule("operating-systems", "Memory Management"),
            feModule("operating-systems", "Virtual Memory"),
            feModule("operating-systems", "Paging"),
            feModule("operating-systems", "File Systems"),
            feModule("operating-systems", "IPC"),
            feModule("operating-systems", "Caching"),
        ],
    },
];
const NETWORKING_STAGES = [
    {
        id: "frontend.networking",
        track: "computer-systems",
        title: "Networking",
        modules: [
            feModule("networking", "Networking Basics"),
            feModule("networking", "TCP/IP"),
            feModule("networking", "DNS"),
            feModule("networking", "HTTPS"),
            feModule("networking", "TLS / SSL"),
            feModule("networking", "HTTP Deep Dive"),
            feModule("networking", "HTTP/2"),
            feModule("networking", "HTTP/3"),
            feModule("networking", "WebSocket"),
            feModule("networking", "Server Sent Events"),
            feModule("networking", "CDN"),
            feModule("networking", "Reverse Proxy"),
            feModule("networking", "Load Balancing"),
            feModule("networking", "Nginx Basics"),
        ],
    },
];
const DATABASES_STAGES = [
    {
        id: "frontend.databases",
        track: "databases",
        title: "Databases",
        modules: [
            feModule("databases", "Database Fundamentals"),
            feModule("databases", "Relational Databases"),
            feModule("databases", "SQL"),
            feModule("databases", "Joins"),
            feModule("databases", "Indexes"),
            feModule("databases", "Transactions"),
            feModule("databases", "ACID"),
            feModule("databases", "Isolation Levels"),
            feModule("databases", "Query Optimization"),
            feModule("databases", "Normalization"),
            feModule("databases", "NoSQL"),
            feModule("databases", "MongoDB"),
            feModule("databases", "Redis"),
            feModule("databases", "Database Design"),
        ],
    },
];
const SOFTWARE_ENGINEERING_STAGES = [
    {
        id: "frontend.software-engineering",
        track: "software-engineering",
        title: "Software Engineering",
        modules: [
            trackModule("software-engineering", "software-engineering", "SDLC"),
            trackModule("software-engineering", "software-engineering", "Requirements Analysis"),
            trackModule("software-engineering", "software-engineering", "Software Design"),
            trackModule("software-engineering", "software-engineering", "Design Principles"),
            trackModule("software-engineering", "software-engineering", "Design Patterns"),
            trackModule("software-engineering", "software-engineering", "Refactoring"),
            trackModule("software-engineering", "software-engineering", "Clean Code"),
            trackModule("software-engineering", "software-engineering", "Code Smells"),
            trackModule("software-engineering", "software-engineering", "Git Workflows"),
            trackModule("software-engineering", "software-engineering", "Code Reviews"),
            trackModule("software-engineering", "software-engineering", "Testing Strategy"),
            trackModule("software-engineering", "software-engineering", "Documentation"),
            trackModule("software-engineering", "software-engineering", "Debugging Strategies"),
            trackModule("software-engineering", "software-engineering", "Estimation & Planning"),
            trackModule("software-engineering", "software-engineering", "Agile Fundamentals"),
            trackModule("software-engineering", "software-engineering", "CI/CD Fundamentals"),
            trackModule("software-engineering", "software-engineering", "Software Quality"),
            trackModule("software-engineering", "software-engineering", "Engineering Culture"),
        ],
    },
];
const ENGINEERING_PRACTICE_STAGES = [
    trackStage("software-engineering", "engineering-practice", "Engineering Practice", [
        "Build from Scratch",
        "Refactor Old Project",
        "Debug Broken Application",
        "Read Unfamiliar Code",
        "Architecture Review",
        "Performance Optimization",
        "Accessibility Audit",
        "Security Audit",
        "Testing Challenge",
    ]),
];
const AI_ENGINEERING_STAGES = [
    trackStage("software-engineering", "ai-engineering", "AI Engineering", [
        "AI-assisted Debugging",
        "AI-assisted Testing",
        "AI Code Review",
        "Prompt Engineering for Engineers",
        "Validating AI Output",
        "Detecting Hallucinations",
        "Using AI Without Losing Engineering Thinking",
    ]),
];
const CAREER_MILESTONE_STAGES = [
    trackStage("software-engineering", "career-milestones", "Career Milestones", [
        "Portfolio Review",
        "Resume Review",
        "GitHub Review",
        "LinkedIn Review",
        "Mock Interview",
        "Real Project Assessment",
    ]),
];
const DESIGN_PATTERNS_STAGES = [
    {
        id: "frontend.design-patterns",
        track: "frontend",
        title: "Design Patterns",
        modules: [
            feModule("design-patterns", "Factory"),
            feModule("design-patterns", "Strategy"),
            feModule("design-patterns", "Observer"),
            feModule("design-patterns", "Builder"),
            feModule("design-patterns", "Singleton"),
            feModule("design-patterns", "Adapter"),
            feModule("design-patterns", "Facade"),
            feModule("design-patterns", "Repository"),
            feModule("design-patterns", "Command"),
            feModule("design-patterns", "Dependency Injection"),
        ],
    },
];
const SECURITY_STAGES = [
    {
        id: "frontend.security",
        track: "frontend",
        title: "Security",
        modules: [
            feModule("security", "OWASP Top 10"),
            feModule("security", "XSS"),
            feModule("security", "CSRF"),
            feModule("security", "SQL Injection"),
            feModule("security", "CSP"),
            feModule("security", "CORS Deep Dive"),
            feModule("security", "Authentication"),
            feModule("security", "Authorization"),
            feModule("security", "JWT"),
            feModule("security", "OAuth"),
            feModule("security", "Password Hashing"),
            feModule("security", "Secrets Management"),
        ],
    },
];
const SYSTEM_DESIGN_STAGES = [
    {
        id: "frontend.system-design",
        track: "frontend",
        title: "System Design",
        modules: [
            feModule("system-design", "Scalability"),
            feModule("system-design", "Availability"),
            feModule("system-design", "CAP Theorem"),
            feModule("system-design", "Monolith vs Microservices"),
            feModule("system-design", "Message Queues"),
            feModule("system-design", "Event Driven Architecture"),
            feModule("system-design", "Caching Strategies"),
            feModule("system-design", "Horizontal Scaling"),
            feModule("system-design", "Vertical Scaling"),
        ],
    },
];
const DEVOPS_STAGES = [
    {
        id: "frontend.devops-basics",
        track: "frontend",
        title: "DevOps Basics",
        modules: [
            feModule("devops-basics", "Linux Basics"),
            feModule("devops-basics", "Bash"),
            feModule("devops-basics", "Docker"),
            feModule("devops-basics", "Docker Compose"),
            feModule("devops-basics", "CI/CD"),
            feModule("devops-basics", "GitHub Actions"),
            feModule("devops-basics", "Deployment"),
            feModule("devops-basics", "Environment Variables"),
        ],
    },
];
const DEBUGGING_STAGES = [
    {
        id: "frontend.debugging",
        track: "frontend",
        title: "Debugging",
        modules: [
            feModule("debugging", "Chrome DevTools"),
            feModule("debugging", "React DevTools"),
            feModule("debugging", "Memory Profiling"),
            feModule("debugging", "Performance Profiling"),
            feModule("debugging", "Network Debugging"),
        ],
    },
];
const ENGINEERING_SKILLS_STAGES = [
    {
        id: "frontend.engineering-skills",
        track: "frontend",
        title: "Engineering Skills",
        modules: [
            feModule("engineering-skills", "Reading Documentation"),
            feModule("engineering-skills", "Reading Source Code"),
            feModule("engineering-skills", "Writing Technical Notes"),
            feModule("engineering-skills", "Writing ADRs"),
            feModule("engineering-skills", "Engineering Trade-offs"),
            feModule("engineering-skills", "Decision Making"),
        ],
    },
];
const CAREER_PREPARATION_STAGES = [
    {
        id: "frontend.career-preparation",
        track: "frontend",
        title: "Career Preparation",
        modules: [
            feModule("career-preparation", "Resume"),
            feModule("career-preparation", "GitHub"),
            feModule("career-preparation", "Portfolio"),
            feModule("career-preparation", "Technical Interviews"),
            feModule("career-preparation", "Behavioral Interviews"),
            feModule("career-preparation", "Product Thinking"),
            feModule("career-preparation", "Freelancing Basics"),
        ],
    },
];
// ─── Track 2: Computer Science ────────────────────────────────────────────────
const CS_STAGES = [
    { id: "computer-science.big-o", track: "computer-science", title: "Big O Notation", modules: [csModule("big-o", "Big O Notation")] },
    { id: "computer-science.arrays", track: "computer-science", title: "Arrays", modules: [csModule("arrays", "Arrays")] },
    { id: "computer-science.strings", track: "computer-science", title: "Strings", modules: [csModule("strings", "Strings")] },
    { id: "computer-science.hash-tables", track: "computer-science", title: "Hash Tables", modules: [csModule("hash-tables", "Hash Tables")] },
    { id: "computer-science.stack", track: "computer-science", title: "Stack", modules: [csModule("stack", "Stack")] },
    { id: "computer-science.queue", track: "computer-science", title: "Queue", modules: [csModule("queue", "Queue")] },
    { id: "computer-science.linked-list", track: "computer-science", title: "Linked List", modules: [csModule("linked-list", "Linked List")] },
    { id: "computer-science.recursion", track: "computer-science", title: "Recursion", modules: [csModule("recursion", "Recursion")] },
    { id: "computer-science.trees", track: "computer-science", title: "Trees", modules: [csModule("trees", "Trees")] },
    { id: "computer-science.bst", track: "computer-science", title: "Binary Search Tree", modules: [csModule("bst", "Binary Search Tree")] },
    { id: "computer-science.heap", track: "computer-science", title: "Heap", modules: [csModule("heap", "Heap")] },
    { id: "computer-science.trie", track: "computer-science", title: "Trie", modules: [csModule("trie", "Trie")] },
    { id: "computer-science.graphs", track: "computer-science", title: "Graphs", modules: [csModule("graphs", "Graphs")] },
    { id: "computer-science.dfs", track: "computer-science", title: "DFS", modules: [csModule("dfs", "Depth-First Search")] },
    { id: "computer-science.bfs", track: "computer-science", title: "BFS", modules: [csModule("bfs", "Breadth-First Search")] },
    { id: "computer-science.sorting", track: "computer-science", title: "Sorting Algorithms", modules: [csModule("sorting", "Sorting Algorithms")] },
    { id: "computer-science.searching", track: "computer-science", title: "Searching Algorithms", modules: [csModule("searching", "Searching Algorithms")] },
    { id: "computer-science.greedy", track: "computer-science", title: "Greedy", modules: [csModule("greedy", "Greedy Algorithms")] },
    { id: "computer-science.backtracking", track: "computer-science", title: "Backtracking", modules: [csModule("backtracking", "Backtracking")] },
    { id: "computer-science.dynamic-programming", track: "computer-science", title: "Dynamic Programming", modules: [csModule("dynamic-programming", "Dynamic Programming")] },
    { id: "computer-science.bit-manipulation", track: "computer-science", title: "Bit Manipulation", modules: [csModule("bit-manipulation", "Bit Manipulation")] },
    { id: "computer-science.segment-tree", track: "computer-science", title: "Segment Tree", modules: [csModule("segment-tree", "Segment Tree")] },
    { id: "computer-science.union-find", track: "computer-science", title: "Union-Find", modules: [csModule("union-find", "Union-Find / Disjoint Set")] },
    { id: "computer-science.system-design", track: "computer-science", title: "System Design Fundamentals", modules: [csModule("system-design", "System Design Fundamentals")] },
];
// ─── Track 3: Problem Solving ─────────────────────────────────────────────────
const PS_STAGES = [
    { id: "problem-solving.foundations", track: "problem-solving", title: "Programming Foundations", modules: [psModule("foundations", "Programming Foundations", 20)] },
    { id: "problem-solving.easy", track: "problem-solving", title: "Easy Problems", modules: [psModule("easy", "Easy Problems", 30)] },
    { id: "problem-solving.easy-plus", track: "problem-solving", title: "Easy+", modules: [psModule("easy-plus", "Easy+", 30)] },
    { id: "problem-solving.medium", track: "problem-solving", title: "Medium Problems", modules: [psModule("medium", "Medium Problems", 50)] },
    { id: "problem-solving.medium-plus", track: "problem-solving", title: "Medium+", modules: [psModule("medium-plus", "Medium+", 40)] },
    { id: "problem-solving.hard", track: "problem-solving", title: "Hard Problems", modules: [psModule("hard", "Hard Problems", 20)] },
    { id: "problem-solving.interview-patterns", track: "problem-solving", title: "Interview Patterns", modules: [psModule("interview-patterns", "Interview Patterns", 30)] },
    { id: "problem-solving.blind-75", track: "problem-solving", title: "Blind 75", modules: [psModule("blind-75", "Blind 75", 75)] },
    { id: "problem-solving.neetcode-patterns", track: "problem-solving", title: "NeetCode Patterns", modules: [psModule("neetcode-patterns", "NeetCode Patterns", 50)] },
    { id: "problem-solving.revision", track: "problem-solving", title: "Revision", modules: [psModule("revision", "Full Revision", 40)] },
    { id: "problem-solving.mock-interviews", track: "problem-solving", title: "Mock Interviews", modules: [psModule("mock-interviews", "Mock Interviews", 10)] },
];
// ─── Blueprint ────────────────────────────────────────────────────────────────
exports.curriculumBlueprint = {
    version: exports.CURRICULUM_VERSION,
    stages: [
        ...FRONTEND_STAGES,
        ...COMPUTER_SYSTEMS_STAGES,
        ...OPERATING_SYSTEMS_STAGES,
        ...NETWORKING_STAGES,
        ...DATABASES_STAGES,
        ...SOFTWARE_ENGINEERING_STAGES,
        ...ENGINEERING_PRACTICE_STAGES,
        ...AI_ENGINEERING_STAGES,
        ...CAREER_MILESTONE_STAGES,
        ...DESIGN_PATTERNS_STAGES,
        ...SECURITY_STAGES,
        ...SYSTEM_DESIGN_STAGES,
        ...DEVOPS_STAGES,
        ...DEBUGGING_STAGES,
        ...ENGINEERING_SKILLS_STAGES,
        ...CAREER_PREPARATION_STAGES,
        ...CS_STAGES,
        ...PS_STAGES,
    ],
};
