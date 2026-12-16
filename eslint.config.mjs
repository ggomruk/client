import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
 
const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
  {
    rules: {
      // React Compiler advisory. Our pages fetch on mount and set a loading
      // flag inside the effect, which this rule flags; keep it visible as a
      // warning instead of failing lint.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
 
export default eslintConfig