<script setup>
import { UserFilled } from '@element-plus/icons-vue'
</script>
<template>
    <div id="content">
        <div id="chat-text-list">
            <div class="chat-text-line" v-for="chat in chatData.filter(item=>item.role != 'system')">
                <el-avatar :icon="UserFilled"/>
                <span class="chat-char-name">{{ chat.role }}</span>
                <div class="chat-char-content" :class="{'c-user':chat.role=='user','c-robot':chat.role=='assistant'}" v-html="initPage(prepareContent(chat.content))"></div>
            </div>
        </div>
        <div id="chat-input">
            <div id="chat-tool">
                <el-icon class="tool-btn" size="25px" @click="openImage"><Picture /></el-icon>
                <div id="fileList" @click="openFileFrame">已上传{{ uploadFile }}个文件</div>
                <div id="fileFrame" ref="file_frame" class="inactive">
                    <p class="fileItem" v-for="img in imageFiles">{{ img.name }}<span class="delete" @click="deleteImageFile(img.id)">✖</span></p>
                </div>
                <!-- <el-switch
                    v-model="network"
                    inline-prompt
                    active-text="联网搜索-开"
                    inactive-text="联网搜索-关"
                    style="position: absolute;right: 50px;"
                /> -->
                <el-button id="send" @click="send"><el-icon><Position /></el-icon></el-button>
                <el-button id="setting" @click="dialogOpen=true"><el-icon><Setting /></el-icon></el-button>
            </div>
            <textarea id="chat-text" v-model="sendText"></textarea>
        </div>
    </div>
    <el-dialog v-model="dialogOpen" title="设置">
        <el-form :model="form">
            <el-form-item label="系统提示词">
                <el-input
                    v-model="form.system_prompt"
                    type="textarea"
                    resize="none"
                ></el-input>
            </el-form-item>
            <el-form-item label="标题">
                <el-input
                v-model="form.title"
                ></el-input>
            </el-form-item>
        </el-form>
    </el-dialog>
</template>
<script>
import { ElMessage } from 'element-plus'
import mdi from '../utils/markdown';
import katex from "katex"
export default {
    props:{
        cData:[],
        file:""
    },
    data(){
        return {
            chatData:[
                {
                    "role": "system",
                    "content": ""
                },
                {
                    role:"assistant",
                    content:"我能为你做些什么"
                }
            ],
            sendText:"",
            recvText:"",
            renderData:"",
            uploadFile:0,
            images:[],
            imageFiles:[],
            frameOpen:false,
            dialogOpen:false,
            form:{
                system_prompt:"",
                title:""
            }
            // network:false
        }
    },
    methods:{
        async send(){
            console.log(this.sendText)
            var patt = /^\s*$/
            if(patt.test(this.sendText)){
                ElMessage({
                    message: '不可发送空白信息',
                    type: 'warning',
                })
                return;
            }
            var sendContent = {
                role:"user",
                content:[
                    {
                        "type":"text",
                        "text":this.sendText
                    }
                ]
            }
            if(this.images.length != 0){
                this.images.forEach(item=>{
                    sendContent.content.push({
                        "type":"image_url",
                        "image_url":{
                            "url":item.image_url.url
                        }
                    })
                })
            }
            var respContent = {
                role:"assistant",
                content:"响应中..."
            }
            this.chatData.push(sendContent);
            if(!patt.test(this.form.system_prompt)){
                this.chatData[0].content = this.form.system_prompt
            }
            const requestBody = {
                "model":"gpt-4o",
                "stream":true,
                "provider": "PollinationsAI",
                "messages":this.chatData
            }
            console.log(requestBody);
            this.chatData.push(respContent);
            const response = await fetch("http://localhost:1337/v1/chat/completions",{
                method:"POST",
                headers: {
                "Content-Type": "application/json",
                },
                body:JSON.stringify(requestBody)
            })
            if(!response.body){
                ElMessage({
                    message: '请求失败',
                    type: 'warning',
                })
                return;
            }
            const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
            this.recvText = ""
            while(true){
                var { value,done } = await reader.read()
                if(done) {
                    if(this.cData.length > 0){
                        window.electron.saveChatData(this.file,JSON.stringify(this.chatData))
                    }
                    break
                };
                value = value?.replace("undefined","")
                this.recvText += value?.replace("undefined","");
                this.parseResponse(this.recvText)
                console.clear()
                console.log(this.renderData)
            }
            this.sendText = ""
            this.uploadFile = 0;
            this.images = []
            this.imageFiles = []
        },
        parseResponse(data){
            var lines = data.split("\n")
            this.renderData = ""
            lines.forEach(line => {
                var s = line.split("data: ")[1]
                try{
                    var linejs = JSON.parse(s)
                    this.renderData += linejs.choices[0].delta.content
                }catch(e){
                    console.log(e)
                }
            });
            this.chatData[this.chatData.length-1].content = this.renderData
        },
        initPage(item){
            return mdi.render(this.preprocessMarkdown(item));// 将文章内容片段组合并渲染
        },
        preprocessMarkdown(markdownText) {
            const inlineMathRegex = /\$([^\$]+?)\$/g;
            markdownText = markdownText.replace(inlineMathRegex, (match, tex) => {
                try {
                return katex.renderToString(tex, {
                    throwOnError: true,
                    displayMode: false,
                    globalGroup: true,  // or use \global\let
                    macros:{
                    "\\RR": "\\mathbb{R}",
                    },
                    output:'html',
                });
                } catch (e) {
                return `<span class="error">Error rendering math: ${e.message}</span>`;
                }
            });
            // 使用正则表达式匹配块级LaTeX数学公式
            const blockMathRegex = /\$\$([\s\S]*?)\$\$/g;
            markdownText = markdownText.replace(blockMathRegex, (match, tex) => {
                try {
                return '<div class="math-block">' + katex.renderToString(tex, {
                    throwOnError: true,
                    displayMode: false,
                }) + '</div>';
                } catch (e) {
                return `<div class="math-block error">Error rendering math: ${e.message}</div>`;
                }
            });
        
            return markdownText;
        },
        prepareContent(content){
            try{
                var text = ""
                content.forEach(line=>{
                    if(line.type == "text"){
                        text += line.text
                    }else if(line.type == "image_url"){
                        text += "<br><br><img src='"+line["image_url"]["url"]+"'"+" width='600px' style='padding:3px'><br>"
                    }
                })
                return text
            }catch(e){
                return content
            }
        },
        async openImage(){
            try {
                const [fileHandle] = await window.showOpenFilePicker({
                    types:[
                        {
                            description:"Image",
                            accept:{
                                'image/*':['.png','.jpg']
                            }
                        }
                    ],
                    execuldeAcceptAllOption:true,
                    multipe:false
                })
                const file = await fileHandle.getFile();
                console.log(file)
                const reader = new FileReader()
                reader.onload = (e) => {
                    const base64 = e.target.result
                    const d = new Date().getTime()
                    const data = {
                        "type": "image_url",
                        "id":d,
                        "image_url":{
                            "url": base64
                        }
                    }
                    this.images.push(data)
                    this.imageFiles.push({
                        name:file.name,
                        id:d
                    })
                    this.uploadFile++;
                }
                reader.readAsDataURL(file)
            }catch(e){
                console.log(e)
            }
        },
        openFileFrame(){
            this.frameOpen = !this.frameOpen
            if(this.frameOpen){
                this.$refs.file_frame.className = "active"
            }else{
                this.$refs.file_frame.className = "inactive"
            }
        },
        deleteImageFile(id){
            for(var i=0;i<this.images.length;i++){
                if(this.imageFiles[i].id == id){
                    console.log("delete")
                    this.imageFiles = this.imageFiles.filter((_, index) => index !== i)
                    this.images = this.images.filter((_,index)=> index !== i)
                    this.uploadFile--;
                }
            }
        }
    },
    mounted(){
        if(this.cData.length > 0){
            console.log("get data -> ",this.cData)
            this.chatData = this.cData
        }else{
            console.log("not found data use default")
        }
    }
}
</script>
<style scoped>
#content{
    width: 100%;
    height: 100%;
}
#chat-input{
    position: absolute;
    top: calc( 75% - 10px );
    border:1px solid #ddd;
    width: calc( 100% - 15px*2 );
    height: 25%;
    background-color: white;
}
#chat-tool{
    width: 100%;
    height: 30px;
}
.tool-btn{
    padding: 2px;
    transition: background-color 0.2s;
}
.tool-btn:hover{
    background-color: #ddd;
}
#chat-text{
    width: calc( 100% - 10px );
    height: calc( 100% - 40px );
    border: none;
    border-top: 1px solid #ddd;
    border-bottom: 1px solid #ddd;
    resize: none;
    outline: none;
    font-family: "微软雅黑";
    padding: 5px;
}
#chat-text::-webkit-scrollbar{
    display: none;
}
#send{
    float: right;
    border: none;
}
#setting{
    float: right;
    border: none;
}
#chat-text-list{
    height: 75%;
    overflow-y: scroll;
}
#chat-text-list::-webkit-scrollbar{
    display: none;
}
.chat-text-line {
    margin-bottom: 40px;
    display: flex;
    align-items: flex-start;
    flex-direction: column; /* 让用户名在内容上方 */
}

.chat-char-name {
    font-size: 12px;
    margin-left: 45px; /* 与头像对齐 */
    margin-top: -40px;
    margin-bottom: 4px; /* 与内容分隔 */
}

.chat-char-content {
    margin-left: 45px; /* 原40px + 10px右移 */
    padding: 0px 8px;
    border-radius: 5px;
    display: inline-block;
    word-break: break-word;
    position: relative;
}

.c-user {
    background-color: rgb(76, 255, 69);
}
.c-robot {
    background-color: rgb(237, 237, 237);
}
#fileList{
    position: absolute;
    left: 30px;
    top: 3px;
    cursor: pointer;
}
#fileFrame{
    position: absolute;
    background-color: white;
    width: 150px;
    height: 200px;
    border: 1px solid #ddd;
    border-radius: 5px;
    top: -210px;
    left: 30px;
    transition: height 0.2s;
    overflow:auto;
}
#fileFrame::-webkit-scrollbar{
    width: 10px;
}

#fileFrame::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 5px;
}
#fileFrame::-webkit-scrollbar-thumb:hover {
    background: rgb(189, 189, 189);
}
#fileFrame.inactive{
    height: 0px;
    border: none;
    display: none;
}
#fileFrame.active{
    display: block;
    height: 200px;
    border: 1px solid #ddd;
}
.fileItem{
    padding: 3px;
}
.delete{
    float:right;
    color: red;
    cursor: pointer;
    padding-right: 5px;
}
</style>