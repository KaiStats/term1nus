import * as Sentry from "@sentry/react";

export const timedFetch = async (name, fn) => {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;
    if (duration > 2000) {
      Sentry.captureMessage(`Slow: ${name} took ${Math.round(duration)}ms`, "warning");
    }
    return result;
  } catch (err) {
    Sentry.captureException(err, { tags: { api_call: name } });
    throw err;
  }
};