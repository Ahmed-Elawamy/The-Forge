import type { Stage } from "@/types/shared";

export const defaultRoadmap: Stage[] = [
  {
    id: "stage-1",
    title: "Stage 1 — Web Foundations",
    description: "HTML, CSS, and core browser mechanics.",
    status: "unlocked",
    modules: [
      {
        id: "s1-m1",
        title: "Semantic HTML",
        description: "Structure documents the way browsers and assistive tech expect.",
        status: "unlocked",
        lessons: [
          {
            id: "s1-m1-l1",
            title: "Document structure & landmarks",
            status: "unlocked",
            difficulty: "easy",
            estimatedMinutes: 30,
            resources: [
              { id: "r1", label: "MDN: HTML elements reference", url: "#", type: "docs" },
            ],
          },
          {
            id: "s1-m1-l2",
            title: "Forms & accessible inputs",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 45,
            resources: [],
          },
        ],
      },
      {
        id: "s1-m2",
        title: "CSS Layout Systems",
        description: "Flexbox, Grid, and the box model in depth.",
        status: "locked",
        lessons: [
          {
            id: "s1-m2-l1",
            title: "Flexbox mental model",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 40,
            resources: [],
          },
          {
            id: "s1-m2-l2",
            title: "CSS Grid template areas",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 40,
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: "stage-2",
    title: "Stage 2 — JavaScript Fundamentals",
    description: "Syntax, types, functions, and the DOM.",
    status: "locked",
    modules: [
      {
        id: "s2-m1",
        title: "Core Syntax & Types",
        description: "Variables, types, coercion, operators.",
        status: "locked",
        lessons: [
          {
            id: "s2-m1-l1",
            title: "Type coercion gotchas",
            status: "locked",
            difficulty: "easy",
            estimatedMinutes: 25,
            resources: [],
          },
        ],
      },
      {
        id: "s2-m2",
        title: "DOM Manipulation",
        description: "Querying, mutating, and listening to the document.",
        status: "locked",
        lessons: [
          {
            id: "s2-m2-l1",
            title: "Event delegation patterns",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 35,
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: "stage-3",
    title: "Stage 3 — Intermediate JavaScript",
    description: "Closures, scope, async patterns, and the event loop.",
    status: "locked",
    modules: [
      {
        id: "s3-m1",
        title: "Closures, Scope & the Event Loop",
        description: "How JavaScript actually schedules and remembers things.",
        status: "locked",
        lessons: [
          {
            id: "s3-m1-l1",
            title: "Closures & lexical scope",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 45,
            notes: "Review the counter-factory example again before the mini challenge.",
            resources: [
              { id: "r2", label: "MDN: Closures", url: "#", type: "docs" },
              { id: "r3", label: "JS Event Loop, visualized", url: "#", type: "video" },
            ],
          },
          {
            id: "s3-m1-l2",
            title: "Call stack, microtasks & macrotasks",
            status: "locked",
            difficulty: "hard",
            estimatedMinutes: 50,
            resources: [],
          },
          {
            id: "s3-m1-l3",
            title: "Promises from first principles",
            status: "locked",
            difficulty: "hard",
            estimatedMinutes: 55,
            resources: [],
          },
        ],
      },
      {
        id: "s3-m2",
        title: "Async/Await & Fetch",
        description: "Ergonomic asynchronous code and network requests.",
        status: "locked",
        lessons: [
          {
            id: "s3-m2-l1",
            title: "async/await under the hood",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 40,
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: "stage-4",
    title: "Stage 4 — React & Component Architecture",
    description: "Hooks, rendering behavior, and component design.",
    status: "locked",
    modules: [
      {
        id: "s4-m1",
        title: "Rendering & Reconciliation",
        description: "How React decides what to re-render.",
        status: "locked",
        lessons: [
          {
            id: "s4-m1-l1",
            title: "Virtual DOM & keys",
            status: "locked",
            difficulty: "medium",
            estimatedMinutes: 40,
            resources: [],
          },
        ],
      },
    ],
  },
  {
    id: "stage-5",
    title: "Stage 5 — System Design & Architecture",
    description: "Scalable front-end architecture and design patterns.",
    status: "locked",
    modules: [
      {
        id: "s5-m1",
        title: "Feature-Based Architecture",
        description: "Structuring large front-end codebases for longevity.",
        status: "locked",
        lessons: [
          {
            id: "s5-m1-l1",
            title: "Isolating features & shared kernels",
            status: "locked",
            difficulty: "hard",
            estimatedMinutes: 50,
            resources: [],
          },
        ],
      },
    ],
  },
];
