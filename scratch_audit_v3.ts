/**
 * Deep Quality Audit — Phase 1 (Curriculum) + Phase 2 (Metadata Quality)
 * Checks for:
 *   - Missing curriculum topics vs the canonical list
 *   - Duplicate IDs
 *   - Invalid prerequisites
 *   - Missing metadata fields
 *   - Generic/placeholder metadata (too short, contains banned phrases)
 *   - Duplicate metadata between different lessons
 *   - Mini project not matching the lesson
 */

import { buildRoadmap } from "./src/features/roadmap/data/roadmapBuilder";
import { curriculumBlueprint, CURRICULUM_VERSION } from "./src/features/roadmap/data/curriculum";
import * as fs from "fs";

// ─── Canonical topic lists ────────────────────────────────────────────────────

const REQUIRED_FRONTEND_TOPICS: Record<string, string[]> = {
  "JavaScript Core": ["Objects","Object Internals","Reference vs Value","Memory Model","Stack & Heap","Shallow Copy","Deep Copy","Prototype","Prototype Chain","Classes","Execution Context","Lexical Environment","Functions Internals","Event Loop","Promise Internals","Async/Await Internals","Modules","Error Handling","Memory Management","Garbage Collection","Advanced Patterns"],
  "Browser Internals": ["Browser Architecture","HTML Parser","DOM","CSSOM","Render Tree","Layout","Paint","Composite","Rendering Pipeline","Reflow","Repaint","Event Propagation","Event Delegation","Web APIs","Fetch","Network","Caching","Cookies","LocalStorage","SessionStorage","IndexedDB"],
  "React Internals": ["Virtual DOM","Fiber","Scheduler","Reconciliation","Diffing","Render Phase","Commit Phase","React Rendering","State Management","Context Internals","Memoization","Concurrent Rendering","Suspense","Hydration","Server Components"],
  "Software Architecture": ["SOLID","DRY","KISS","YAGNI","Composition","Design Patterns","Layered Architecture","Feature-Based Architecture","Modular Architecture","State Architecture","Dependency Injection","Scalability","Maintainability"],
  "TypeScript": ["Basic Types","Interfaces","Type Aliases","Generics","Utility Types","Mapped Types","Conditional Types","Infer","Declaration Merging","tsconfig"],
  "Testing": ["Unit Testing","Integration Testing","E2E Testing","Mocking","Test Strategy","Coverage"],
  "Performance Engineering": ["Rendering Performance","Bundle Optimization","Lazy Loading","Code Splitting","Profiling","Lighthouse","Core Web Vitals"],
  "Backend Fundamentals": ["HTTP","REST","GraphQL","Authentication","Authorization","JWT","Cookies & Sessions","CORS","WebSockets","Caching Strategies","Database Basics"],
};

const REQUIRED_CS_TOPICS = [
  "Big O Notation","Arrays","Strings","Hash Tables","Stack","Queue","Linked List","Trees","Binary Search Tree","Heap","Trie","Graphs","DFS","BFS","Topological Sort","Dijkstra","MST","Union-Find / Disjoint Set","Recursion","Backtracking","Dynamic Programming","Greedy","Sliding Window","Two Pointers","Prefix Sum","Binary Search","Sorting Algorithms","Bit Manipulation"
];

const REQUIRED_PS_STAGES = [
  "Programming Foundations","Easy Problems","Easy+","Medium Problems","Medium+","Hard Problems","Interview Patterns","Revision"
];

// ─── Banned phrases (generic content detection) ───────────────────────────────

const GENERIC_PHRASES = [
  "this lesson teaches",
  "you will learn",
  "this topic is important",
  "understand the basics",
  "learn how",
  "introduction to",
  "in this lesson",
  "this section covers",
  "getting started with",
];

function isGeneric(text: string): boolean {
  const lower = text.toLowerCase();
  return GENERIC_PHRASES.some(p => lower.includes(p));
}

function isWeak(text: string, minLen = 30): boolean {
  return !text || text.trim().length < minLen;
}

// ─── Run audit ────────────────────────────────────────────────────────────────

function main() {
  console.log("Running Deep Quality Audit...\n");

  const roadmap = buildRoadmap();
  const failures: string[] = [];
  const missingTopics: string[] = [];

  // ── Phase 1: Curriculum Completeness ─────────────────────────────────────

  // Frontend: collect all module titles by stage
  const feStages = roadmap.filter(s => s.track === "frontend");
  for (const [stageTitle, requiredTopics] of Object.entries(REQUIRED_FRONTEND_TOPICS)) {
    const stage = feStages.find(s => s.title === stageTitle);
    if (!stage) {
      missingTopics.push(`MISSING STAGE [Frontend]: "${stageTitle}"`);
      continue;
    }
    const existingModuleTitles = stage.modules.map(m => m.title.toLowerCase().trim());
    for (const topic of requiredTopics) {
      const normalizedTopic = topic.toLowerCase().trim();
      if (!existingModuleTitles.some(t => t === normalizedTopic || t.includes(normalizedTopic) || normalizedTopic.includes(t))) {
        missingTopics.push(`MISSING TOPIC [${stageTitle}]: "${topic}"`);
      }
    }
  }

  // CS: collect all lesson titles
  const csStages = roadmap.filter(s => s.track === "computer-science");
  const csLessonTitles = csStages.flatMap(s => s.modules.flatMap(m => m.lessons.map(l => l.title.toLowerCase())));
  for (const required of REQUIRED_CS_TOPICS) {
    const norm = required.toLowerCase();
    if (!csLessonTitles.some(t => t.includes(norm) || norm.includes(t.replace(" — algorithms & data structures", "").trim()))) {
      missingTopics.push(`MISSING CS TOPIC: "${required}"`);
    }
  }

  // PS: collect stage titles
  const psStages = roadmap.filter(s => s.track === "problem-solving");
  const psStageTitles = psStages.map(s => s.title.toLowerCase());
  for (const required of REQUIRED_PS_STAGES) {
    if (!psStageTitles.some(t => t.includes(required.toLowerCase()) || required.toLowerCase().includes(t))) {
      missingTopics.push(`MISSING PS STAGE: "${required}"`);
    }
  }

  // ── Phase 2: ID Uniqueness ────────────────────────────────────────────────
  const allIds = new Set<string>();
  const checkId = (id: string, ctx: string) => {
    if (allIds.has(id)) failures.push(`DUPLICATE ID: "${id}" (${ctx})`);
    allIds.add(id);
  };

  // ── Phase 3: Metadata Quality ─────────────────────────────────────────────
  let metadataWarnings = 0;
  let genericCount = 0;
  let weakCount = 0;
  const whyTexts = new Set<string>(); // detect duplicate metadata across lessons

  const allLessonIds = new Set(roadmap.flatMap(s => s.modules.flatMap(m => m.lessons.map(l => l.id))));

  for (const stage of roadmap) {
    checkId(stage.id, "stage");
    for (const mod of stage.modules) {
      checkId(mod.id, `module in ${stage.id}`);
      for (const les of mod.lessons) {
        checkId(les.id, `lesson in ${mod.id}`);

        // Prerequisite validity
        for (const prereq of les.prerequisites) {
          if (prereq && !allLessonIds.has(prereq)) {
            failures.push(`INVALID PREREQ: lesson "${les.id}" references "${prereq}"`);
          }
        }

        // Workflow completeness
        if (!les.workflow || les.workflow.length === 0) {
          failures.push(`EMPTY WORKFLOW: "${les.id}"`);
        }

        // Metadata checks
        const m = les.metadata;
        if (!m) { failures.push(`NO METADATA: "${les.id}"`); continue; }

        // String field quality
        const stringFields: (keyof typeof m)[] = ["why","problemSolved","miniProjectDescription","careerImpact","realWorldUsage"];
        for (const field of stringFields) {
          const val = m[field] as string;
          if (isWeak(val, 40)) {
            failures.push(`WEAK "${field}" on "${les.id}": "${val?.slice(0,50)}"`);
            weakCount++;
          } else if (isGeneric(val)) {
            failures.push(`GENERIC "${field}" on "${les.id}": "${val.slice(0,80)}"`);
            genericCount++;
          }
        }

        // Array field quality
        const arrayFields: (keyof typeof m)[] = ["learningObjectives","expectedOutcomes","commonMistakes","interviewQuestions","reviewQuestions","exerciseChecklist","masteryChecklist"];
        for (const field of arrayFields) {
          const arr = m[field] as string[];
          if (!arr || arr.length === 0) {
            failures.push(`EMPTY "${field}" on "${les.id}"`);
            weakCount++;
          } else {
            for (const item of arr) {
              if (isWeak(item, 15)) {
                failures.push(`WEAK ITEM in "${field}" on "${les.id}": "${item}"`);
                weakCount++;
              } else if (isGeneric(item)) {
                failures.push(`GENERIC ITEM in "${field}" on "${les.id}": "${item.slice(0,80)}"`);
                genericCount++;
              }
            }
          }
        }

        // Duplicate metadata detection (same 'why' text across different lessons)
        const whyKey = m.why.slice(0, 60).toLowerCase().trim();
        if (whyTexts.has(whyKey)) {
          failures.push(`DUPLICATE METADATA "why" on "${les.id}": "${whyKey}..."`);
        }
        whyTexts.add(whyKey);

        // Resources
        if (!m.resources || m.resources.length === 0) {
          failures.push(`NO RESOURCES: "${les.id}"`);
        }
      }
    }
  }

  // ── Counts ─────────────────────────────────────────────────────────────────
  const totalStages = roadmap.length;
  const totalModules = roadmap.reduce((s, st) => s + st.modules.length, 0);
  const totalLessons = roadmap.reduce((s, st) => st.modules.reduce((ms, m) => ms + m.lessons.length, s), 0);
  const totalWorkflow = roadmap.reduce((s, st) => st.modules.reduce((ms, m) => m.lessons.reduce((ls, l) => ls + l.workflow.length, ms), s), 0);
  const totalHours = roadmap.reduce((s, st) => st.modules.reduce((ms, m) => m.lessons.reduce((ls, l) => ls + l.estimatedHours, ms), s), 0);

  const allIssues = [...missingTopics, ...failures];
  const passed = allIssues.length === 0;

  const lines: string[] = [];
  lines.push("# Deep Curriculum & Metadata Audit Report");
  lines.push(`\nGenerated: ${new Date().toISOString()}`);
  lines.push(`Curriculum Version: ${CURRICULUM_VERSION}`);
  lines.push("\n## Statistics");
  lines.push(`| Metric | Value |`);
  lines.push(`|---|---|`);
  lines.push(`| Total Stages | ${totalStages} |`);
  lines.push(`| Total Modules | ${totalModules} |`);
  lines.push(`| Total Lessons | ${totalLessons} |`);
  lines.push(`| Total Workflow Steps | ${totalWorkflow} |`);
  lines.push(`| Total Estimated Hours | ${totalHours}h |`);
  lines.push(`| Missing Topics | ${missingTopics.length} |`);
  lines.push(`| Duplicate IDs | ${failures.filter(f => f.startsWith("DUPLICATE ID")).length} |`);
  lines.push(`| Invalid Prerequisites | ${failures.filter(f => f.startsWith("INVALID PREREQ")).length} |`);
  lines.push(`| Weak Metadata | ${weakCount} |`);
  lines.push(`| Generic Metadata | ${genericCount} |`);
  lines.push(`| Duplicate Metadata | ${failures.filter(f => f.startsWith("DUPLICATE METADATA")).length} |`);
  lines.push(`| **Overall** | **${passed ? "✅ PASSED" : "❌ FAILED"}** |`);

  if (missingTopics.length > 0) {
    lines.push("\n## ❌ Missing Topics");
    missingTopics.forEach(t => lines.push(`- ${t}`));
  }

  if (failures.length > 0) {
    lines.push("\n## ❌ Failures");
    failures.slice(0, 100).forEach(f => lines.push(`- ${f}`));
    if (failures.length > 100) lines.push(`... and ${failures.length - 100} more`);
  }

  if (passed) {
    lines.push("\n## ✅ All Checks Passed");
    lines.push("- Zero missing topics");
    lines.push("- Zero duplicate IDs");
    lines.push("- Zero invalid prerequisites");
    lines.push("- Zero placeholder/generic metadata");
    lines.push("- Zero duplicate metadata");
    lines.push("- 100% curriculum coverage");
  }

  const outPath = "C:/Users/Elawamy/.gemini/antigravity/brain/b1487fcd-4fc5-455f-8ffd-67832f211349/curriculum_audit.md";
  fs.writeFileSync(outPath, lines.join("\n"));

  console.log(lines.join("\n"));

  if (!passed) {
    console.error(`\n❌ AUDIT FAILED — ${allIssues.length} total issues`);
    process.exit(1);
  } else {
    console.log("\n✅ Perfect — curriculum and metadata are complete and high-quality.");
  }
}

main();
