import * as auth from "./infrastructure/auth.js";
import * as backgroundStorage from "./infrastructure/backgroundStorage.js";
import { spotifyFetch } from "./infrastructure/spotifyClient.js";
import { createBackground } from "./application/background.js";
import { createCatalog } from "./application/catalog.js";
import { startController } from "./presentation/controller.js";

startController({
  auth,
  catalog: createCatalog(spotifyFetch),
  background: createBackground(backgroundStorage),
});
