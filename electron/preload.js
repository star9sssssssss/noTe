const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  apiPort: 3456,
  getApiBaseUrl: () => 'http://localhost:3456',
});
