"use strict";
/**
 * LAYER 2: Metadata Generator
 *
 * Generates deterministic, domain-aware educational metadata for every lesson.
 * Given the same lessonId + lessonTitle, always produces the exact same output.
 *
 * Never uses Math.random(), Date.now(), or any non-deterministic call.
 * Routes to domain-specific generators based on track + stageId.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateLessonMetadata = generateLessonMetadata;
// ─── Domain Router ────────────────────────────────────────────────────────────
function generateLessonMetadata(lessonId, lessonTitle, track, stageId) {
    if (stageId.includes("javascript-core"))
        return generateJavaScriptMetadata(lessonId, lessonTitle);
    if (stageId.includes("browser-internals"))
        return generateBrowserMetadata(lessonId, lessonTitle);
    if (stageId.includes("react-internals"))
        return generateReactMetadata(lessonId, lessonTitle);
    if (stageId.includes("software-architecture"))
        return generateArchitectureMetadata(lessonId, lessonTitle);
    if (stageId.includes("typescript"))
        return generateTypeScriptMetadata(lessonId, lessonTitle);
    if (stageId.includes("testing"))
        return generateTestingMetadata(lessonId, lessonTitle);
    if (stageId.includes("performance"))
        return generatePerformanceMetadata(lessonId, lessonTitle);
    if (stageId.includes("backend"))
        return generateBackendMetadata(lessonId, lessonTitle);
    if (stageId.includes("advanced-projects"))
        return generateProjectsMetadata(lessonId, lessonTitle);
    if (stageId.includes("product-engineering"))
        return generateProductEngineeringMetadata(lessonId, lessonTitle);
    if (stageId.includes("computer-systems"))
        return generateComputerSystemsMetadata(lessonId, lessonTitle);
    if (stageId.includes("operating-systems"))
        return generateOperatingSystemsMetadata(lessonId, lessonTitle);
    if (stageId.includes("networking"))
        return generateNetworkingMetadata(lessonId, lessonTitle);
    if (stageId.includes("databases"))
        return generateDatabasesMetadata(lessonId, lessonTitle);
    if (stageId.includes("software-engineering"))
        return generateSoftwareEngineeringMetadata(lessonId, lessonTitle);
    if (stageId.includes("design-patterns"))
        return generateDesignPatternsMetadata(lessonId, lessonTitle);
    if (stageId.includes("security"))
        return generateSecurityMetadata(lessonId, lessonTitle);
    if (stageId.includes("system-design"))
        return generateSystemDesignMetadata(lessonId, lessonTitle);
    if (stageId.includes("devops-basics"))
        return generateDevOpsMetadata(lessonId, lessonTitle);
    if (stageId.includes("debugging"))
        return generateDebuggingMetadata(lessonId, lessonTitle);
    if (stageId.includes("engineering-skills"))
        return generateEngineeringSkillsMetadata(lessonId, lessonTitle);
    if (stageId.includes("career-preparation"))
        return generateCareerPreparationMetadata(lessonId, lessonTitle);
    if (track === "computer-science")
        return generateCSMetadata(lessonId, lessonTitle);
    if (track === "problem-solving")
        return generateProblemSolvingMetadata(lessonId, lessonTitle);
    if (track === "software-engineering")
        return generateSoftwareEngineeringMetadata(lessonId, lessonTitle);
    if (track === "computer-systems")
        return generateComputerSystemsMetadata(lessonId, lessonTitle);
    if (track === "databases")
        return generateDatabasesMetadata(lessonId, lessonTitle);
    return generateGenericMetadata(lessonId, lessonTitle);
}
// ─── Resource Helpers ─────────────────────────────────────────────────────────
function res(id, label, url, type) {
    return { id, label, url, type };
}
const MDN = (topic) => res(`mdn-${topic}`, `MDN: ${topic}`, `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(topic)}`, "docs");
const REACTDOCS = (page) => res(`react-${page}`, `React Docs: ${page}`, `https://react.dev/reference/react`, "docs");
const YOUTUBE = (id, label) => res(`yt-${id}`, label, `https://www.youtube.com/watch?v=${id}`, "video");
function normalizeTopic(lessonTitle) {
    return lessonTitle.replace(/^Mastering\s+/i, "").replace(/\s+—.*$/, "").trim();
}
function buildDomainMetadata(lessonTitle, profile) {
    const topic = normalizeTopic(lessonTitle);
    return {
        why: `${topic} is ${profile.whyLead}`,
        problemSolved: `${topic} helps engineers ${profile.problemLead}`,
        prerequisites: profile.prerequisites,
        learningObjectives: [
            `Understand ${topic} in the context of ${profile.domain}`,
            `Explain the moving parts behind ${topic}`,
            `Apply ${topic} to real engineering trade-offs`,
            `Recognize failure modes and implementation constraints`,
        ],
        expectedOutcomes: [
            `Can explain ${topic} clearly from memory`,
            `Can identify when ${topic} should be used`,
            `Can connect ${topic} to real systems and code`,
        ],
        commonMistakes: [
            `Treating ${topic} as a buzzword instead of a tool`,
            `Ignoring trade-offs, constraints, and failure modes`,
            `Skipping the docs and guessing how ${topic} works`,
            `Not validating understanding with an example or build`,
        ],
        interviewQuestions: [
            `How does ${topic} work under the hood?`,
            `What problem does ${topic} solve in ${profile.domain}?`,
            `What are the trade-offs or limitations of ${topic}?`,
            `How would you teach ${topic} to a teammate?`,
            `How does ${topic} show up in production systems?`,
        ],
        reviewQuestions: [
            `Summarize ${topic} in 60 seconds.`,
            `What surprised you about ${topic}?`,
            `Where have you seen ${topic} used in real code?`,
        ],
        exerciseChecklist: [
            `Read the primary documentation for ${topic}`,
            `Walk through a real-world example of ${topic}`,
            `Build a tiny demo or diagram`,
            `List 3 trade-offs or failure modes`,
            `Write a short note explaining what you learned`,
        ],
        miniProjectDescription: `${profile.miniProjectLead} that demonstrates ${topic} in a practical, production-style scenario. Include a README explaining the choices you made.`,
        resources: profile.resources,
        careerImpact: `${topic} strengthens your ability to ship reliable systems and is valuable in ${profile.domain.toLowerCase()} interviews and production work.`,
        realWorldUsage: profile.realWorldUsage,
        masteryChecklist: [
            `Can explain ${topic} without notes`,
            `Can apply ${topic} to a real task`,
            `Can compare ${topic} to alternatives`,
            `Can teach ${topic} to another engineer`,
        ],
    };
}
// ─── Domain: JavaScript Core ──────────────────────────────────────────────────
const JS_KNOWLEDGE = {
    "objects": {
        why: "JavaScript is prototype-based and nearly everything — arrays, functions, DOM nodes — is an object. Deep knowledge of objects is prerequisite to understanding prototypes, closures, and memory management.",
        problemSolved: "Without understanding objects, engineers write brittle code that mutates shared state unexpectedly, produces hard-to-trace bugs, and fails at scale.",
        interviewQuestions: [
            "What is the difference between Object.freeze() and Object.seal()?",
            "Explain property descriptors. How do you define a non-enumerable property?",
            "What does Object.create(null) produce and when would you use it?",
            "How does property lookup work on an object?",
            "What is the difference between in operator and hasOwnProperty?",
        ],
        miniProjectDescription: "Build a mini reactive store — a plain object with getters/setters that notifies subscribers when properties change using Object.defineProperty.",
        careerImpact: "Object mastery is tested in virtually every senior frontend interview. It underlies React state, Redux reducers, and every data model in production applications.",
        realWorldUsage: "Objects form the backbone of API response models, component state shapes, configuration trees, and virtually every data structure in a JavaScript application.",
    },
    "prototype": {
        why: "The prototype chain is JavaScript's inheritance mechanism. Every object, class, and built-in method exists through it. Understanding it eliminates entire categories of bugs.",
        problemSolved: "Confusion between prototype-based inheritance and class-based inheritance leads to incorrect use of 'this', broken method chaining, and subtle performance issues.",
        interviewQuestions: [
            "What is the difference between __proto__ and prototype?",
            "How does Object.getPrototypeOf() differ from the .prototype property?",
            "Explain how method resolution works through the prototype chain.",
            "What happens when you call new on a constructor function?",
            "Can you implement Object.create() from scratch?",
        ],
        miniProjectDescription: "Implement a class hierarchy (Animal → Dog → Labrador) using pure prototype chain manipulation (no class syntax) and verify instanceof behavior.",
        careerImpact: "Understanding prototype is essential for debugging React class components, extending native types safely, and understanding how libraries like Lodash operate.",
        realWorldUsage: "Frameworks use prototype internally to implement mixins, extend built-ins safely, and optimize hot code paths. Angular's DI system relies on prototype chains.",
    },
    "execution-context": {
        why: "Every piece of JavaScript runs inside an execution context. Without understanding this concept you cannot accurately predict 'this' binding, hoisting, or closure behavior.",
        problemSolved: "Incorrect mental models of execution context lead to 'this is undefined' bugs, unexpected variable shadowing, and broken async code.",
        interviewQuestions: [
            "What are the three types of execution context in JavaScript?",
            "What is the Global Execution Context and when is it created?",
            "Explain the execution context lifecycle: creation phase vs. execution phase.",
            "How does the call stack relate to execution contexts?",
            "What determines the value of 'this' inside an execution context?",
        ],
        miniProjectDescription: "Build a visual call stack debugger: a UI that steps through a series of nested function calls and shows the current execution context stack at each step.",
        careerImpact: "Deep knowledge of execution context is what separates a senior engineer from a mid-level one. It directly affects debugging speed, interview performance, and framework understanding.",
        realWorldUsage: "JavaScript engines (V8, SpiderMonkey) use execution contexts as the fundamental unit of code execution. Understanding it helps you predict behavior at the engine level.",
    },
    "event-loop": {
        why: "JavaScript is single-threaded but handles millions of concurrent operations through the event loop. Without mastering it, you cannot write correct asynchronous code.",
        problemSolved: "Misunderstanding the event loop leads to race conditions, UI freezes, incorrect timing in animations, and subtle bugs in Promise chains.",
        interviewQuestions: [
            "Explain the difference between the microtask queue and the macrotask queue.",
            "What is the order of execution: setTimeout, Promise.then, queueMicrotask?",
            "How does requestAnimationFrame fit into the event loop?",
            "Can you explain what 'starving the event loop' means?",
            "Why does a long-running synchronous task block UI rendering?",
        ],
        miniProjectDescription: "Build a task scheduler visualizer: show microtask queue, macrotask queue, and call stack updating in real-time as different async operations are queued.",
        careerImpact: "Mastery of the event loop is required for senior frontend roles. It is directly tested at Google, Meta, and Stripe interviews.",
        realWorldUsage: "React's concurrent features, Node.js's I/O model, and all animation frameworks depend on the event loop. Real-time applications cannot be built without this knowledge.",
    },
    "promise-internals": {
        why: "Promises are the foundation of all modern async JavaScript. Understanding their state machine and microtask scheduling prevents entire categories of async bugs.",
        problemSolved: "Without understanding Promise internals, engineers mishandle error propagation, create unhandled rejection warnings, and misuse Promise.all vs Promise.allSettled.",
        interviewQuestions: [
            "What are the three states of a Promise?",
            "Implement Promise.all from scratch.",
            "What is the difference between Promise.race and Promise.any?",
            "Why does Promise.then always execute asynchronously even if the value is available?",
            "How do you handle errors in a Promise chain vs try/catch with await?",
        ],
        miniProjectDescription: "Implement a mini Promise library from scratch (MyPromise) that supports then, catch, finally, and Promise.all, passing a custom test suite.",
        careerImpact: "Promise expertise is tested in virtually every senior JavaScript interview. It is critical for backend Node.js work and complex async UI interactions.",
        realWorldUsage: "Every fetch request, database query, file read, and third-party API call uses Promises. React's Suspense data fetching model is built on Promises.",
    },
};
function generateJavaScriptMetadata(lessonId, lessonTitle) {
    const key = lessonId.split(".").slice(-2, -1)[0] ?? lessonId.split(".").pop() ?? "";
    const specific = JS_KNOWLEDGE[key] ?? {};
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: specific.why ?? `${topic} is a fundamental JavaScript concept that every engineer must deeply understand. Shallow knowledge leads to bugs that are hard to diagnose and fix.`,
        problemSolved: specific.problemSolved ?? `Without understanding ${topic}, engineers make subtle mistakes that cause runtime errors, performance problems, and unmaintainable code.`,
        prerequisites: ["JavaScript syntax basics", "Variables and scope", "Functions and closures"],
        learningObjectives: [
            `Understand the internal mechanics of ${topic}`,
            `Explain ${topic} accurately in your own words`,
            `Identify and fix common ${topic}-related bugs`,
            `Apply ${topic} patterns in production code`,
        ],
        expectedOutcomes: [
            `Can explain ${topic} end-to-end without looking it up`,
            `Can debug issues related to ${topic} in unfamiliar codebases`,
            `Can implement ${topic}-based patterns from scratch`,
        ],
        commonMistakes: [
            `Confusing ${topic} with a superficially similar concept`,
            "Copying code without understanding the underlying mechanism",
            "Not testing edge cases around the concept",
            "Assuming behavior without consulting the spec or MDN",
        ],
        interviewQuestions: specific.interviewQuestions ?? [
            `How does ${topic} work internally?`,
            `What are the most common pitfalls with ${topic}?`,
            `Can you implement a simplified version of ${topic} from scratch?`,
            `How does ${topic} interact with the JavaScript engine?`,
        ],
        reviewQuestions: [
            `Explain ${topic} as if teaching a junior engineer.`,
            `What was the most surprising thing you learned about ${topic}?`,
            `Write a code snippet that demonstrates a non-obvious behavior of ${topic}.`,
        ],
        exerciseChecklist: [
            `Read MDN documentation on ${topic} completely`,
            `Implement a toy example from scratch without references`,
            `Find a real bug in a GitHub repo related to ${topic}`,
            `Write 3 test cases that cover edge cases`,
            `Explain it in a short written summary`,
        ],
        miniProjectDescription: specific.miniProjectDescription ?? `Build a small utility library that demonstrates ${topic} in a practical, real-world context. Include tests and JSDoc documentation.`,
        resources: [
            MDN(topic),
            res(`js-info-${key}`, `javascript.info: ${topic}`, `https://javascript.info`, "article"),
            res(`you-dont-know-js`, "You Don't Know JS (book series)", "https://github.com/getify/You-Dont-Know-JS", "repo"),
        ],
        careerImpact: specific.careerImpact ?? `Deep knowledge of ${topic} is tested at senior-level JavaScript interviews and is required to understand how modern frameworks operate internally.`,
        realWorldUsage: specific.realWorldUsage ?? `${topic} patterns appear in production React apps, Node.js servers, build tools, and framework internals such as Vue and Svelte.`,
        masteryChecklist: [
            `Can explain ${topic} without notes`,
            "Can implement it from scratch",
            "Can debug related issues in unfamiliar codebases",
            "Can teach it to a junior engineer",
        ],
    };
}
// ─── Domain: Browser Internals ────────────────────────────────────────────────
const BROWSER_KNOWLEDGE = {
    "dom": {
        why: "The DOM is the programmatic interface between JavaScript and the rendered HTML page. All interactive web UIs are built by reading and mutating the DOM.",
        problemSolved: "Poorly written DOM code causes layout thrashing, memory leaks from detached nodes, and poor performance due to forced synchronous layouts.",
        interviewQuestions: [
            "What is the difference between innerHTML and textContent?",
            "How do you efficiently add 1000 DOM nodes without causing layout thrashing?",
            "What is a DocumentFragment and when should you use it?",
            "Explain the difference between live and static NodeLists.",
            "How does the Virtual DOM improve over direct DOM manipulation?",
        ],
        miniProjectDescription: "Build a virtual DOM diffing algorithm from scratch: represent the DOM as a plain JS object tree, implement a diff() function, and apply patches to the real DOM.",
        careerImpact: "DOM expertise is fundamental for any web role. React, Angular, and Vue all abstract the DOM — but senior engineers must understand what happens underneath.",
        realWorldUsage: "All browser-based interactivity — from Google Docs real-time editing to maps rendering — uses the DOM API. Performance-critical apps manipulate it carefully.",
    },
    "event-propagation": {
        why: "Events are how users interact with web pages. Understanding the propagation model (capture → target → bubble) is essential for building correct interactive UIs.",
        problemSolved: "Without understanding event propagation, developers accidentally handle events in the wrong phase, double-fire handlers, or fail to prevent default browser behavior.",
        interviewQuestions: [
            "What are the three phases of DOM event propagation?",
            "How does event.stopPropagation() differ from event.stopImmediatePropagation()?",
            "When would you use capture phase event listeners?",
            "What is the difference between event.target and event.currentTarget?",
            "Implement event delegation for a dynamic list of items.",
        ],
        miniProjectDescription: "Build a drag-and-drop system using only native browser events (no libraries), demonstrating mastery of event propagation and delegation.",
        careerImpact: "Event handling expertise is tested in performance-focused interviews and is critical for building accessible, performant interactive UIs.",
        realWorldUsage: "Every button click, form submission, keyboard shortcut, and drag interaction in a web application goes through the event propagation system.",
    },
};
function generateBrowserMetadata(lessonId, lessonTitle) {
    const key = lessonId.split(".").slice(-2, -1)[0] ?? "";
    const specific = BROWSER_KNOWLEDGE[key] ?? {};
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: specific.why ?? `${topic} is a core browser mechanism. Understanding it allows you to write applications that are performant, predictable, and debuggable.`,
        problemSolved: specific.problemSolved ?? `Ignoring ${topic} leads to performance regressions, layout bugs, and rendering issues that are difficult to diagnose without a mental model of the browser engine.`,
        prerequisites: ["HTML & CSS basics", "JavaScript fundamentals", "DOM API basics"],
        learningObjectives: [
            `Understand how the browser implements ${topic}`,
            `Trace the ${topic} lifecycle from start to finish`,
            `Identify performance implications of ${topic}`,
            `Write code that works with the browser rather than against it`,
        ],
        expectedOutcomes: [
            `Can describe ${topic} using a browser rendering pipeline diagram`,
            `Can identify ${topic}-related performance bottlenecks using DevTools`,
            `Can write optimized code that minimizes negative ${topic} effects`,
        ],
        commonMistakes: [
            "Reading layout properties inside animation loops, forcing synchronous layout",
            "Ignoring how the browser batches DOM updates",
            "Treating all browser storage mechanisms as equivalent",
            "Not accounting for browser differences in rendering behavior",
        ],
        interviewQuestions: specific.interviewQuestions ?? [
            `Explain the ${topic} lifecycle step by step.`,
            `How does ${topic} affect page performance?`,
            `What tools would you use to debug ${topic} issues?`,
            `What is the relationship between ${topic} and the critical rendering path?`,
        ],
        reviewQuestions: [
            `Draw the browser rendering pipeline and mark where ${topic} fits.`,
            `What operations trigger ${topic} and how can you minimize them?`,
        ],
        exerciseChecklist: [
            "Read the HTML Living Standard section on this topic",
            "Open DevTools Performance tab and trace the topic during page load",
            "Implement an example that causes the problem, then fix it",
            "Measure performance before and after the fix",
        ],
        miniProjectDescription: specific.miniProjectDescription ?? `Build a demo page that deliberately triggers a ${topic}-related performance problem, then profile and fix it using Chrome DevTools. Document your findings.`,
        resources: [
            MDN(topic),
            res("web-dev-rendering", "web.dev: Rendering Performance", "https://web.dev/rendering", "article"),
            res("jake-archibald-rendering", "Jake Archibald: In The Loop", "https://www.youtube.com/watch?v=cCOL7MC4Pl0", "video"),
        ],
        careerImpact: specific.careerImpact ?? `Understanding ${topic} is required for senior frontend roles, especially those involving performance optimization, accessibility, or building browser-based tools.`,
        realWorldUsage: specific.realWorldUsage ?? `${topic} is a foundational concern for every web application. Teams at Netflix, Google, and Airbnb invest heavily in understanding and optimizing browser internals.`,
        masteryChecklist: [
            `Can explain ${topic} without notes`,
            "Can identify it in DevTools traces",
            "Can write code that intentionally avoids negative effects",
            "Can teach it to a colleague",
        ],
    };
}
// ─── Domain: React Internals ──────────────────────────────────────────────────
const REACT_KNOWLEDGE = {
    "virtual-dom": {
        why: "The Virtual DOM is React's core innovation that enables declarative UI programming. Without it, developers would manually manage DOM updates — a source of endless bugs.",
        problemSolved: "Direct DOM manipulation is slow, error-prone, and tightly couples your logic to the DOM structure. The Virtual DOM provides a stable, fast abstraction layer.",
        interviewQuestions: [
            "What problem does the Virtual DOM solve and what are its tradeoffs?",
            "Is the Virtual DOM always faster than direct DOM manipulation? Explain.",
            "How does React's diffing algorithm (reconciliation) work?",
            "What is the difference between React's Virtual DOM and Svelte's compiled approach?",
            "When does React skip re-rendering a component?",
        ],
        miniProjectDescription: "Build a minimal Virtual DOM implementation from scratch: createElement, render, and diff functions that patch the real DOM with minimal changes.",
        careerImpact: "Virtual DOM understanding is tested at senior React interviews and is essential for debugging performance issues in complex React apps.",
        realWorldUsage: "Every React application in production — from Facebook to thousands of SaaS products — runs on this abstraction. Understanding it helps you write faster, more predictable components.",
    },
    "fiber": {
        why: "React Fiber is the internal reconciliation algorithm since React 16. It enables concurrent rendering, Suspense, and time-slicing — features impossible with the old stack-based renderer.",
        problemSolved: "The old synchronous renderer blocked the main thread during large renders, causing UI jank. Fiber enables interruptible rendering, fixing this fundamental problem.",
        interviewQuestions: [
            "What problem does React Fiber solve that the old reconciler couldn't?",
            "What is a fiber node and what information does it store?",
            "Explain the difference between the render phase and the commit phase in Fiber.",
            "How does Fiber enable time-slicing and priority scheduling?",
            "What is the work loop in React Fiber?",
        ],
        miniProjectDescription: "Build a simplified cooperative scheduler: implement a workLoop that processes a queue of tasks while yielding to the browser between frames using requestIdleCallback.",
        careerImpact: "Fiber knowledge sets senior React engineers apart. It is required for understanding React 18's concurrent features and for building high-performance React apps.",
        realWorldUsage: "Facebook's feed, Instagram's stories, and thousands of enterprise React apps run on Fiber. It enables the smooth animations and responsiveness users expect.",
    },
    "reconciliation": {
        why: "Reconciliation is React's algorithm for computing the minimal DOM changes needed after a state update. Without understanding it, you cannot write performant React code.",
        problemSolved: "Naive re-rendering would destroy and recreate the entire DOM on every state change, causing massive performance problems. Reconciliation makes React efficient.",
        interviewQuestions: [
            "What are the two heuristics React uses to make reconciliation O(n)?",
            "Why are keys important in list rendering?",
            "When does React decide to unmount and remount vs. update a component?",
            "What happens to component state when its type changes during reconciliation?",
            "How does React.memo affect the reconciliation process?",
        ],
        miniProjectDescription: "Build a benchmark: render a list of 10,000 items. Compare full re-renders, keyed reconciliation, and React.memo. Measure with React DevTools Profiler.",
        careerImpact: "Reconciliation mastery directly translates to measurable performance improvements in production. It is a required topic for senior React interviews.",
        realWorldUsage: "Complex UIs — dashboards, data tables, real-time feeds — rely on correct reconciliation to remain performant as state changes rapidly.",
    },
};
function generateReactMetadata(lessonId, lessonTitle) {
    const key = lessonId.split(".").slice(-2, -1)[0] ?? "";
    const specific = REACT_KNOWLEDGE[key] ?? {};
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: specific.why ?? `${topic} is a critical React internal. Without understanding it, you're treating React as a black box — which leads to unexpected re-renders, performance issues, and hard-to-fix bugs.`,
        problemSolved: specific.problemSolved ?? `Without understanding ${topic}, engineers cannot diagnose performance issues, cannot build custom hooks correctly, and struggle in senior React interviews.`,
        prerequisites: ["React fundamentals (JSX, props, state)", "JavaScript Promises", "Event Loop basics"],
        learningObjectives: [
            `Trace the ${topic} lifecycle step-by-step`,
            `Understand the React source code structure related to ${topic}`,
            `Apply ${topic} knowledge to optimize real React applications`,
            `Diagnose issues caused by incorrect use of ${topic}`,
        ],
        expectedOutcomes: [
            `Can explain ${topic} without looking at documentation`,
            `Can identify ${topic} issues using React DevTools`,
            `Can apply optimization techniques that leverage ${topic}`,
        ],
        commonMistakes: [
            "Ignoring the difference between the render phase and commit phase",
            "Assuming all state updates trigger synchronous re-renders",
            "Using array indices as keys in dynamic lists",
            "Not understanding when React batches state updates",
        ],
        interviewQuestions: specific.interviewQuestions ?? [
            `How does ${topic} work in React?`,
            `What are common performance pitfalls related to ${topic}?`,
            `How would you debug a ${topic} issue in production?`,
            `How has ${topic} changed from React 16 to React 18?`,
        ],
        reviewQuestions: [
            `Explain ${topic} using a diagram.`,
            `What React APIs directly relate to ${topic}?`,
            `How does Concurrent React change the behavior of ${topic}?`,
        ],
        exerciseChecklist: [
            "Read the React source code for the relevant module",
            "Use React DevTools Profiler to trace the behavior",
            "Build a demo that makes the concept visible",
            "Write a blog post-style explanation",
        ],
        miniProjectDescription: specific.miniProjectDescription ?? `Build a React application that deliberately exercises ${topic} in a way that makes its behavior visible and measurable. Include before/after performance comparisons.`,
        resources: [
            REACTDOCS(topic),
            res("react-source", "React Source Code on GitHub", "https://github.com/facebook/react", "repo"),
            res("overreacted", "Overreacted (Dan Abramov's Blog)", "https://overreacted.io", "article"),
        ],
        careerImpact: specific.careerImpact ?? `${topic} knowledge is tested at senior React engineer interviews at companies like Meta, Vercel, and Shopify. It directly impacts your ability to build high-performance React apps.`,
        realWorldUsage: specific.realWorldUsage ?? `${topic} is at the heart of every production React application. Understanding it enables you to make informed architectural decisions and debug performance regressions.`,
        masteryChecklist: [
            `Can explain ${topic} accurately without notes`,
            "Can trace it in React DevTools",
            "Can find related patterns in the React source code",
            "Can write a performant component that demonstrates correct use",
        ],
    };
}
// ─── Domain: Software Architecture ───────────────────────────────────────────
function generateArchitectureMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    const isSolid = topic === "SOLID";
    const isPatterns = topic === "Design Patterns";
    return {
        why: `${topic} is a software engineering principle that helps teams build codebases that survive the test of time. Without it, code becomes rigid, fragile, and increasingly expensive to change.`,
        problemSolved: `Projects that ignore ${topic} accumulate technical debt rapidly, making new features risky and bug fixes dangerous. ${topic} provides a shared vocabulary and discipline.`,
        prerequisites: ["Object-Oriented Programming basics", "Functions and modules", "Basic refactoring skills"],
        learningObjectives: [
            `Understand the motivation behind ${topic}`,
            `Identify violations of ${topic} in existing code`,
            `Refactor code to apply ${topic} correctly`,
            `Communicate ${topic} trade-offs clearly to a team`,
        ],
        expectedOutcomes: [
            `Can identify ${topic} violations in a code review`,
            `Can refactor a real codebase section to apply ${topic}`,
            `Can explain the business value of ${topic} to non-technical stakeholders`,
        ],
        commonMistakes: [
            `Over-engineering by applying ${topic} prematurely`,
            "Applying principles rigidly without considering context",
            "Confusing the principle with a specific implementation pattern",
            "Not understanding when to break the rule pragmatically",
        ],
        interviewQuestions: isSolid
            ? [
                "Explain each SOLID principle with a concrete JavaScript/TypeScript example.",
                "Which SOLID principle is most commonly violated? Why?",
                "How does the Dependency Inversion Principle apply to React?",
                "Can you over-apply SOLID? Give an example.",
                "How does React's component model naturally enforce the Single Responsibility Principle?",
            ]
            : isPatterns
                ? [
                    "What is the difference between structural, behavioral, and creational patterns?",
                    "Implement the Observer pattern in TypeScript.",
                    "When would you use a Factory vs. a Builder?",
                    "How does React's Context API implement a variant of the Provider pattern?",
                    "What pattern does Redux implement?",
                ]
                : [
                    `What is ${topic} and why does it matter?`,
                    `Give a real-world example of ${topic} applied in a frontend codebase.`,
                    `How does ${topic} help teams scale?`,
                    `What is the most common misapplication of ${topic}?`,
                ],
        reviewQuestions: [
            `Describe a time when you violated ${topic} and what the consequence was.`,
            `How do you explain ${topic} to a junior engineer?`,
        ],
        exerciseChecklist: [
            `Find a violation of ${topic} in an open-source codebase`,
            "Refactor a personal project section to apply the principle",
            "Write a code review comment citing this principle",
            "Implement a small system that demonstrates the principle",
        ],
        miniProjectDescription: `Refactor a deliberately poorly-architected mini app (provided) to correctly apply ${topic}. The project will have intentional violations. Document each change and explain the before/after trade-off.`,
        resources: [
            res("clean-code", "Clean Code — Robert C. Martin", "https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882", "article"),
            res("refactoring-guru", `Refactoring.Guru: ${topic}`, "https://refactoring.guru", "article"),
            res("pragmatic", "The Pragmatic Programmer", "https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/", "article"),
        ],
        careerImpact: `${topic} mastery is what separates mid-level from senior engineers. It's evaluated in every system design and code review interview at top-tier companies.`,
        realWorldUsage: `${topic} principles are referenced daily in code reviews, architecture discussions, and tech design documents at companies like Google, Microsoft, and Airbnb.`,
        masteryChecklist: [
            `Can identify violations in unfamiliar code instantly`,
            "Can articulate the principle without using its name",
            "Can implement a correct example from scratch",
            "Can lead a refactoring session applying the principle",
        ],
    };
}
// ─── Domain: TypeScript ───────────────────────────────────────────────────────
function generateTypeScriptMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    const isGenerics = topic === "Generics";
    const isConditional = topic.includes("Conditional");
    return {
        why: `TypeScript's ${topic} system provides compile-time safety that prevents runtime errors. Mastering ${topic} enables you to build APIs that are both flexible and type-safe.`,
        problemSolved: `Without ${topic}, TypeScript users fall back to 'any', losing all type safety benefits. Correct use of ${topic} eliminates entire classes of runtime bugs before they reach production.`,
        prerequisites: ["TypeScript basics", "JavaScript ES6+", "OOP fundamentals"],
        learningObjectives: [
            `Write type-safe code using ${topic}`,
            `Understand ${topic}'s effect on compilation and inference`,
            `Apply ${topic} to existing JavaScript code during migration`,
            `Design reusable, type-safe APIs using ${topic}`,
        ],
        expectedOutcomes: [
            `Can use ${topic} without TypeScript errors`,
            `Can read and understand TypeScript library typings that use ${topic}`,
            `Can design a type-safe API using ${topic}`,
        ],
        commonMistakes: [
            "Using 'any' to escape type errors instead of using proper types",
            "Confusing interfaces and type aliases in the wrong contexts",
            "Not understanding how TypeScript's structural typing works",
            "Over-using generics where simpler types suffice",
        ],
        interviewQuestions: isGenerics
            ? [
                "Implement a generic Stack<T> class in TypeScript.",
                "What is the difference between generic constraints and conditional types?",
                "How would you type a function that returns the same type as its argument?",
                "What is the keyof operator and how does it relate to generics?",
                "Implement a Partial<T> and Required<T> utility type from scratch.",
            ]
            : isConditional
                ? [
                    "What is a conditional type in TypeScript?",
                    "Explain the 'infer' keyword with a real example.",
                    "How do conditional types distribute over union types?",
                    "Implement Exclude<T, U> using conditional types.",
                    "When would you use conditional types over overloads?",
                ]
                : [
                    `Explain ${topic} in TypeScript.`,
                    `How does ${topic} improve code quality?`,
                    `What are common mistakes when using ${topic}?`,
                    `How does ${topic} interact with TypeScript's structural type system?`,
                ],
        reviewQuestions: [
            `Explain ${topic} to a JavaScript developer who is new to TypeScript.`,
            `What TypeScript error messages indicate a ${topic} issue?`,
        ],
        exerciseChecklist: [
            "Read the TypeScript Handbook section on this topic",
            "Type a real JavaScript library using this technique",
            "Fix 5 TypeScript errors in an existing project using this concept",
            "Write a utility type that demonstrates this concept",
        ],
        miniProjectDescription: `Build a fully type-safe mini library (e.g., a type-safe event emitter or type-safe fetch wrapper) that showcases ${topic}. Zero 'any' usage allowed.`,
        resources: [
            res("ts-handbook", `TypeScript Handbook: ${topic}`, "https://www.typescriptlang.org/docs/handbook/", "docs"),
            res("ts-playground", "TypeScript Playground", "https://www.typescriptlang.org/play", "article"),
            res("type-challenges", "Type Challenges (GitHub)", "https://github.com/type-challenges/type-challenges", "repo"),
        ],
        careerImpact: `TypeScript expertise is now required for most senior frontend roles. ${topic} specifically appears in library typings, API client design, and framework internals.`,
        realWorldUsage: `${topic} is used throughout large codebases at Microsoft, Vercel, and Stripe to provide type safety across millions of lines of code.`,
        masteryChecklist: [
            `Can use ${topic} without TypeScript errors`,
            "Can explain the compiled output",
            "Can read complex TypeScript library type definitions",
            "Can design type-safe APIs using this concept",
        ],
    };
}
// ─── Domain: Testing ──────────────────────────────────────────────────────────
function generateTestingMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    const isUnit = topic.includes("Unit");
    const isE2E = topic.includes("E2E");
    return {
        why: `${topic} is essential for building software that can evolve confidently. Without tests, every change is a gamble. With ${topic}, teams ship faster with fewer regressions.`,
        problemSolved: `Codebases without ${topic} become brittle over time. Refactoring becomes risky, bugs recur, and onboarding new engineers is slow and dangerous.`,
        prerequisites: ["JavaScript/TypeScript fundamentals", "Node.js basics", "Familiarity with the code being tested"],
        learningObjectives: [
            `Write effective ${topic} that prevents real bugs`,
            `Understand what to test and what not to test`,
            `Set up a ${topic} environment in a real project`,
            `Measure and improve test coverage meaningfully`,
        ],
        expectedOutcomes: [
            `Can write ${topic} for a real feature`,
            `Can debug failing tests and identify the root cause`,
            `Can review a test suite and identify gaps`,
        ],
        commonMistakes: [
            "Testing implementation details instead of behavior",
            "Achieving high coverage without testing real user paths",
            "Writing tests that are too coupled to internal implementation",
            isUnit ? "Using real dependencies (network, DB) in unit tests" : "Not waiting for async operations correctly in tests",
        ],
        interviewQuestions: isUnit
            ? [
                "What is the difference between a unit test and an integration test?",
                "When should you mock a dependency vs. use a real one?",
                "How do you test a React hook?",
                "What is the testing pyramid and do you agree with it?",
                "How do you test async code in Jest?",
            ]
            : isE2E
                ? [
                    "What is the difference between Cypress and Playwright?",
                    "How do you make E2E tests reliable and not flaky?",
                    "When is E2E testing inappropriate?",
                    "How do you handle authentication in E2E tests?",
                    "What is the Page Object Model pattern?",
                ]
                : [
                    `When should you use ${topic}?`,
                    `What tools are available for ${topic} in JavaScript?`,
                    `How do you organize a ${topic} suite?`,
                    `What metrics indicate a healthy ${topic} suite?`,
                ],
        reviewQuestions: [
            `What is the most valuable type of test in your experience?`,
            `How do you decide which tests to write first in a new feature?`,
        ],
        exerciseChecklist: [
            "Set up a testing environment in an existing project",
            `Write 10 ${topic} for a real module`,
            "Introduce a bug and verify the test catches it",
            "Refactor the code and verify tests still pass",
            "Review coverage report and add tests for uncovered paths",
        ],
        miniProjectDescription: `Add a complete ${topic} suite to a small existing project (a mini todo app or API client). Aim for >90% meaningful coverage. Document your testing strategy.`,
        resources: [
            res("jest-docs", "Jest Documentation", "https://jestjs.io/docs/getting-started", "docs"),
            res("testing-library", "Testing Library", "https://testing-library.com", "docs"),
            res("kent-testing", "Kent C. Dodds: Testing JavaScript", "https://testingjavascript.com", "article"),
        ],
        careerImpact: `Testing skills are consistently listed as requirements for senior engineering roles. Companies like Google expect engineers to write tests as a standard practice.`,
        realWorldUsage: `${topic} is practiced daily at every serious software company. Facebook's JavaScript test suite has millions of tests. Testing prevents costly production outages.`,
        masteryChecklist: [
            "Can write meaningful tests for any JavaScript code",
            "Can identify gaps in an existing test suite",
            "Can set up a testing environment from scratch",
            "Can debug flaky tests",
        ],
    };
}
// ─── Domain: Performance ──────────────────────────────────────────────────────
function generatePerformanceMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: `${topic} directly affects user experience. Studies show that every 100ms delay in response reduces conversion rates by 1%. ${topic} is a business-critical skill.`,
        problemSolved: `Slow web applications lose users. ${topic} skills allow engineers to diagnose, measure, and fix performance bottlenecks in production applications.`,
        prerequisites: ["JavaScript fundamentals", "Browser rendering pipeline", "Chrome DevTools basics"],
        learningObjectives: [
            `Measure ${topic} using browser DevTools`,
            `Identify the root causes of ${topic} issues`,
            `Apply proven techniques to improve ${topic}`,
            `Set up monitoring for ${topic} in production`,
        ],
        expectedOutcomes: [
            `Can profile a web application and identify ${topic} bottlenecks`,
            `Can implement ${topic} improvements with measurable results`,
            `Can set up performance budgets and CI checks`,
        ],
        commonMistakes: [
            "Optimizing without measuring first",
            "Focusing on micro-optimizations instead of critical rendering path",
            "Not considering mobile devices and slow networks",
            "Optimizing features users rarely use",
        ],
        interviewQuestions: [
            `How do you measure ${topic} in production?`,
            `What is the difference between Time to First Byte, FCP, LCP, and CLS?`,
            `How does ${topic} affect Core Web Vitals scores?`,
            `Walk me through how you would investigate a ${topic} issue.`,
            `What is a performance budget?`,
        ],
        reviewQuestions: [
            `What ${topic} improvements have you made in production?`,
            `How do you communicate ${topic} trade-offs to a product team?`,
        ],
        exerciseChecklist: [
            "Run a Lighthouse audit on a real website",
            `Identify and fix a ${topic} issue in a personal project`,
            "Measure the impact of your fix with before/after screenshots",
            "Set up a Performance Observer in a demo app",
        ],
        miniProjectDescription: `Audit an existing web app or public website for ${topic} issues. Create a detailed report, implement at least 3 improvements, and measure the before/after metrics.`,
        resources: [
            res("web-dev-perf", "web.dev Performance", "https://web.dev/performance", "article"),
            res("lighthouse", "Google Lighthouse", "https://developer.chrome.com/docs/lighthouse/overview/", "docs"),
            res("cwv", "Core Web Vitals", "https://web.dev/vitals/", "article"),
        ],
        careerImpact: `${topic} engineering is a specialized skill that commands premium salaries. Companies like Google, Netflix, and Pinterest have dedicated performance engineering teams.`,
        realWorldUsage: `${topic} work is continuous at scale. Netflix saves millions by reducing load times. Amazon found every 100ms improvement increased revenue by 1%.`,
        masteryChecklist: [
            "Can run and interpret a Lighthouse audit",
            "Can identify critical rendering path bottlenecks",
            "Can implement code splitting and lazy loading",
            "Can set up real-user monitoring",
        ],
    };
}
// ─── Domain: Backend Fundamentals ─────────────────────────────────────────────
function generateBackendMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    const isHTTP = topic === "HTTP";
    const isAuth = topic === "Authentication" || topic === "Authorization";
    const isJWT = topic === "JWT";
    return {
        why: `${topic} is a foundational backend concept that every fullstack engineer must understand. Frontend engineers who understand ${topic} write better APIs, debug faster, and communicate more effectively with backend teams.`,
        problemSolved: `Without understanding ${topic}, frontend engineers are blocked by backend issues they cannot diagnose. They also design poor API contracts and mishandle security concerns.`,
        prerequisites: ["JavaScript basics", "HTTP request/response cycle", "REST API consumption"],
        learningObjectives: [
            `Understand how ${topic} works end-to-end`,
            `Implement basic ${topic} in a Node.js/Express environment`,
            `Diagnose ${topic}-related issues in production`,
            `Design ${topic} correctly in API contracts`,
        ],
        expectedOutcomes: [
            `Can explain ${topic} accurately without looking it up`,
            `Can implement a working ${topic} example`,
            `Can debug ${topic} issues using browser DevTools and server logs`,
        ],
        commonMistakes: isAuth
            ? [
                "Confusing authentication (who are you?) with authorization (what can you do?)",
                "Storing passwords in plain text",
                "Using weak JWT secrets",
                "Not invalidating tokens on logout",
            ]
            : isJWT
                ? [
                    "Storing JWTs in localStorage (XSS vulnerable)",
                    "Not verifying the JWT signature on the server",
                    "Using short-lived JWTs without refresh token strategy",
                    "Putting sensitive data in JWT payload (it's base64, not encrypted)",
                ]
                : [
                    `Misunderstanding ${topic} status codes or headers`,
                    "Not handling errors from ${topic} calls",
                    "Ignoring security implications",
                    "Over-engineering simple ${topic} solutions",
                ],
        interviewQuestions: isHTTP
            ? [
                "What happens between typing a URL and seeing the page?",
                "Explain HTTP/1.1 vs HTTP/2 vs HTTP/3.",
                "What is the difference between GET and POST?",
                "What is idempotency and which HTTP methods are idempotent?",
                "What are HTTP headers and how are they used for caching?",
            ]
            : [
                `Explain ${topic} and how it works.`,
                `What are the most common security vulnerabilities related to ${topic}?`,
                `How do you implement ${topic} in a production application?`,
                `How does ${topic} interact with browser security models (CORS, SameSite)?`,
            ],
        reviewQuestions: [
            `Draw a sequence diagram of how ${topic} works.`,
            `What would you change about the way ${topic} works if you could redesign it?`,
        ],
        exerciseChecklist: [
            `Read the RFC or official specification for ${topic}`,
            "Implement a working example in Node.js",
            "Debug a failing ${topic} scenario using network tab",
            "Write a short summary of the key concepts",
        ],
        miniProjectDescription: `Build a simple Express.js server that correctly implements ${topic}. For auth topics: implement a complete login/signup/logout flow with proper security practices.`,
        resources: [
            MDN(topic),
            res("nodejs-docs", "Node.js Documentation", "https://nodejs.org/en/docs", "docs"),
            res("owasp", "OWASP Security Guide", "https://owasp.org/www-project-web-security-testing-guide/", "docs"),
        ],
        careerImpact: `${topic} knowledge enables frontend engineers to take on fullstack roles and work independently without waiting for backend teams. It is highly valued in startups and growing companies.`,
        realWorldUsage: `${topic} is used in every web application that communicates with a server — which is virtually all of them. Understanding it enables you to build complete, production-ready features.`,
        masteryChecklist: [
            `Can implement ${topic} from scratch`,
            "Can debug issues using only network logs",
            "Understands security implications",
            "Can explain it to a non-technical stakeholder",
        ],
    };
}
// ─── Domain: Advanced Projects ────────────────────────────────────────────────
function generateProjectsMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: `${topic} is where all your previous learning comes together in a real, production-quality deliverable. Employers and clients care about what you've built, not what you've studied.`,
        problemSolved: `Engineers who study without building remain theoretical. ${topic} bridges the gap between knowledge and application, producing portfolio evidence of real skill.`,
        prerequisites: ["All previous Frontend Engineering stages", "Git proficiency", "Deployment basics"],
        learningObjectives: [
            `Apply all learned concepts in a real project`,
            `Make production-quality architecture decisions`,
            `Deliver a complete, deployable application`,
            `Document and present the project professionally`,
        ],
        expectedOutcomes: [
            "Has a deployed, publicly accessible project",
            "Can walk through every technical decision made",
            "Has a GitHub repo with a professional README",
        ],
        commonMistakes: [
            "Building CRUD apps with no interesting engineering challenges",
            "Starting over too many times instead of shipping",
            "Not writing any tests",
            "Not deploying publicly (local-only projects don't count)",
        ],
        interviewQuestions: [
            "Walk me through the most complex part of your project.",
            "What would you change if you were to build it again?",
            "How does your project scale?",
            "What was the hardest bug you fixed?",
        ],
        reviewQuestions: [
            "What engineering decisions are you most proud of?",
            "What technical debt exists and how would you address it?",
        ],
        exerciseChecklist: [
            "Define the project scope and requirements",
            "Set up CI/CD pipeline",
            "Implement core features",
            "Write tests for critical paths",
            "Deploy to production",
            "Write a technical blog post about it",
        ],
        miniProjectDescription: `${topic}: Build a complete, production-quality implementation. Define requirements, architect the solution, implement with tests, deploy publicly, and write a technical post-mortem documenting your decisions, challenges, and learnings.`,
        resources: [
            res("vercel", "Vercel (Deployment)", "https://vercel.com", "docs"),
            res("github-actions", "GitHub Actions (CI/CD)", "https://docs.github.com/en/actions", "docs"),
        ],
        careerImpact: "A strong portfolio of real projects is the #1 factor in getting hired. Side projects have launched careers at top tech companies.",
        realWorldUsage: "Building and shipping real projects teaches skills that no course can: debugging production issues, dealing with real users, and making trade-off decisions under constraints.",
        masteryChecklist: [
            "Project is live and publicly accessible",
            "README clearly explains what it does and how it's built",
            "Can explain every technical decision in an interview",
            "Has meaningful test coverage",
        ],
    };
}
const COMPUTER_SYSTEMS_PROFILE = {
    domain: "Computer Systems",
    whyLead: "the bridge between software abstractions and the machine executing them.",
    problemLead: "reason about performance, memory, and execution instead of treating the computer as a black box.",
    prerequisites: ["Programming fundamentals", "Binary intuition", "Basic debugging fluency"],
    resources: [
        res("nand2tetris", "Nand2Tetris", "https://www.nand2tetris.org/", "article"),
        res("csapp", "Computer Systems: A Programmer's Perspective", "https://csapp.cs.cmu.edu/", "docs"),
        res("mit-computer-systems", "MIT OpenCourseWare", "https://ocw.mit.edu/", "docs"),
    ],
    careerImpact: "Computer systems knowledge helps engineers debug performance problems, understand runtime behavior, and build reliable software that respects hardware limits.",
    realWorldUsage: "These concepts appear in compilers, browsers, operating systems, language runtimes, embedded software, and performance-critical backend services.",
    miniProjectLead: "Build a learning lab or visualizer",
};
function generateComputerSystemsMetadata(lessonId, lessonTitle) {
    const topic = normalizeTopic(lessonTitle);
    const key = lessonId.split(".").slice(-2, -1)[0] ?? "";
    const specific = {
        "how-computers-work": {
            why: "How Computers Work is the mental model for everything else in software engineering. It explains how instructions, memory, and hardware cooperate to make programs run.",
            problemSolved: "How Computers Work helps engineers stop guessing about runtime behavior and start reasoning from first principles.",
            miniProjectDescription: "Build a visual tour of the fetch-decode-execute cycle with a simple simulator that steps through instructions and memory state.",
        },
        "binary-number-systems": {
            why: "Binary & Number Systems are the foundation of all digital computation. Every integer, bitmask, and low-level optimization depends on them.",
            problemSolved: "Binary & Number Systems help engineers understand bit operations, encoding, overflow, and how data is represented at the hardware level.",
            miniProjectDescription: "Build a converter that translates between binary, decimal, hexadecimal, and signed integer representations, including edge cases like overflow.",
        },
        "stack-vs-heap": {
            why: "Stack vs Heap explains where values live and why some memory is fast, scoped, and temporary while other memory is flexible and long-lived.",
            problemSolved: "Stack vs Heap helps engineers debug lifetime issues, understand recursion, and reason about object allocation and references.",
            miniProjectDescription: "Create an interactive memory map that shows stack frames and heap allocations as functions execute and return.",
        },
    }[key] ?? {};
    return {
        ...buildDomainMetadata(topic, COMPUTER_SYSTEMS_PROFILE),
        ...specific,
    };
}
const OPERATING_SYSTEMS_PROFILE = {
    domain: "Operating Systems",
    whyLead: "the operating rules for processes, memory, and I/O inside a machine.",
    problemLead: "understand how the OS schedules work, isolates programs, and manages shared resources safely.",
    prerequisites: ["Computer Systems", "Programming fundamentals", "Basic concurrency intuition"],
    resources: [
        res("ostep", "Operating Systems: Three Easy Pieces", "https://pages.cs.wisc.edu/~remzi/OSTEP/", "docs"),
        res("mit-6s081", "MIT 6.S081", "https://pdos.csail.mit.edu/6.S081/", "docs"),
        res("os-book", "Modern Operating Systems", "https://www.pearson.com/en-us/subject-catalog/p/modern-operating-systems/P200000003256", "article"),
    ],
    careerImpact: "Operating systems knowledge is crucial for debugging performance bottlenecks, concurrency issues, and low-level runtime bugs in production systems.",
    realWorldUsage: "OS concepts show up in servers, browsers, mobile apps, databases, container runtimes, and every piece of infrastructure that runs software.",
    miniProjectLead: "Build a system-level lab or simulator",
};
function generateOperatingSystemsMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), OPERATING_SYSTEMS_PROFILE);
}
const NETWORKING_PROFILE = {
    domain: "Networking",
    whyLead: "the language of how clients, proxies, servers, and browsers exchange data across networks.",
    problemLead: "diagnose request failures, latency, protocol mismatches, and transport-level surprises with confidence.",
    prerequisites: ["Computer Systems", "Operating Systems", "HTTP basics"],
    resources: [
        res("mdn-http", "MDN HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP", "docs"),
        res("cloudflare-learning", "Cloudflare Learning Center", "https://www.cloudflare.com/learning/", "docs"),
        res("rfc-9110", "RFC 9110: HTTP Semantics", "https://www.rfc-editor.org/rfc/rfc9110", "docs"),
    ],
    careerImpact: "Networking fluency is essential for frontend, backend, platform, and full-stack engineers who need to reason about reliability and performance.",
    realWorldUsage: "Networking powers every page load, API call, websocket connection, CDN request, and distributed system interaction on the web.",
    miniProjectLead: "Build a network trace explorer",
};
function generateNetworkingMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), NETWORKING_PROFILE);
}
const DATABASES_PROFILE = {
    domain: "Databases",
    whyLead: "the foundation for storing, querying, and protecting persistent application data.",
    problemLead: "choose the right storage model, write efficient queries, and avoid data integrity mistakes.",
    prerequisites: ["Computer Systems", "SQL basics", "HTTP basics"],
    resources: [
        res("postgres-docs", "PostgreSQL Documentation", "https://www.postgresql.org/docs/", "docs"),
        res("mongodb-docs", "MongoDB Documentation", "https://www.mongodb.com/docs/", "docs"),
        res("redis-docs", "Redis Documentation", "https://redis.io/docs/latest/", "docs"),
    ],
    careerImpact: "Database literacy helps engineers build reliable products, diagnose slow queries, and design schemas that survive real production traffic.",
    realWorldUsage: "Databases power user accounts, analytics, search, transactions, caches, queues, and the core data model of almost every application.",
    miniProjectLead: "Build a data modeling or query lab",
};
function generateDatabasesMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), DATABASES_PROFILE);
}
const SOFTWARE_ENGINEERING_PROFILE = {
    domain: "Software Engineering",
    whyLead: "the discipline of turning code into maintainable products and predictable delivery systems.",
    problemLead: "ship work with less chaos by understanding process, collaboration, estimation, and quality practices.",
    prerequisites: ["Programming fundamentals", "Git basics", "Working in a codebase"],
    resources: [
        res("google-eng-practices", "Google Engineering Practices", "https://google.github.io/eng-practices/", "docs"),
        res("martin-fowler", "Martin Fowler", "https://martinfowler.com/", "article"),
        res("atlassian-agile", "Atlassian Agile Coach", "https://www.atlassian.com/agile", "docs"),
    ],
    careerImpact: "Software engineering habits are what turn a capable coder into a dependable teammate who can deliver features sustainably over years.",
    realWorldUsage: "These practices govern how modern teams plan work, review changes, manage debt, document decisions, and keep delivery healthy.",
    miniProjectLead: "Build a team process playbook",
};
function generateSoftwareEngineeringMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), SOFTWARE_ENGINEERING_PROFILE);
}
const DESIGN_PATTERNS_PROFILE = {
    domain: "Design Patterns",
    whyLead: "reusable ways to structure objects, responsibilities, and interactions in real codebases.",
    problemLead: "make code easier to extend, test, and reason about when complexity starts to grow.",
    prerequisites: ["Programming fundamentals", "Object-oriented thinking", "Software Engineering basics"],
    resources: [
        res("refactoring-guru-patterns", "Refactoring Guru: Design Patterns", "https://refactoring.guru/design-patterns", "docs"),
        res("source-making", "SourceMaking Patterns", "https://sourcemaking.com/design_patterns", "docs"),
        res("gof-book", "Design Patterns: Elements of Reusable Object-Oriented Software", "https://www.pearson.com/en-us/subject-catalog/p/design-patterns/P200000003112", "article"),
    ],
    careerImpact: "Pattern literacy helps engineers discuss architecture clearly, avoid reinventing broken solutions, and build maintainable systems under pressure.",
    realWorldUsage: "Design patterns appear in UI state management, service layers, SDKs, dependency injection systems, and framework internals.",
    miniProjectLead: "Build a pattern showcase app",
};
function generateDesignPatternsMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), DESIGN_PATTERNS_PROFILE);
}
const SECURITY_PROFILE = {
    domain: "Security",
    whyLead: "the discipline that keeps users, data, and systems safe from common web attacks and design mistakes.",
    problemLead: "spot vulnerabilities early and build applications that fail safely instead of exposing sensitive data.",
    prerequisites: ["Networking basics", "HTTP basics", "Programming fundamentals"],
    resources: [
        res("owasp-top-10", "OWASP Top 10", "https://owasp.org/www-project-top-ten/", "docs"),
        res("mdn-web-security", "MDN Web Security", "https://developer.mozilla.org/en-US/docs/Web/Security", "docs"),
        res("mozilla-security", "Mozilla Web Security", "https://infosec.mozilla.org/guidelines/web_security", "docs"),
    ],
    careerImpact: "Security awareness is expected from every serious engineer because one bad assumption can become a production incident or data breach.",
    realWorldUsage: "Security practices protect authentication flows, payment systems, dashboards, APIs, admin tools, and every user-facing surface of modern software.",
    miniProjectLead: "Build a secure-by-default demo",
};
function generateSecurityMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), SECURITY_PROFILE);
}
const SYSTEM_DESIGN_PROFILE = {
    domain: "System Design",
    whyLead: "the set of trade-offs that shape scalable, reliable, and cost-aware software systems.",
    problemLead: "make architecture decisions with clarity instead of relying on vague patterns or hype.",
    prerequisites: ["Networking basics", "Databases basics", "Operating Systems basics"],
    resources: [
        res("system-design-primer", "System Design Primer", "https://github.com/donnemartin/system-design-primer", "repo"),
        res("aws-builders-library", "AWS Builders Library", "https://aws.amazon.com/builders-library/", "docs"),
        res("high-scalability", "High Scalability", "https://highscalability.com/", "article"),
    ],
    careerImpact: "System design thinking is the difference between building a feature and designing a service that can survive real growth.",
    realWorldUsage: "These decisions shape APIs, queues, caches, databases, deployment topologies, and the reliability of internet-scale products.",
    miniProjectLead: "Build a system design case study",
};
function generateSystemDesignMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), SYSTEM_DESIGN_PROFILE);
}
const DEVOPS_PROFILE = {
    domain: "DevOps Basics",
    whyLead: "the practical workflow that turns local code into running software in real environments.",
    problemLead: "build, package, and deploy software without treating infrastructure as a mystery.",
    prerequisites: ["Command-line basics", "Git basics", "Networking basics"],
    resources: [
        res("docker-docs", "Docker Documentation", "https://docs.docker.com/", "docs"),
        res("github-actions-docs", "GitHub Actions Documentation", "https://docs.github.com/actions", "docs"),
        res("linux-journey", "Linux Journey", "https://linuxjourney.com/", "docs"),
    ],
    careerImpact: "DevOps basics help engineers ship faster, debug deployments, and collaborate effectively with platform and infrastructure teams.",
    realWorldUsage: "These skills power containerized apps, CI/CD pipelines, deployment automation, environment management, and release workflows.",
    miniProjectLead: "Build a deployment pipeline lab",
};
function generateDevOpsMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), DEVOPS_PROFILE);
}
const DEBUGGING_PROFILE = {
    domain: "Debugging",
    whyLead: "the craft of finding truth in logs, network traces, profiles, and browser tooling.",
    problemLead: "shorten the time between 'something is wrong' and a proven root cause.",
    prerequisites: ["Browser basics", "JavaScript fundamentals", "Networking basics"],
    resources: [
        res("chrome-devtools", "Chrome DevTools", "https://developer.chrome.com/docs/devtools/", "docs"),
        res("react-devtools", "React DevTools", "https://react.dev/learn/react-developer-tools", "docs"),
        res("web-performance", "Web Performance", "https://web.dev/learn/", "docs"),
    ],
    careerImpact: "Strong debugging skills make engineers faster, calmer, and more reliable when production issues or tricky regressions appear.",
    realWorldUsage: "Debugging touches browser behavior, memory usage, rendering stalls, network failures, and application state anomalies across every product team.",
    miniProjectLead: "Build a debugging checklist or lab",
};
function generateDebuggingMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), DEBUGGING_PROFILE);
}
const ENGINEERING_SKILLS_PROFILE = {
    domain: "Engineering Skills",
    whyLead: "the habits that help engineers learn, communicate, and make better technical decisions in teams.",
    problemLead: "turn raw knowledge into leverage through documentation, notes, source reading, and decision-making.",
    prerequisites: ["Working in a codebase", "Basic Git workflow", "Programming fundamentals"],
    resources: [
        res("google-eng-practices", "Google Engineering Practices", "https://google.github.io/eng-practices/", "docs"),
        res("adr-tools", "Architecture Decision Records", "https://adr.github.io/", "docs"),
        res("write-the-docs", "Write the Docs", "https://www.writethedocs.org/", "docs"),
    ],
    careerImpact: "Engineering skills determine how effectively you collaborate, document, and make durable decisions in real product teams.",
    realWorldUsage: "These habits show up in code reviews, incident response, architecture discussions, onboarding, and long-lived product maintenance.",
    miniProjectLead: "Build a decision-making toolkit",
};
function generateEngineeringSkillsMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), ENGINEERING_SKILLS_PROFILE);
}
const CAREER_PREPARATION_PROFILE = {
    domain: "Career Preparation",
    whyLead: "the final layer that helps you present your skills clearly and convert preparation into opportunities.",
    problemLead: "package your work, story, and portfolio so hiring teams can understand your value quickly.",
    prerequisites: ["Completed project work", "GitHub familiarity", "Programming fundamentals"],
    resources: [
        res("indeed-resumes", "Indeed Resume Advice", "https://www.indeed.com/career-advice/resumes-cover-letters", "docs"),
        res("github-home", "GitHub", "https://github.com/", "docs"),
        res("the-muse", "The Muse Careers", "https://www.themuse.com/advice", "article"),
    ],
    careerImpact: "Career preparation helps you turn engineering ability into interviews, offers, freelance opportunities, and professional momentum.",
    realWorldUsage: "These skills are used whenever you apply for jobs, present a portfolio, talk to clients, or explain your experience to a new team.",
    miniProjectLead: "Build a personal career portfolio",
};
function generateCareerPreparationMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), CAREER_PREPARATION_PROFILE);
}
// ─── Domain: Computer Science ─────────────────────────────────────────────────
const PRODUCT_ENGINEERING_PROFILE = {
    domain: "Frontend Product Engineering",
    whyLead: "the layer that turns polished UI into trustworthy product experiences users can actually rely on.",
    problemLead: "ship accessible, secure, observable, and internationally ready frontend features.",
    prerequisites: ["HTML fundamentals", "Browser basics", "JavaScript fundamentals"],
    resources: [
        res("wcag-overview", "WCAG Overview", "https://www.w3.org/WAI/standards-guidelines/wcag/", "docs"),
        res("owasp-top-10", "OWASP Top 10", "https://owasp.org/www-project-top-ten/", "docs"),
        res("web-dev", "web.dev", "https://web.dev/", "docs"),
    ],
    careerImpact: "Frontend product engineering is what makes interfaces shippable in real companies, where accessibility, security, observability, and performance all matter at once.",
    realWorldUsage: "These skills are used in sign-in flows, checkout pages, admin tools, dashboards, and any product surface that must be secure, resilient, and easy to operate.",
    miniProjectLead: "Build a production-ready frontend feature",
};
function generateProductEngineeringMetadata(lessonId, lessonTitle) {
    return buildDomainMetadata(normalizeTopic(lessonTitle), PRODUCT_ENGINEERING_PROFILE);
}
const CS_KNOWLEDGE = {
    "big-o": {
        why: "Big O notation is the universal language engineers use to describe algorithm efficiency. Without it, you cannot reason about scalability, compare solutions, or communicate technical trade-offs.",
        problemSolved: "Engineers who don't understand Big O write code that works on small datasets but catastrophically fails at scale. Big O prevents O(n²) solutions where O(n log n) is required.",
        interviewQuestions: [
            "What is the time complexity of binary search?",
            "What is the difference between time complexity and space complexity?",
            "Explain amortized analysis with a real example (e.g., dynamic array resize).",
            "What is the Big O of accessing an element in a hash table?",
            "Why is O(n log n) the best possible complexity for comparison-based sorting?",
        ],
        miniProjectDescription: "Build a complexity visualizer: implement the same problem with O(n²), O(n log n), and O(n) solutions. Graph the runtime as input size grows from 100 to 100,000.",
        careerImpact: "Big O analysis is the foundation of every algorithm interview at Google, Amazon, Microsoft, and Meta. You cannot pass senior technical interviews without it.",
        realWorldUsage: "Every engineering decision at scale involves Big O analysis: choosing between database index strategies, caching algorithms, data structures, and API designs.",
    },
    "hash-tables": {
        why: "Hash tables are the most powerful general-purpose data structure for lookup-heavy problems. They underlie dictionaries, sets, caches, and databases indexes.",
        problemSolved: "Without hash tables, search operations take O(n). With them, they become O(1) average case. This enables entire categories of efficient algorithms.",
        interviewQuestions: [
            "How does a hash table handle collisions?",
            "What is the difference between chaining and open addressing?",
            "What makes a good hash function?",
            "Implement a hash map from scratch without using built-in Map.",
            "When does a hash table's O(1) guarantee break down?",
        ],
        miniProjectDescription: "Implement a hash table from scratch in JavaScript with collision handling (separate chaining). Support get, set, delete, and resize operations. Include benchmarks.",
        careerImpact: "Hash table mastery enables solutions to 40%+ of LeetCode problems. It is tested in every FAANG interview.",
        realWorldUsage: "Language runtimes use hash tables for symbol tables. Databases use them for indexes. Redis is fundamentally a hash table with persistence.",
    },
    "dynamic-programming": {
        why: "Dynamic programming converts exponential-time recursive algorithms into polynomial-time solutions. It's the key to solving the hardest class of algorithm interview problems.",
        problemSolved: "Naive recursive solutions to overlapping subproblems repeat the same work exponentially. DP eliminates this repetition through memoization or tabulation.",
        interviewQuestions: [
            "What is the difference between top-down (memoization) and bottom-up (tabulation) DP?",
            "How do you identify if a problem can be solved with DP?",
            "Implement the 0/1 Knapsack problem.",
            "What is the time and space complexity of the Fibonacci DP solution?",
            "Explain the coin change problem and its DP solution.",
        ],
        miniProjectDescription: "Solve 10 classic DP problems (Fibonacci, Climbing Stairs, Longest Common Subsequence, Coin Change, etc.) with both memoization and tabulation. Compare their complexities.",
        careerImpact: "DP mastery separates candidates who pass FAANG hard-level interviews from those who don't. It's the most intellectually demanding topic in algorithm interviews.",
        realWorldUsage: "DP powers spell checkers (edit distance), route planning (shortest paths with constraints), gene sequencing (alignment algorithms), and financial modeling.",
    },
    "graphs": {
        why: "Graphs are the most general data structure. They model networks, social connections, maps, dependencies, and almost any relationship between entities.",
        problemSolved: "Real-world problems — routing, social networks, dependency resolution — require graph algorithms. Without graph knowledge, these problems are intractable.",
        interviewQuestions: [
            "What is the difference between an adjacency matrix and adjacency list?",
            "How do you detect a cycle in a directed graph?",
            "What is topological sort and when is it used?",
            "Implement Dijkstra's algorithm.",
            "What is the difference between BFS and DFS for shortest path problems?",
        ],
        miniProjectDescription: "Build a dependency resolver: model npm-style package dependencies as a directed graph, detect circular dependencies, and produce a valid install order using topological sort.",
        careerImpact: "Graph problems appear in 30%+ of senior algorithm interviews. Systems like Google Maps, social networks, and build systems require graph expertise.",
        realWorldUsage: "Google Maps is a shortest-path graph problem. Facebook's social graph has billions of nodes. Build tools (webpack, tsc) use DAG traversal for dependency resolution.",
    },
};
function generateCSMetadata(lessonId, lessonTitle) {
    const key = lessonId.split(".")[1] ?? "";
    const specific = CS_KNOWLEDGE[key] ?? {};
    const topic = lessonTitle.replace(/\s+—.*$/, "").trim();
    return {
        why: specific.why ?? `${topic} is a fundamental Computer Science concept. Deep understanding of ${topic} is required to solve algorithm problems efficiently and to communicate solutions clearly.`,
        problemSolved: specific.problemSolved ?? `Without mastering ${topic}, engineers cannot solve a significant category of algorithm problems. ${topic} provides the tools to handle specific patterns efficiently.`,
        prerequisites: ["Basic programming fluency", "Big O Notation", "Previous CS track topics"],
        learningObjectives: [
            `Understand the internal structure of ${topic}`,
            `Implement ${topic} from scratch in JavaScript`,
            `Identify when to apply ${topic} to solve a problem`,
            `Analyze the time and space complexity of ${topic} operations`,
        ],
        expectedOutcomes: [
            `Can implement ${topic} from scratch without reference`,
            `Can solve at least 5 problems using ${topic} patterns`,
            `Can explain time/space trade-offs of ${topic}`,
        ],
        commonMistakes: [
            `Not understanding when ${topic} is appropriate vs. alternatives`,
            "Getting the edge cases wrong (empty input, single element)",
            "Confusing time complexity with space complexity",
            "Not considering off-by-one errors in boundary conditions",
        ],
        interviewQuestions: specific.interviewQuestions ?? [
            `Implement ${topic} from scratch.`,
            `What is the time complexity of the core operations of ${topic}?`,
            `What problems are best solved using ${topic}?`,
            `How does ${topic} compare to a similar data structure/algorithm?`,
            `Walk me through ${topic} using a concrete example.`,
        ],
        reviewQuestions: [
            `Explain ${topic} to someone who has never heard of it.`,
            `Draw ${topic} on a whiteboard and walk through an operation.`,
            `What is the worst-case scenario for ${topic}?`,
        ],
        exerciseChecklist: [
            `Implement ${topic} from scratch with all core operations`,
            "Trace through it manually with a small example",
            "Solve 5 LeetCode problems using this concept",
            "Analyze your solutions' complexity",
            "Review the implementations of others and note differences",
        ],
        miniProjectDescription: specific.miniProjectDescription ?? `Implement ${topic} from scratch in TypeScript. Include all standard operations, full test coverage, and a complexity analysis README. Visualize the structure using a simple HTML canvas demo.`,
        resources: [
            res(`neetcode-${key}`, `NeetCode: ${topic}`, "https://neetcode.io", "video"),
            res(`algo-expert-${key}`, `AlgoExpert: ${topic}`, "https://www.algoexpert.io", "video"),
            res(`visualgo-${key}`, `VisualGo: ${topic}`, "https://visualgo.net", "article"),
        ],
        careerImpact: specific.careerImpact ?? `${topic} is tested in nearly every technical interview at top tech companies. Mastery of this topic unlocks a significant portion of algorithm interview problems.`,
        realWorldUsage: specific.realWorldUsage ?? `${topic} is used in production systems including databases, operating systems, compilers, and distributed systems. Real-world systems rely on the efficiency guarantees it provides.`,
        masteryChecklist: [
            `Can implement ${topic} from scratch in any language`,
            "Can identify ${topic} patterns in novel problems",
            "Can analyze complexity without hesitation",
            "Can solve medium-difficulty problems using ${topic} in < 20 minutes",
        ],
    };
}
// ─── Domain: Problem Solving ──────────────────────────────────────────────────
const PS_KNOWLEDGE = {
    "foundations": {
        why: "Problem solving is a skill, not a talent. Building the right foundations — pattern recognition, brute-force thinking, complexity analysis — determines how fast you progress.",
        problemSolved: "Engineers who skip foundations struggle to recognize problem types under interview pressure. Foundations build the mental models needed to decompose any problem systematically.",
        interviewQuestions: [
            "How do you approach a problem you've never seen before?",
            "Walk me through your problem-solving process.",
            "How do you optimize a brute-force solution?",
        ],
        miniProjectDescription: "Solve 20 foundation-level problems (array traversal, string manipulation, basic math). For each, write a brute force solution first, then optimize. Document the pattern recognized.",
    },
    "medium": {
        why: "Medium-level problems are the bread and butter of technical interviews. Most FAANG interviews are 2-3 medium problems. Consistent medium solving indicates interview readiness.",
        problemSolved: "The jump from easy to medium requires mastering compound patterns (e.g., sliding window + hash map). Without dedicated medium practice, candidates plateau.",
        interviewQuestions: [
            "Solve: Longest Substring Without Repeating Characters.",
            "Solve: 3Sum.",
            "Solve: Coin Change.",
            "Explain your approach before coding.",
            "How would you optimize your solution if memory was constrained?",
        ],
        miniProjectDescription: "Complete 50 medium LeetCode problems covering all major patterns (two pointers, sliding window, trees, graphs, DP). Track patterns recognized and time-to-solve.",
    },
    "blind-75": {
        why: "The Blind 75 is the most efficient interview preparation list ever compiled. Completing it covers the vast majority of patterns tested in FAANG interviews.",
        problemSolved: "Random LeetCode practice leads to diminishing returns. Blind 75 covers the exact patterns and problems that top companies repeat, maximizing preparation efficiency.",
        interviewQuestions: [
            "Solve: Two Sum (the baseline).",
            "Solve: Valid Parentheses.",
            "Solve: Merge Two Sorted Lists.",
            "Solve: Maximum Subarray (Kadane's Algorithm).",
            "Solve: Climbing Stairs.",
        ],
        miniProjectDescription: "Complete all 75 problems in the Blind 75 list. Track: time to solve, pattern recognized, optimal complexity achieved. Create a personal cheat sheet of patterns.",
    },
};
function generateProblemSolvingMetadata(lessonId, lessonTitle) {
    const key = lessonId.split(".")[1] ?? "";
    const specific = PS_KNOWLEDGE[key] ?? {};
    const topic = lessonTitle;
    return {
        why: specific.why ?? `Consistent ${topic} practice is the only proven path to interview readiness. Deliberate practice on targeted problem sets builds pattern recognition that is impossible to fake.`,
        problemSolved: specific.problemSolved ?? `Many engineers study but never practice. ${topic} focuses on the practice repetitions required to make pattern recognition automatic under pressure.`,
        prerequisites: ["Programming fundamentals", "Data Structures & Algorithms basics", "Previous PS track stages"],
        learningObjectives: [
            `Recognize and apply the core patterns in ${topic}`,
            `Solve ${topic}-level problems within time constraints`,
            `Communicate your approach clearly while solving`,
            `Achieve the optimal time and space complexity`,
        ],
        expectedOutcomes: [
            `Can solve ${topic}-level problems consistently`,
            `Can explain the approach before writing code`,
            `Can identify the pattern within 5 minutes of reading a problem`,
        ],
        commonMistakes: [
            "Reading the problem and immediately coding without thinking",
            "Not testing with edge cases before submitting",
            "Giving up after the first wrong approach instead of pivoting",
            "Not learning from wrong answers — just moving to the next problem",
        ],
        interviewQuestions: specific.interviewQuestions ?? [
            "Walk me through your approach before writing any code.",
            "What edge cases does your solution need to handle?",
            "What is the time and space complexity?",
            "Can you optimize further?",
            "What other approaches did you consider?",
        ],
        reviewQuestions: [
            "What patterns do you recognize most quickly now?",
            "What problem types still challenge you?",
            "How has your time-to-solve changed over the last week?",
        ],
        exerciseChecklist: [
            "Solve the target number of problems for this stage",
            "Time yourself on each problem",
            "Review solutions even when you solved correctly",
            "Categorize every solved problem by pattern",
            "Re-solve problems you got wrong a week later",
        ],
        miniProjectDescription: specific.miniProjectDescription ?? `Complete the full set of ${topic} problems. Maintain a personal problem log tracking: problem name, pattern, time taken, complexity achieved, and notes on what you learned.`,
        resources: [
            res("leetcode", "LeetCode", "https://leetcode.com", "article"),
            res("neetcode-io", "NeetCode.io", "https://neetcode.io", "video"),
            res("grokking", "Grokking the Coding Interview", "https://www.educative.io/courses/grokking-coding-interview-patterns-python", "article"),
        ],
        careerImpact: `${topic} practice is non-negotiable for software engineering roles at top companies. The Coding interview is still the primary filter at Google, Amazon, Meta, and Microsoft.`,
        realWorldUsage: "Problem solving skills transfer directly to real engineering challenges: optimizing database queries, designing efficient algorithms, debugging complex systems.",
        masteryChecklist: [
            "Can consistently solve this difficulty level in < 30 minutes",
            "Can recognize patterns in the first 2-3 minutes",
            "Can explain the optimal approach before coding",
            "Has solved the target number of problems",
        ],
    };
}
// ─── Fallback ─────────────────────────────────────────────────────────────────
function generateGenericMetadata(lessonId, lessonTitle) {
    const topic = lessonTitle.replace("Mastering ", "");
    return {
        why: `${topic} is an important engineering concept that builds upon foundational knowledge and prepares you for advanced topics.`,
        problemSolved: `Without ${topic}, engineers face recurring challenges that could be resolved systematically. This knowledge enables principled solutions.`,
        prerequisites: ["Programming fundamentals"],
        learningObjectives: [`Understand ${topic}`, `Apply ${topic} in practice`, `Explain ${topic} to others`],
        expectedOutcomes: [`Can explain ${topic} without notes`, `Can apply ${topic} in a project`],
        commonMistakes: ["Shallow learning without deep practice", "Not testing understanding against real problems"],
        interviewQuestions: [`Explain ${topic}.`, `What are common pitfalls with ${topic}?`, `Give a real-world example of ${topic}.`],
        reviewQuestions: [`Teach ${topic} to a colleague.`, `What surprised you about ${topic}?`],
        exerciseChecklist: [`Study ${topic} documentation`, `Build a demo`, `Solve related exercises`],
        miniProjectDescription: `Build a small project that demonstrates ${topic} in action.`,
        resources: [res(`generic-${lessonId}`, `Documentation for ${topic}`, "https://developer.mozilla.org", "docs")],
        careerImpact: `${topic} is valued in engineering roles and demonstrates depth of knowledge.`,
        realWorldUsage: `${topic} appears in production systems and is used by engineering teams daily.`,
        masteryChecklist: [`Can explain ${topic}`, "Can implement it", "Can teach it"],
    };
}
