import { config } from 'dotenv'
import fs from 'fs'
import path from 'path'

// Check if .env.local exists before loading it
const envFilePath = path.resolve(__dirname, '.env.local')
if (fs.existsSync(envFilePath)) {
    config({ path: envFilePath })
}

class ResizeObserver {
    observe() {} // NOSONAR
    unobserve() {} // NOSONAR
    disconnect() {} // NOSONAR
}

global.ResizeObserver = ResizeObserver
