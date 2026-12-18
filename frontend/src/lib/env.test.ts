import { describe, expect, test } from 'vitest'
import { getBackendUrl } from './env'

describe('getBackendUrl', () => {
  test('uses the local backend in development when BACKEND_URL is not set', () => {
    expect(getBackendUrl({ NODE_ENV: 'development' })).toBe('http://localhost:8080')
  })

  test('uses BACKEND_URL when it is set', () => {
    expect(getBackendUrl({ NODE_ENV: 'production', BACKEND_URL: 'https://api.example.com' })).toBe(
      'https://api.example.com',
    )
  })

  test('removes a trailing slash so paths can be appended safely', () => {
    expect(getBackendUrl({ NODE_ENV: 'production', BACKEND_URL: 'https://api.example.com/' })).toBe(
      'https://api.example.com',
    )
  })

  test('fails in production when BACKEND_URL is missing, naming the variable', () => {
    expect(() => getBackendUrl({ NODE_ENV: 'production' })).toThrow(/BACKEND_URL/)
  })

  test('treats a blank BACKEND_URL as missing', () => {
    expect(() => getBackendUrl({ NODE_ENV: 'production', BACKEND_URL: '  ' })).toThrow(/BACKEND_URL/)
  })
})
