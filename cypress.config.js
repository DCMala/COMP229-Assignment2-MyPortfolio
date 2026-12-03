import { defineConfig } from 'cypress';
export default defineConfig({
  video: true,
  videosFolder: 'evidence/videos',
  screenshotsFolder: 'evidence/screenshots',
  viewportWidth: 1280,
  viewportHeight: 800,
  e2e: { baseUrl: 'http://127.0.0.1:3000', supportFile: false },
});
