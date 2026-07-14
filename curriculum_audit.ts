import { buildRoadmap } from "./src/features/roadmap/data/roadmapBuilder";
import { curriculumBlueprint } from "./src/features/roadmap/data/curriculum";

interface ExpectedStage {
  title: string;
  modules: string[];
}

const EXPECTED_NEW_STAGES: ExpectedStage[] = [
  {
    title: "Computer Systems",
    modules: [
      "How Computers Work",
      "Binary & Number Systems",
      "Memory Representation",
      "CPU",
      "Stack vs Heap",
      "Process vs Thread",
      "Virtual Memory",
      "File Systems",
      "Compiler vs Interpreter",
      "Concurrency Basics",
      "Operating System Fundamentals",
    ],
  },
  {
    title: "Operating Systems",
    modules: [
      "Processes",
      "Threads",
      "Scheduling",
      "Synchronization",
      "Deadlocks",
      "Memory Management",
      "Paging",
      "IPC",
      "Caching",
    ],
  },
  {
    title: "Networking",
    modules: [
      "OSI Model",
      "TCP/IP",
      "DNS",
      "TLS / SSL",
      "HTTP Deep Dive",
      "HTTP/2",
      "HTTP/3",
      "WebSocket",
      "Server Sent Events",
      "CDN",
      "Reverse Proxy",
      "Load Balancing",
      "Nginx Basics",
    ],
  },
  {
    title: "Databases",
    modules: [
      "Database Fundamentals",
      "Relational Databases",
      "SQL",
      "Joins",
      "Transactions",
      "Indexes",
      "Query Optimization",
      "Normalization",
      "NoSQL",
      "MongoDB",
      "Redis",
      "Caching Patterns",
    ],
  },
  {
    title: "Software Engineering",
    modules: [
      "SDLC",
      "Agile",
      "Scrum",
      "Git Flow",
      "Code Review",
      "Refactoring",
      "Technical Debt",
      "Documentation",
      "Estimation",
      "Software Quality",
    ],
  },
  {
    title: "Design Patterns",
    modules: [
      "Factory",
      "Strategy",
      "Observer",
      "Builder",
      "Singleton",
      "Adapter",
      "Facade",
      "Repository",
      "Command",
      "Dependency Injection",
    ],
  },
  {
    title: "Security",
    modules: [
      "OWASP Top 10",
      "XSS",
      "CSRF",
      "SQL Injection",
      "CSP",
      "CORS Deep Dive",
      "Authentication",
      "Authorization",
      "JWT",
      "OAuth",
      "Password Hashing",
      "Secrets Management",
    ],
  },
  {
    title: "System Design",
    modules: [
      "Scalability",
      "Availability",
      "CAP Theorem",
      "Monolith vs Microservices",
      "Message Queues",
      "Event Driven Architecture",
      "Caching Strategies",
      "Horizontal Scaling",
      "Vertical Scaling",
    ],
  },
  {
    title: "DevOps Basics",
    modules: [
      "Linux Basics",
      "Bash",
      "Docker",
      "Docker Compose",
      "CI/CD",
      "GitHub Actions",
      "Deployment",
      "Environment Variables",
    ],
  },
  {
    title: "Debugging",
    modules: [
      "Chrome DevTools",
      "React DevTools",
      "Memory Profiling",
      "Performance Profiling",
      "Network Debugging",
    ],
  },
  {
    title: "Engineering Skills",
    modules: [
      "Reading Documentation",
      "Reading Source Code",
      "Writing Technical Notes",
      "Writing ADRs",
      "Engineering Trade-offs",
      "Decision Making",
    ],
  },
  {
    title: "Career Preparation",
    modules: [
      "Resume",
      "GitHub",
      "Portfolio",
      "Technical Interviews",
      "Behavioral Interviews",
      "Product Thinking",
      "Freelancing Basics",
    ],
  },
];

function main() {
  const first = buildRoadmap();
  const second = buildRoadmap();
  const issues: string[] = [];

  if (JSON.stringify(first) !== JSON.stringify(second)) {
    issues.push("buildRoadmap() is not deterministic.");
  }

  const allIds = new Set<string>();
  const stageIds = new Set<string>();
  const moduleIds = new Set<string>();
  const lessonIds = new Set<string>();

  for (const stage of first) {
    if (allIds.has(stage.id)) issues.push(`Duplicate stage ID: ${stage.id}`);
    allIds.add(stage.id);
    stageIds.add(stage.id);

    if (!stage.modules.length) issues.push(`Stage has no modules: ${stage.title}`);

    for (const mod of stage.modules) {
      if (allIds.has(mod.id)) issues.push(`Duplicate module ID: ${mod.id}`);
      allIds.add(mod.id);
      moduleIds.add(mod.id);

      if (!mod.lessons.length) issues.push(`Module has no lessons: ${mod.title}`);

      for (const lesson of mod.lessons) {
        if (allIds.has(lesson.id)) issues.push(`Duplicate lesson ID: ${lesson.id}`);
        allIds.add(lesson.id);
        lessonIds.add(lesson.id);

        if (!lesson.metadata) issues.push(`Missing metadata: ${lesson.id}`);
        if (!lesson.workflow || lesson.workflow.length === 0) issues.push(`Missing workflow: ${lesson.id}`);
        if (!lesson.metadata?.resources?.length) issues.push(`Missing resources: ${lesson.id}`);

        const requiredTextFields: Array<keyof NonNullable<typeof lesson.metadata>> = [
          "why",
          "problemSolved",
          "miniProjectDescription",
          "careerImpact",
          "realWorldUsage",
        ];

        for (const field of requiredTextFields) {
          const value = lesson.metadata?.[field];
          if (typeof value !== "string" || value.trim().length < 40) {
            issues.push(`Weak metadata field "${String(field)}" on ${lesson.id}`);
          }
        }

        const requiredArrayFields: Array<keyof NonNullable<typeof lesson.metadata>> = [
          "prerequisites",
          "learningObjectives",
          "expectedOutcomes",
          "commonMistakes",
          "interviewQuestions",
          "reviewQuestions",
          "exerciseChecklist",
          "masteryChecklist",
        ];

        for (const field of requiredArrayFields) {
          const value = lesson.metadata?.[field];
          if (!Array.isArray(value) || value.length === 0) {
            issues.push(`Missing metadata array "${String(field)}" on ${lesson.id}`);
          }
        }
      }
    }
  }

  for (const stage of first) {
    for (const prereq of stage.prerequisites) {
      if (!stageIds.has(prereq)) issues.push(`Orphan stage prerequisite on ${stage.id}: ${prereq}`);
    }
    for (const mod of stage.modules) {
      for (const prereq of mod.prerequisites) {
        if (!allIds.has(prereq)) issues.push(`Orphan module prerequisite on ${mod.id}: ${prereq}`);
      }
      for (const lesson of mod.lessons) {
        for (const prereq of lesson.prerequisites) {
          if (!allIds.has(prereq)) issues.push(`Orphan lesson prerequisite on ${lesson.id}: ${prereq}`);
        }
      }
    }
  }

  for (const expected of EXPECTED_NEW_STAGES) {
    const stage = first.find((item) => item.track === "frontend" && item.title === expected.title);
    if (!stage) {
      issues.push(`Missing expected stage: ${expected.title}`);
      continue;
    }

    const moduleTitles = stage.modules.map((mod) => mod.title);
    for (const moduleTitle of expected.modules) {
      if (!moduleTitles.includes(moduleTitle)) {
        issues.push(`Missing expected module "${moduleTitle}" in stage "${expected.title}"`);
      }
    }
  }

  if (issues.length > 0) {
    console.error("Curriculum audit failed.");
    for (const issue of issues) {
      console.error(`- ${issue}`);
    }
    process.exit(1);
  }

  console.log("Curriculum audit passed.");
  console.log(`- Curriculum version: ${curriculumBlueprint.version}`);
  console.log(`- Stages: ${first.length}`);
  console.log(`- Modules: ${first.reduce((sum, stage) => sum + stage.modules.length, 0)}`);
  console.log(`- Lessons: ${lessonIds.size}`);
  console.log("- No duplicate IDs");
  console.log("- No orphan prerequisites");
  console.log("- 100% metadata coverage");
  console.log("- 100% workflow coverage");
  console.log("- Deterministic generation");
}

main();
