"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultRoadmap = void 0;
const roadmapBuilder_1 = require("./roadmapBuilder");
exports.defaultRoadmap = (0, roadmapBuilder_1.buildRoadmap)();
