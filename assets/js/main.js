import { APP_CONFIG } from "./config/appConfig.js";
import { JsonSongRepository } from "./data/JsonSongRepository.js";
import { ApiSongRepository } from "./data/ApiSongRepository.js";
import { LibraryState } from "./state/LibraryState.js";
import { getElements } from "./ui/dom.js";
import { SongListView } from "./ui/SongListView.js";
import { SongReaderView } from "./ui/SongReaderView.js";
import { LibraryController } from "./app/LibraryController.js";

function createRepository() {
  // Repository selection is the only place the UI needs to know the data source.
  if (APP_CONFIG.dataSource === "api") return new ApiSongRepository(APP_CONFIG.apiBaseUrl);
  return new JsonSongRepository(APP_CONFIG.jsonDataUrl);
}

function bootstrap() {
  const elements = getElements();
  const repository = createRepository();
  const state = new LibraryState();
  const listView = new SongListView(elements, songId => controller.selectSong(songId));
  const readerView = new SongReaderView(elements);
  const controller = new LibraryController({
    repository, state, listView, readerView, elements, config: APP_CONFIG
  });
  controller.start();
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    bootstrap();
  } catch (error) {
    console.error("[Library] Application bootstrap failed:", error);
  }
});
