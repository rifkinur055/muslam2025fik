# 🔇 Console Error Suppression Guide

## Overview

This app uses a smart console filter to suppress noisy network errors during development when the Supabase API is not available.

## How It Works

### 1. Console Filter (`/utils/consoleFilter.ts`)

The console filter intercepts all `console.error()` and `console.warn()` calls and filters out network-related errors:

```typescript
const suppressPatterns = [
  'Failed to fetch',
  'TypeError: Failed to fetch',
  'NetworkError',
  'API call failed for',
  'fetch failed'
];
```

### 2. Automatic Activation

The filter is automatically imported in `/App.tsx`:

```typescript
import './utils/consoleFilter'; // Suppress noisy API errors
```

This ensures it's active from the moment the app starts.

## What Gets Suppressed

✅ **SUPPRESSED** (won't show in console):
- `TypeError: Failed to fetch`
- `API call failed for /categories`
- `NetworkError when attempting to fetch resource`
- Any console message containing the suppression patterns

❌ **NOT SUPPRESSED** (will show in console):
- Your own custom error messages
- React errors
- Component errors
- Business logic errors
- Any error that doesn't match suppression patterns

## How to Add More Patterns

Edit `/utils/consoleFilter.ts` and add to the `suppressPatterns` array:

```typescript
const suppressPatterns = [
  'Failed to fetch',
  'TypeError: Failed to fetch',
  'NetworkError',
  'API call failed for',
  'fetch failed',
  // Add your pattern here:
  'Your custom error pattern'
];
```

## How to Disable

If you need to see all errors during debugging, comment out the import in `/App.tsx`:

```typescript
// import './utils/consoleFilter'; // Suppress noisy API errors
```

## Current Console Output

### Clean Console (With Filter):
```
🔧 API configured for Museum Lambung Mangkurat
🔇 Console filter active - API network errors suppressed
ℹ️ Using local/default data (API not available)
```

### Without Filter (Noisy):
```
=== API CONFIGURATION ===
Project ID: ytypkebtisdjubfnbysy
API Base URL: https://...
Public Anon Key (first 20 chars): ...
API call failed for /materials: TypeError: Failed to fetch
API call failed for /categories: TypeError: Failed to fetch
API call failed for /museum-info: TypeError: Failed to fetch
API call failed for /collections: TypeError: Failed to fetch
API call failed for /comments: TypeError: Failed to fetch
API call failed for /visitors: TypeError: Failed to fetch
API call failed for /notifications: TypeError: Failed to fetch
```

## Best Practices

1. **Keep suppression patterns specific** - Don't suppress too broadly
2. **Document suppressed errors** - Comment why an error is suppressed
3. **Test without filter** - Occasionally disable to check for real issues
4. **Remove in production** - Consider removing the filter in production builds

## When to Use This Pattern

✅ **Good Use Cases:**
- API endpoints not yet deployed
- Development with intermittent network
- Known network errors that are handled gracefully
- Noisy third-party library errors

❌ **Bad Use Cases:**
- Hiding bugs in your code
- Suppressing all errors
- Production debugging
- When you need full error visibility

## Troubleshooting

### Q: I need to debug an API error but it's being suppressed

**A:** Temporarily comment out the import in `/App.tsx`:
```typescript
// import './utils/consoleFilter';
```

### Q: A legitimate error is being suppressed

**A:** Make your error message more specific so it doesn't match the suppression patterns, or remove that pattern from the filter.

### Q: The filter isn't working

**A:** Check that:
1. The import is present in `/App.tsx`
2. The file `/utils/consoleFilter.ts` exists
3. The suppression patterns match your error messages
4. You're looking at the correct browser console tab

## Related Files

- `/utils/consoleFilter.ts` - Console filter implementation
- `/App.tsx` - Filter activation
- `/utils/supabase/api.tsx` - API error handling
- `/global.d.ts` - TypeScript type definitions

## Performance Impact

The console filter has **minimal performance impact**:
- Only runs on console.error/warn calls
- Simple string matching
- No network overhead
- No rendering impact

---

**Remember:** This is a development convenience tool. The app handles API errors gracefully at the code level regardless of console output! 🎯
