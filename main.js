const { app, BrowserWindow, screen, ipcMain } = require('electron')

app.whenReady().then(() => {
  const display = screen.getPrimaryDisplay()
  const { width } = display.workArea
  const winWidth = 400
  const winHeight = 200

  const paddingTop = 20
  const paddingRight = 20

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
  })


  win.setBounds({
    x: width - winWidth - paddingRight,
    y: paddingTop,
    width: winWidth,
    height: winHeight
  })

  win.loadFile('index.html')

  win.webContents.openDevTools({ mode: "detach" })

  ipcMain.on('resize-window', (event, newHeight) => {
    const bounds = win.getBounds()
    win.setBounds({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: newHeight
    })
  })
})