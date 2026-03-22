const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

function getSitePath(fileName) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "site", fileName);
  }

  return path.join(__dirname, "..", fileName);
}

function getIconPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "icon.ico");
  }

  return path.join(__dirname, "build", "icon.ico");
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 1080,
    minHeight: 720,
    backgroundColor: "#120c0a",
    autoHideMenuBar: true,
    title: "No Signal Run",
    icon: getIconPath(),
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    },
    show: false
  });

  win.loadFile(getSitePath("index.html"));

  win.once("ready-to-show", function () {
    win.show();
  });

  win.webContents.setWindowOpenHandler(function (details) {
    if (isExternalUrl(details.url)) {
      shell.openExternal(details.url);
      return { action: "deny" };
    }

    return { action: "allow" };
  });

  win.webContents.on("will-navigate", function (event, url) {
    if (isExternalUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
}

app.whenReady().then(function () {
  createWindow();

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
