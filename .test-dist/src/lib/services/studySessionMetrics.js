"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCompletedStudySession = isCompletedStudySession;
exports.getCompletedStudySessions = getCompletedStudySessions;
exports.sumStudyMinutes = sumStudyMinutes;
exports.sumStudyHours = sumStudyHours;
exports.toLocalDateKey = toLocalDateKey;
const studySessionLifecycle_1 = require("@/lib/services/studySessionLifecycle");
function isCompletedStudySession(session) {
    return session.status === "completed";
}
function getCompletedStudySessions(sessions) {
    return (0, studySessionLifecycle_1.dedupeStudySessions)(sessions.filter(isCompletedStudySession));
}
function sumStudyMinutes(sessions) {
    return sessions.reduce((total, session) => total + session.durationMinutes, 0);
}
function sumStudyHours(sessions) {
    return Number((sumStudyMinutes(sessions) / 60).toFixed(1));
}
function toLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
