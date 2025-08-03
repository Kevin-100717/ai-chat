const fs = require("fs")
function InitChatData(){
    if(!fs.existsSync("./chatData/index.json")){
        console.log("create new")
        try{
            console.log("remove history")
            fs.rmdirSync("./chatData")
        }catch(e){
            console.log(e)
            console.log("no history")
        }
        console.log("create new")
        fs.mkdirSync("./chatData")
        fs.writeFileSync("./chatData/index.json",JSON.stringify({
            chats:[{
                name:"新的聊天",
                file:"./chatData/chat000.dat",
                date:(new Date().getMonth()+1)+"/"+new Date().getDate()
            }]
        }))
        fs.writeFileSync("./chatData/chat000.dat",JSON.stringify([
            {
                "role": "system",
                "content": ""
            },
            {
                role:"assistant",
                content:"我能为你做些什么"
            }
        ]))
    }
}
function GetChatList(){
    return JSON.parse(fs.readFileSync("./chatData/index.json"))
}
function GetChatData(file){
    return JSON.parse(fs.readFileSync(file))
}
function saveChatData(file,data){
    fs.writeFileSync(file,data)
}
function createNewChat(){
    var d = GetChatData("./chatData/index.json")
    const fn = "./chatData/chat"+new Date().getTime()+".dat"
    const dat = {
        name:"新的聊天"+new Date().getTime(),
        file:fn,
        date:(new Date().getMonth()+1)+"/"+new Date().getDate()
    }
    d.chats.push(dat)
    saveChatData("./chatData/index.json",JSON.stringify(d))
    fs.writeFileSync(fn,JSON.stringify([
        {
            "role": "system",
            "content": ""
        },
        {
            role:"assistant",
            content:"我能为你做些什么"
        }
    ]))
    return dat
}
module.exports = {
    InitChatData:InitChatData,
    GetChatList:GetChatList,
    GetChatData:GetChatData,
    saveChatData:saveChatData,
    createNewChat:createNewChat
}