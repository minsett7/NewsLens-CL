interface HealthResponse {
  status: 'ready'
  model: string
  model_version: string
}

interface ModelUnavailableResponse {
  error: { code: 'MODEL_UNAVAILABLE'; message: string }
}

export async function fetchHealth(signal: AbortSignal): Promise<HealthResponse | ModelUnavailableResponse> {
  const response = await fetch('/api/health', { signal })
  const data: Partial<HealthResponse & ModelUnavailableResponse> | null = await response.json()

  if (
    response.ok &&
    data?.status === 'ready' &&
    typeof data.model === 'string' &&
    typeof data.model_version === 'string'
  ) {
    return { status: data.status, model: data.model, model_version: data.model_version }
  }

  if (
    response.status === 503 &&
    data?.error?.code === 'MODEL_UNAVAILABLE' &&
    typeof data.error.message === 'string'
  ) {
    return { error: data.error }
  }

  throw new Error('Unexpected health response')
}
