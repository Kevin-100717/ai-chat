const { contextBridge,ipcRenderer } = require("electron")
const { GetChatList, GetChatData, saveChatData, createNewChat } = require("./chatData")
contextBridge.exposeInMainWorld(
    'electron',{
        GetChatList:()=>GetChatList(),
        GetChatData:(f)=>GetChatData(f),
        saveChatData:(file,data)=>saveChatData(file,data),
        createNewChat:()=>createNewChat()
    }
)