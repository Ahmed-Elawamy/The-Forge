/**
 * LAYER 4: defaultRoadmap.ts
 *
 * The entry point for the entire curriculum.
 * This file's only responsibility is to call buildRoadmap()
 * and export the result.
 *
 * No curriculum data lives here.
 * No metadata lives here.
 * No generation logic lives here.
 */

import { buildRoadmap } from "./roadmapBuilder";
import type { Stage } from "@/types/shared";

export const defaultRoadmap: Stage[] = buildRoadmap();
