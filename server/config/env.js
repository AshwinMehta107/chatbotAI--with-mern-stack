import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

// Use the project-level configuration regardless of the current working directory.
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true })
