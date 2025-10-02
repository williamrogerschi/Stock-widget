const { app, BrowserWindow, screen } = require('electron');

app.whenReady().then(() => {
  const display = screen.getPrimaryDisplay();
  const { width } = display.workArea; // width of the usable screen
  const winWidth = 325; // your window width
  const winHeight = 100; // your window height

  const paddingTop = 20;
  const paddingRight = 20;

  const win = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    minWidth: 200,
    minHeight: 80,
    frame: false,
    transparent: true,
    resizable: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // Position top-right
  win.setBounds({
    x: width - winWidth - paddingRight,
    y: paddingTop,
    width: winWidth,
    height: winHeight
  });

  win.loadFile('index.html');

  //  win.webContents.openDevTools({ mode: "detach" });
});