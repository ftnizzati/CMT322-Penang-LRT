// The rules live in features/map/reportRules.ts so the server can share them.
// This file keeps the old import path working and adds the hook that loads reports.
export * from "@/features/map/reportRules";
export { useReports } from "@/features/map/useMapData";