// This file suppresses some React warnings that come from third-party libraries
// and are beyond our control to fix directly

// Suppress warnings about defaultProps in memo components
const originalConsoleError = console.error;
console.error = function filterWarnings(msg: any, ...args: any[]) {
  // Check if the warning is about defaultProps in memo components
  if (typeof msg === 'string' && msg.includes('defaultProps will be removed from memo components')) {
    return;
  }
  
  // Pass through any other console errors
  return originalConsoleError(msg, ...args);
};

export {};