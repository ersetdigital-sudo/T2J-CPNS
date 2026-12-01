// Registers the `@/` alias resolve hook for Node ESM test runs.
import { register } from "node:module";
import { pathToFileURL } from "node:url";

register("./alias-loader.mjs", pathToFileURL("./scripts/"));