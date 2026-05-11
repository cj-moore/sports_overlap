const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  claudeQuery: (apiKey, prompt) =>
    ipcRenderer.invoke('claude-query', { apiKey, prompt }),
  platform: process.platform,
});
