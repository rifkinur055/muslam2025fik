/**
 * Console Override for Museum App
 * Suppresses noisy API error messages during development
 */

// Store original console methods
const originalError = console.error;
const originalWarn = console.warn;

// List of error patterns to suppress
const suppressPatterns = [
  'Failed to fetch',
  'TypeError: Failed to fetch',
  'NetworkError',
  'API call failed for',
  'fetch failed'
];

// Check if error should be suppressed
function shouldSuppress(message: string): boolean {
  return suppressPatterns.some(pattern => 
    message.toLowerCase().includes(pattern.toLowerCase())
  );
}

// Override console.error to filter out network errors
console.error = (...args: any[]) => {
  const message = args.join(' ');
  if (!shouldSuppress(message)) {
    originalError.apply(console, args);
  }
};

// Override console.warn to filter out network warnings
console.warn = (...args: any[]) => {
  const message = args.join(' ');
  if (!shouldSuppress(message)) {
    originalWarn.apply(console, args);
  }
};

// Log that console filter is active
console.log('🔇 Console filter active - API network errors suppressed');

export {};
