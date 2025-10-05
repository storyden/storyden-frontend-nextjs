import { defineConfig } from "orval";

const input = {
  // Generate the OpenAPI client code from the running Docker container. To use
  // this you must first build and spin up the provided Docker image or run a
  // local instance of the Storyden image with:
  //
  // docker run -p 8000:8000 ghcr.io/southclaws/storyden
  //
  // Doing it with the supplied Dockerfile however means you're always using
  // the same version, so if you lock your Dockerfile's top level FROM directive
  // to a specific Storyden version, you'll be generating a matching version.
  //
  target: "http://localhost:8000/api/openapi.json",
  validation: false,
};

const common = {
  mode: "tags" as const,
  clean: true,
  prettier: true,
};

export default defineConfig({
  // We generate two clients here, one for the client side with SWR and another
  // for the server side. The server one is useful if you want to make use of
  // Next.js server side rendering and hydration.
  client: {
    input,
    output: {
      ...common,
      target: "src/api/openapi-client",
      client: "swr",
      schemas: "src/api/openapi-schema",
      override: {
        mutator: {
          path: "./src/api/client.ts",
          name: "fetcher",
        },
      },
    },
  },
  server: {
    input,
    output: {
      ...common,
      target: "src/api/openapi-server",
      schemas: "src/api/openapi-schema",
      client: "fetch",
      override: {
        mutator: {
          path: "./src/api/server.ts",
          name: "fetcher",
        },
      },
    },
  },
});
