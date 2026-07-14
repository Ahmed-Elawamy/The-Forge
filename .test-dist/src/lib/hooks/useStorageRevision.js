"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useStorageRevision = useStorageRevision;
const react_1 = require("react");
const appEvents_1 = require("@/lib/services/appEvents");
function useStorageRevision(keys = []) {
    const [revision, setRevision] = (0, react_1.useState)(0);
    (0, react_1.useEffect)(() => {
        const normalized = keys.length > 0 ? new Set(keys) : null;
        return (0, appEvents_1.subscribeStorageChanged)(({ key }) => {
            if (normalized && !normalized.has(key))
                return;
            setRevision((value) => value + 1);
        });
    }, [keys.join("|")]);
    return revision;
}
