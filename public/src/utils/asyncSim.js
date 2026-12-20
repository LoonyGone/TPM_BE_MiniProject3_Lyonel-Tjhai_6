export function simulateServerDelay(ms = 600) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}