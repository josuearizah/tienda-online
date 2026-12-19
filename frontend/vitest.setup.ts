import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
// Adds DOM matchers such as toBeInTheDocument() to Vitest's expect.
import '@testing-library/jest-dom/vitest'

// Unmount whatever each test rendered, so tests never see elements left by a previous one.
afterEach(() => {
  cleanup()
})
