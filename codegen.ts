// codegen.ts
import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // If you're on Hasura/Nhost and have an allow-list, see the note below.
  // You can also point to a local schema file instead of an HTTP URL.
  schema: {
    "https://djydeiyrvwppwuxnnben.hasura.us-east-1.nhost.run/v1/graphql": {
      headers: {
        "x-hasura-admin-secret": "TCO!bVIMHT(Tq^_BV%11sRoKYt810*gT",
      }
    }
  },
  documents: ["src/**/*.{ts,tsx,js,jsx,graphql,gql}"],
  generates: {
    // Generates the standard client preset files (gql.ts, graphql.ts, etc.)
    "src/generated/": {
      preset: "client",
      plugins: []
    }
  },
  ignoreNoDocuments: true
};

export default config;