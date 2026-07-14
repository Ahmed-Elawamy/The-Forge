import { defaultRoadmap } from "./src/features/roadmap/data/defaultRoadmap";
import * as fs from "fs";

function auditCurriculum() {
  const stats = {
    totalTracks: 0,
    totalStages: 0,
    totalModules: 0,
    totalLessons: 0,
    totalWorkflowSteps: 0,
    totalEstimatedHours: 0,
    tracks: {} as Record<string, any>
  };

  const tracks = new Set(defaultRoadmap.map(s => s.track));
  stats.totalTracks = tracks.size;
  stats.totalStages = defaultRoadmap.length;

  for (const stage of defaultRoadmap) {
    if (!stats.tracks[stage.track]) {
      stats.tracks[stage.track] = { stages: 0, modules: 0, lessons: 0, hours: 0, missingOutcomes: 0 };
    }
    stats.tracks[stage.track].stages++;
    stats.totalModules += stage.modules.length;
    stats.tracks[stage.track].modules += stage.modules.length;

    for (const mod of stage.modules) {
      stats.totalLessons += mod.lessons.length;
      stats.tracks[stage.track].lessons += mod.lessons.length;
      
      for (const lesson of mod.lessons) {
        stats.totalWorkflowSteps += lesson.workflow.length;
        stats.totalEstimatedHours += lesson.estimatedHours;
        stats.tracks[stage.track].hours += lesson.estimatedHours;
        
        if (!lesson.expectedOutcomes || lesson.expectedOutcomes.length === 0) {
          stats.tracks[stage.track].missingOutcomes++;
        }
      }
    }
  }

  const markdownParts = [];
  markdownParts.push("# Curriculum Audit Report\n");
  markdownParts.push("## Overall Statistics\n");
  markdownParts.push("- **Total Tracks:** " + stats.totalTracks);
  markdownParts.push("- **Total Stages:** " + stats.totalStages);
  markdownParts.push("- **Total Modules:** " + stats.totalModules);
  markdownParts.push("- **Total Lessons:** " + stats.totalLessons);
  markdownParts.push("- **Total Workflow Steps:** " + stats.totalWorkflowSteps);
  markdownParts.push("- **Total Estimated Hours:** " + stats.totalEstimatedHours + "h\n");
  markdownParts.push("## Track Breakdown\n");

  for (const [track, tStat] of Object.entries(stats.tracks)) {
    markdownParts.push("### " + track);
    markdownParts.push("- Stages: " + tStat.stages);
    markdownParts.push("- Modules: " + tStat.modules);
    markdownParts.push("- Lessons: " + tStat.lessons);
    markdownParts.push("- Estimated Hours: " + tStat.hours + "h");
    markdownParts.push("- Missing Outcomes: " + tStat.missingOutcomes + "\n");
  }

  fs.writeFileSync("C:/Users/Elawamy/.gemini/antigravity/brain/b1487fcd-4fc5-455f-8ffd-67832f211349/curriculum_audit.md", markdownParts.join("\n"));
  console.log("Audit complete");
}

auditCurriculum();
