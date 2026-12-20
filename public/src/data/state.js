export let totalRevenue = 0;
export const logs = [];

export function addEntry(logText, fee) {
  logs.push(logText);
  totalRevenue += fee;
}