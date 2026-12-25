const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");

const benchExit = process.env.HARMO_BENCH_EXIT === "1";

function createWindow() {
  const win = new BrowserWindow({
    width: 1240,
    height: 800,
    minWidth: 960,
    minHeight: 580,
    backgroundColor: "#0F1216",
    title: "Linear — Electron Benchmark Twin",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, "index.html"));
}

if (benchExit) {
  ipcMain.once("harmo:first-frame", () => {
    app.exit(0);
  });
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
