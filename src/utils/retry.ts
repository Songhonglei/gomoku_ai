/**
 * Network retry utility for handling network errors
 */

export interface RetryOptions {
  maxRetries?: number
  retryDelay?: number
  shouldRetry?: (error: unknown) => boolean
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  retryDelay: 1000,
  shouldRetry: (error: unknown) => {
    // Retry on network errors
    const message = (error as { message?: string })?.message?.toLowerCase() || ''
    return (
      message.includes('network') ||
      message.includes('fetch') ||
      message.includes('connection') ||
      message.includes('timeout')
    )
  },
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  let lastError: unknown

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      // Don't retry if it's the last attempt
      if (attempt === opts.maxRetries) {
        break
      }

      // Check if we should retry this error
      if (!opts.shouldRetry(error)) {
        throw error
      }

      // Wait before retrying with exponential backoff
      const delay = opts.retryDelay * Math.pow(2, attempt)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  throw lastError
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  const message = (error as { message?: string })?.message?.toLowerCase() || ''
  return (
    message.includes('network') ||
    message.includes('fetch') ||
    message.includes('connection') ||
    message.includes('timeout') ||
    message.includes('failed to fetch')
  )
}
