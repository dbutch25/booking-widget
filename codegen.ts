import type { CodegenConfig } from '@graphql-codegen/cli'
import { getBlvdClientEndpoint, getClientToken } from './src/lib/urql/_helpers'

// These are only needed on the local envs, `codegen.ts` will never
// run during any pipelines or build/deploy process.
const API_KEY = process.env.BLVD_API_KEY ?? ''

const config: CodegenConfig = {
    schema: [
        {
            [getBlvdClientEndpoint() || '']: {
                headers: {
                    Authorization: getClientToken(API_KEY),
                },
            },
        },
    ],
    documents: ['src/**/*.tsx', 'src/**/*.ts', 'src/**/*.graphql'],
    ignoreNoDocuments: true,
    generates: {
        './src/lib/graphql/schema.graphql': {
            plugins: ['schema-ast'],
            config: {
                includeDirectives: true,
            },
        },
        './src/lib/graphql/types.ts': {
            plugins: [
                {
                    add: {
                        content: '/* eslint-disable */',
                    },
                },
                'typescript',
                'typescript-operations',
                'typed-document-node',
            ],
        },
    },
}

export default config
