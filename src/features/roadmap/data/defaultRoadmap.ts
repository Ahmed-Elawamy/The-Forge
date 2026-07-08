import type { Stage, Module, Lesson, WorkflowStep } from "@/types/shared";

// Seed interface to easily define stages and modules
interface SeedStage {
  id: string;
  title: string;
  description: string;
  modules: {
    id: string;
    title: string;
    description: string;
    prerequisites?: string[]; // Module IDs
  }[];
}

const SEED_ROADMAP: SeedStage[] = [
  {
    id: "stage-1",
    title: "Stage 1 — JavaScript Foundations",
    description: "Core JavaScript execution model, objects, prototypes, memory management, and asynchronous patterns.",
    modules: [
      { id: "s1-m1", title: "Objects", description: "Learn creation, property access, and descriptors." },
      { id: "s1-m2", title: "Object Internals", description: "Deep dive into properties, attributes, and hidden classes." },
      { id: "s1-m3", title: "Reference vs Value", description: "Understand primitives vs objects in memory." },
      { id: "s1-m4", title: "Memory Model", description: "Introduction to browser memory allocation." },
      { id: "s1-m5", title: "Stack & Heap", description: "Execution memory stack vs dynamic heap allocation." },
      { id: "s1-m6", title: "Shallow Copy", description: "Object.assign, spread operators, and copy limits." },
      { id: "s1-m7", title: "Deep Copy", description: "Structured clone, serialization, and recursive copies." },
      { id: "s1-m8", title: "Prototype", description: "Understanding the prototype property on functions." },
      { id: "s1-m9", title: "Prototype Chain", description: "Inheritance lookup and links.", prerequisites: ["s1-m8"] },
      { id: "s1-m10", title: "Classes", description: "Syntactic sugar over prototype inheritance." },
      { id: "s1-m11", title: "Execution Context", description: "Creation and execution phases, call stack." },
      { id: "s1-m12", title: "Lexical Environment", description: "Scope chain, closures, and environment records." },
      { id: "s1-m13", title: "Function Internals", description: "this binding, arguments, arrow functions, bind/call/apply." },
      { id: "s1-m14", title: "Event Loop", description: "Microtasks, macrotasks, and the scheduling queue." },
      { id: "s1-m15", title: "Promise Internals", description: "State transitions, executor function, then/catch chain." },
      { id: "s1-m16", title: "Async/Await Internals", description: "Generators, yielding promises, and synchronous feel." },
      { id: "s1-m17", title: "Modules", description: "ES modules vs CommonJS, dynamic imports, loading." },
      { id: "s1-m18", title: "Error Handling", description: "Exceptions, custom errors, global catchers." },
      { id: "s1-m19", title: "Memory Management", description: "Garbage collection allocation lifecycle." },
      { id: "s1-m20", title: "Garbage Collection", description: "Mark-and-sweep algorithm, reference counting, memory leaks." },
      { id: "s1-m21", title: "Advanced Patterns", description: "Proxy, Reflect, Currying, and Composition." }
    ]
  },
  {
    id: "stage-2",
    title: "Stage 2 — Browser Internals",
    description: "Browser architecture, HTML/CSS parser, rendering pipeline, reflow, repaint, and storage mechanisms.",
    modules: [
      { id: "s2-m1", title: "Browser Architecture", description: "Multi-process model, GPU process, network, renderer." },
      { id: "s2-m2", title: "Rendering Pipeline", description: "From HTML bytes to pixels on screen." },
      { id: "s2-m3", title: "HTML Parser", description: "Tokenization, tree construction, blocking scripts." },
      { id: "s2-m4", title: "DOM", description: "Document Object Model creation and traversal." },
      { id: "s2-m5", title: "CSSOM", description: "CSS Object Model, specificity, and cascading." },
      { id: "s2-m6", title: "Render Tree", description: "Combining DOM and CSSOM, ignoring display:none." },
      { id: "s2-m7", title: "Layout", description: "Geometry calculations, box dimensions, position." },
      { id: "s2-m8", title: "Paint", description: "Creating paint records, layer building." },
      { id: "s2-m9", title: "Composite", description: "Combining layers on GPU, hardware acceleration." },
      { id: "s2-m10", title: "Reflow", description: "Triggers, layout thrashing, layout invalidation." },
      { id: "s2-m11", title: "Repaint", description: "Visual updates without structural changes." },
      { id: "s2-m12", title: "Event Propagation", description: "Capturing, targeting, bubbling phases." },
      { id: "s2-m13", title: "Event Delegation", description: "Single listener pattern, performance benefits." },
      { id: "s2-m14", title: "Web APIs", description: "How browser APIs run asynchronously." },
      { id: "s2-m15", title: "Fetch", description: "Modern network requests, request/response objects, headers." },
      { id: "s2-m16", title: "Network", description: "DNS, TCP handshake, HTTP/1.1 vs HTTP/2 vs HTTP/3." },
      { id: "s2-m17", title: "Caching", description: "Cache-Control, ETag, Service Worker caching." },
      { id: "s2-m18", title: "Storage", description: "Client-side options overview." },
      { id: "s2-m19", title: "Cookies", description: "Session state, security (HttpOnly, Secure, SameSite)." },
      { id: "s2-m20", title: "IndexedDB", description: "Structured client-side database, transaction model." }
    ]
  },
  {
    id: "stage-3",
    title: "Stage 3 — React Engineering",
    description: "React fiber architecture, reconciliation, schedulers, concurrent rendering, and hydration mechanics.",
    modules: [
      { id: "s3-m1", title: "React Fundamentals", description: "Components, props, state, unidirectional data flow." },
      { id: "s3-m2", title: "React Architecture", description: "Renderers vs Reconciler, element trees." },
      { id: "s3-m3", title: "Virtual DOM", description: "State sync, reconciliation overview." },
      { id: "s3-m4", title: "Fiber", description: "Fiber node schema, work tags, alternate trees.", prerequisites: ["s3-m3"] },
      { id: "s3-m5", title: "Scheduler", description: "Cooperative scheduling, message channel, priority levels." },
      { id: "s3-m6", title: "Reconciliation", description: "Begin work, complete work, sibling/child traversal." },
      { id: "s3-m7", title: "Diffing", description: "Single child diff, list diff with keys." },
      { id: "s3-m8", title: "Rendering", description: "Render phase, pure function requirement." },
      { id: "s3-m9", title: "Commit Phase", description: "Placement, Update, Deletion effects, DOM mutation." },
      { id: "s3-m10", title: "State Management", description: "useState, useReducer, state queues, batching updates." },
      { id: "s3-m11", title: "Context Internals", description: "Propagation, consumer tracking, memoization overrides." },
      { id: "s3-m12", title: "Memoization", description: "memo, useMemo, useCallback dependencies." },
      { id: "s3-m13", title: "Concurrent Rendering", description: "Time-slicing, transitions, useTransition." },
      { id: "s3-m14", title: "Suspense", description: "Thrown promises, fallback rendering, state boundaries." },
      { id: "s3-m15", title: "Hydration", description: "Server HTML matching client Virtual DOM, mismatches." },
      { id: "s3-m16", title: "Server Components", description: "RSC payload, zero-bundle size, server vs client.", prerequisites: ["s3-m1"] }
    ]
  },
  {
    id: "stage-4",
    title: "Stage 4 — Software Architecture",
    description: "Clean code principles, composition, feature design, dependency injection, and modular UI structure.",
    modules: [
      { id: "s4-m1", title: "SOLID", description: "Single Responsibility, Open/Closed, Liskov, Interface, Dependency." },
      { id: "s4-m2", title: "DRY", description: "Don't Repeat Yourself, abstraction limits." },
      { id: "s4-m3", title: "KISS", description: "Keep It Simple, Stupid, avoiding over-engineering." },
      { id: "s4-m4", title: "YAGNI", description: "You Aren't Gonna Need It, postponing decisions." },
      { id: "s4-m5", title: "Composition", description: "Composition over inheritance, HOCs, render props." },
      { id: "s4-m6", title: "Design Patterns", description: "Factory, Singleton, Observer, Strategy in Front-End." },
      { id: "s4-m7", title: "Layered Architecture", description: "Separation of Presentation, Domain, Data layers." },
      { id: "s4-m8", title: "Feature Architecture", description: "Feature folders, encapsulation, public APIs." },
      { id: "s4-m9", title: "Modular Architecture", description: "Building highly independent modules." },
      { id: "s4-m10", title: "Dependency Injection", description: "Decoupling dependencies, containers, context provider injection." },
      { id: "s4-m11", title: "State Architecture", description: "Normalized state, local vs global, state machines." },
      { id: "s4-m12", title: "Scalability", description: "Performance under load, build tooling scales." },
      { id: "s4-m13", title: "Maintainability", description: "Refactoring safety, documentation, readability metrics." }
    ]
  },
  {
    id: "stage-5",
    title: "Stage 5 — TypeScript (Professional Track)",
    description: "Static typing, generics, utility types, configuration, and deep type manipulation.",
    modules: [
      { id: "s5-m1", title: "TypeScript Basics", description: "Static types, type inference, interfaces, type aliases." },
      { id: "s5-m2", title: "Advanced Types", description: "Union, intersection, literal types, type guards, assertion." },
      { id: "s5-m3", title: "Generics", description: "Generic functions, classes, constraints, defaults." },
      { id: "s5-m4", title: "Utility Types", description: "Partial, Required, Readonly, Record, Pick, Omit." },
      { id: "s5-m5", title: "Type Manipulation", description: "Conditional types, mapped types, template literal types, keyof, infer." },
      { id: "s5-m6", title: "TS Config & Integration", description: "tsconfig, strict flags, declaration files, bundler integration." }
    ]
  },
  {
    id: "stage-6",
    title: "Stage 6 — Testing",
    description: "Unit testing, integration testing, end-to-end setups, mocking, and coverage strategy.",
    modules: [
      { id: "s6-m1", title: "Unit Testing", description: "Testing isolated functions, pure logic, Jest/Vitest." },
      { id: "s6-m2", title: "Integration Testing", description: "Testing component groups, React Testing Library, hooks." },
      { id: "s6-m3", title: "E2E", description: "End-to-end flows, Cypress/Playwright, real browser runs." },
      { id: "s6-m4", title: "Mocking", description: "Mocking modules, network (MSW), timer manipulation." },
      { id: "s6-m5", title: "Coverage", description: "Line, branch, function coverage, configuration limits." },
      { id: "s6-m6", title: "Testing Strategy", description: "Testing pyramid vs trophy, cost-benefit analysis." }
    ]
  },
  {
    id: "stage-7",
    title: "Stage 7 — Performance",
    description: "Bundle optimization, code splitting, lazy loading, profiling, and Core Web Vitals.",
    modules: [
      { id: "s7-m1", title: "Rendering Performance", description: "Avoiding unnecessary renders, profiling repaint, DevTools." },
      { id: "s7-m2", title: "Bundle Optimization", description: "Tree shaking, minification, dependency analysis." },
      { id: "s7-m3", title: "Code Splitting", description: "Dynamic import(), vendor splitting, chunk hashes." },
      { id: "s7-m4", title: "Lazy Loading", description: "Suspense, lazy components, image lazy loading." },
      { id: "s7-m5", title: "Profiling", description: "Chrome DevTools Performance tab, Flame graphs, CPU throttling." },
      { id: "s7-m6", title: "Lighthouse", description: "Performance auditing, accessibility, SEO, best practices." },
      { id: "s7-m7", title: "Core Web Vitals", description: "LCP, FID, CLS, INP, measurement and optimization." }
    ]
  },
  {
    id: "stage-8",
    title: "Stage 8 — Computer Science",
    description: "Big O analysis, core data structures, recursive patterns, and fundamental algorithms.",
    modules: [
      { id: "s8-m1", title: "Big O", description: "Time and space complexity, asymptotic notation." },
      { id: "s8-m2", title: "Arrays", description: "Memory allocation, resizing, two-pointer patterns." },
      { id: "s8-m3", title: "Hash Tables", description: "Collision resolution, hash functions, O(1) lookup." },
      { id: "s8-m4", title: "Stacks", description: "LIFO pattern, execution stack emulation." },
      { id: "s8-m5", title: "Queues", description: "FIFO pattern, queue lists, event loop queues." },
      { id: "s8-m6", title: "Linked Lists", description: "Singly, doubly, circularly linked lists, node pointers." },
      { id: "s8-m7", title: "Trees", description: "Binary trees, BST traversal (DFS, BFS), AVL trees." },
      { id: "s8-m8", title: "Graphs", description: "Adjacency matrix, list representation, BFS, DFS." },
      { id: "s8-m9", title: "Recursion", description: "Call stack, base case, divide and conquer." },
      { id: "s8-m10", title: "Algorithms", description: "Sorting (Quick, Merge), Searching (Binary search)." }
    ]
  },
  {
    id: "stage-9",
    title: "Stage 9 — Backend Fundamentals",
    description: "HTTP protocols, REST/GraphQL, authentication, cookies, sessions, CORS, and databases.",
    modules: [
      { id: "s9-m1", title: "HTTP", description: "HTTP request/response model, status codes, methods." },
      { id: "s9-m2", title: "REST", description: "RESTful principles, URI design, payload formats." },
      { id: "s9-m3", title: "GraphQL", description: "Schema, query, mutation, resolvers, overfetching." },
      { id: "s9-m4", title: "Authentication", description: "Identity verification, passwords, salting, hashing." },
      { id: "s9-m5", title: "Authorization", description: "RBAC, ABAC, scopes, permission checks." },
      { id: "s9-m6", title: "JWT", description: "JSON Web Tokens, signing, payload, verification, storage security." },
      { id: "s9-m7", title: "Cookies", description: "Backend-set cookies, session IDs, same-site policies." },
      { id: "s9-m8", title: "Sessions", description: "Server-side session stores, session life cycle." },
      { id: "s9-m9", title: "CORS", description: "Cross-Origin Resource Sharing, preflight requests, headers." },
      { id: "s9-m10", title: "WebSockets", description: "Full-duplex connection, handshakes, real-time channels." },
      { id: "s9-m11", title: "Caching", description: "Redis session stores, CDN distribution, query caching." },
      { id: "s9-m12", title: "Database Basics", description: "SQL vs NoSQL, schemas, indexes, ACID transactions." }
    ]
  }
];

function generateWorkflow(unlocked: boolean): WorkflowStep[] {
  return [
    { id: "study", label: "Study", status: unlocked ? "not-started" : "locked", completionPercentage: 0 },
    { id: "exercises", label: "Exercises", status: "locked", completionPercentage: 0 },
    { id: "problem-solving", label: "Problem Solving", status: "locked", completionPercentage: 0 },
    { id: "mini-project", label: "Mini Project", status: "locked", completionPercentage: 0 },
    { id: "review", label: "Review", status: "locked", completionPercentage: 0 },
    { id: "mock-interview", label: "Mock Interview", status: "locked", completionPercentage: 0 }
  ];
}

export function generateDefaultRoadmap(): Stage[] {
  return SEED_ROADMAP.map((seedStage, stageIdx) => {
    // Stage K requires Stage K-1
    const stagePrereq = stageIdx > 0 ? [SEED_ROADMAP[stageIdx - 1].id] : [];
    
    const modules: Module[] = seedStage.modules.map((seedModule, moduleIdx) => {
      const isFirstModuleInFirstStage = stageIdx === 0 && moduleIdx === 0;
      
      const modulePrereqs = seedModule.prerequisites || [];
      const lessonId = `${seedModule.id}-l1`;
      
      const lesson: Lesson = {
        id: lessonId,
        title: `Mastering ${seedModule.title}`,
        parentId: seedModule.id,
        order: 1,
        status: isFirstModuleInFirstStage ? "not-started" : "locked",
        estimatedHours: 6.0,
        actualHours: 0.0,
        completionPercentage: 0,
        prerequisites: modulePrereqs.map(pid => `${pid}-l1`),
        workflow: generateWorkflow(isFirstModuleInFirstStage),
        reviewIteration: 0
      };

      const mod: Module = {
        id: seedModule.id,
        title: seedModule.title,
        description: seedModule.description,
        parentId: seedStage.id,
        order: moduleIdx + 1,
        status: isFirstModuleInFirstStage ? "not-started" : "locked",
        estimatedHours: 6.0,
        actualHours: 0.0,
        completionPercentage: 0,
        prerequisites: modulePrereqs,
        lessons: [lesson]
      };

      return mod;
    });

    const isFirstStage = stageIdx === 0;

    const stage: Stage = {
      id: seedStage.id,
      title: seedStage.title,
      description: seedStage.description,
      parentId: null,
      order: stageIdx + 1,
      status: isFirstStage ? "not-started" : "locked",
      estimatedHours: modules.length * 6.0,
      actualHours: 0.0,
      completionPercentage: 0,
      prerequisites: stagePrereq,
      modules
    };

    return stage;
  });
}

export const defaultRoadmap: Stage[] = generateDefaultRoadmap();
