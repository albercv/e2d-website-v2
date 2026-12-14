import '@testing-library/jest-dom'

// jest-environment-jsdom no expone TextDecoder/TextEncoder como globals (a
// diferencia de Node), y `image-size` (usado por lib/blog/media-dimensions.ts)
// los usa a nivel de módulo. Sin este polyfill, cualquier test que ejercite
// getCompiledPost bajo jsdom revienta con "TextDecoder is not defined" al
// importar image-size, aunque el código nunca llegue a leer un fichero real.
if (typeof global.TextDecoder === 'undefined' || typeof global.TextEncoder === 'undefined') {
  const { TextDecoder, TextEncoder } = require('util')
  global.TextDecoder = global.TextDecoder || TextDecoder
  global.TextEncoder = global.TextEncoder || TextEncoder
}

// Nota histórica: hasta 2026-05-09 este fichero hacía `delete process.env.BLOG_POSTS_DIR`
// para mitigar BUG-13 (el `.env` inyectaba el path de producción y los tests
// sobreescribían CONTENT_ROOT pero no BLOG_POSTS_DIR). Ese workaround ya no es
// necesario: `jest.global-setup.js` + `jest.setup-env.js` dejan
// BLOG_POSTS_DIR/CONTENT_ROOT/OAUTH_DB_DIR/MEDIA_UPLOADS_ROOT apuntando a un
// tmpdir efímero por run, así que la variable siempre es segura. Borrarla
// AHORA rompe los tests que sí dependen de su valor.

// next-mdx-remote/serialize y sus deps (@mdx-js/*) son ESM puro. Bajo Jest CJS
// el import explota con "Unexpected token 'export'". Devolvemos el input tal cual
// como compiledSource: los tests de getCompiledPost validan que expandMarkers se
// ejecutó antes de serialize (es decir, que los marcadores ya están resueltos),
// no que el MDX compile a JS. Si algún test futuro necesita el bundle real,
// puede hacer jest.unmock('next-mdx-remote/serialize') localmente.
jest.mock('next-mdx-remote/serialize', () => ({
  serialize: (source) => Promise.resolve({ compiledSource: source, frontmatter: {}, scope: {} }),
}))

// remark-gfm es ESM puro por el mismo motivo y getCompiledPost lo importa junto a
// serialize. Con serialize mockeado el plugin nunca se ejecuta, basta un stub.
jest.mock('remark-gfm', () => ({ __esModule: true, default: () => {} }))

jest.mock('next-intl', () => ({
  useLocale: () => 'es',
  useTranslations: () => (key) => key,
  useFormatter: () => ({
    dateTime: (value) => String(value),
    number: (value) => String(value),
    relativeTime: (value) => String(value),
    list: (value) => String(value),
  }),
  NextIntlClientProvider: ({ children }) => children,
}))

// Mock IntersectionObserver
if (typeof global !== 'undefined' && typeof global.IntersectionObserver === 'undefined') {
  global.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    unobserve() {}
  }
}

// Mock ResizeObserver
if (typeof global !== 'undefined' && typeof global.ResizeObserver === 'undefined') {
  global.ResizeObserver = class ResizeObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    unobserve() {}
  }
}

// Mock matchMedia
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(), // deprecated
      removeListener: jest.fn(), // deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  })
}

// Mock WebGL context
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = jest.fn((contextType) => {
    if (contextType === 'webgl' || contextType === 'webgl2') {
      return {
        canvas: {},
        drawingBufferWidth: 300,
        drawingBufferHeight: 150,
        getExtension: jest.fn(),
        getParameter: jest.fn(),
        getShaderPrecisionFormat: jest.fn(() => ({
          precision: 1,
          rangeMin: 1,
          rangeMax: 1,
        })),
      }
    }
    return null
  })
}

// Mock requestAnimationFrame
if (typeof global !== 'undefined') {
  global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 16))
  global.cancelAnimationFrame = jest.fn(id => clearTimeout(id))
}

// Mock performance
if (typeof global !== 'undefined') {
  global.performance = {
    ...global.performance,
    now: jest.fn(() => Date.now()),
  }
}

// Suppress console warnings for tests
const originalWarn = console.warn
console.warn = (...args) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('Warning: ReactDOM.render is deprecated') ||
     args[0].includes('Warning: componentWillReceiveProps has been renamed'))
  ) {
    return
  }
  originalWarn.call(console, ...args)
}
