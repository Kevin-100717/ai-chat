const { app, BrowserWindow } = require('electron')
const path = require('path')
const { join } = require('path')
const { InitChatData } = require('./chatData')

const createWindow = () => {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            webSecurity: false,
            nodeIntegration:false,
            contextIsolation:true,
            sandbox:false,
            preload:path.join(__dirname,'preload.js')
        }
    })

    const env = app.isPackaged ? 'production' : 'development'
    const indexHtml = {
        development: 'http://localhost:5173', // 开发环境
        production: join(__dirname, '../dist/index.html') // 生产环境
    }
    win.loadURL(indexHtml[env])
    win.setMenuBarVisibility(false)
    // win.loadFile('index.html')
 
}
app.whenReady().then(async () => {
    InitChatData()
    createWindow()
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
})