import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir:'./tests',
  workers:1,
  use:{
    baseURL:'https://frontlab.test/FrontLab/frontlab/',
    browserName:'chromium',
    channel:process.env.FRONTLAB_BROWSER || undefined
  }
});
