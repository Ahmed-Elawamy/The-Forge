"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useStoredData = useStoredData;
const react_1 = require("react");
function useStoredData(load, fallback) {
    const [data, setData] = (0, react_1.useState)(fallback);
    const [isHydrated, setIsHydrated] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        let cancelled = false;
        load().then((stored) => {
            if (!cancelled) {
                setData(stored);
                setIsHydrated(true);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [load]);
    return { data, setData, isHydrated };
}
