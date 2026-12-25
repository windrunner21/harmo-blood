const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("harmoBench", {
  firstFrame: () => ipcRenderer.send("harmo:first-frame"),
});
