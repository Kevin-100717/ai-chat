<script setup>
import Chat from './components/Chat.vue';
import ScreenToCode from './components/ScreenToCode.vue';
</script>
<template>
  <el-container id="content">
    <el-aside width="200px" id="aside">
      <el-scrollbar height="80%" id="chat-list">
        <div class="chat-title" v-for="chat in chats" @click="OpenChat(chat)">
          {{ chat.name }}
          <br></br>
          <span class="chat-detail">ai聊天</span>
          <span class="chat-time">{{ chat.date }}</span>
        </div>
        <div class="chat-title" @click="createApplication('screen-to-code')">
          截图转代码
          <br></br>
          <span class="chat-detail">提示词工程Screentocode项目</span>
          <span class="chat-time">应用</span>
        </div>
      </el-scrollbar>
      <div id="control_panel">
        <el-button id="create-chat">新建聊天</el-button>
      </div>
    </el-aside>
    <el-container>
      <div id="chatBox">
        <el-tabs 
          v-model="tabValue"
          type="border-card"
          editable
          id="chat-tabs"
          @edit="handleTabEdit"
        >
          <el-tab-pane
            v-for="item in tabs"
            :key="item.name"
            :label="item.title"
            :name="item.name"
          >
            <div class="chat-content">
              <Chat v-if="item.type == 'normal'" :cData="item.content" :file="item.file"></Chat>
              <ScreenToCode v-if="item.type == 'screen-to-code'"></ScreenToCode>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-container>
  </el-container>
</template>
<script>
export default {
  data(){
    return{
      tabValue:"tab1",
      tabs:[],
      chats:[]
    }
  },
  methods:{
    handleTabEdit(targetName,action){
      if(action == 'add'){
        const cid = Math.round(Math.random()*100000)
        const dat = window.electron.createNewChat()
        this.tabs.push({
          title:dat.name,
          name:"tab"+cid,
          type:"normal",
          content:window.electron.GetChatData(dat.file),
          file:dat.file
        })
        var chatList = window.electron.GetChatList()
        this.chats = chatList.chats
      }else if(action == 'remove'){
        const tabs = this.tabs
        let activeName = this.tabValue
        if(activeName == targetName){
          tabs.forEach((tab,index) => {
            const nextTab = tabs[index+1] || tabs[index-1]
            if(nextTab){
              activeName = nextTab.name
            }
          });
        }
        this.tabValue = activeName
        this.tabs = tabs.filter((tab) => tab.name !== targetName)
      }
    },
    createApplication(title){
        const cid = Math.round(Math.random()*100000)
        const newTabName =title+"("+cid+")"
        this.tabs.push({
          title:newTabName,
          name:"tab"+cid,
          type:title
        })
    },
    OpenChat(data){
      const cid = Math.round(Math.random()*100000)
      const newTabName = data.name
      this.tabs.push({
        title:newTabName,
        name:"tab"+cid,
        type:"normal",
        content:window.electron.GetChatData(data.file),
        file:data.file
      })
    }
  },
  mounted(){
    var chatList = window.electron.GetChatList()
    this.chats = chatList.chats
  }
}
</script>
<style scoped>
#content{
  width: 100%;
  height: 100%;
}
#chatBox{
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
#aside{
  border-right: 1px solid #ddd;
}
.chat-title{
  padding: 10px;
  margin: 2px;
  border-radius: 5px;
  transition: background-color 0.2s;
}
.chat-title:hover{
  background-color: #eaeaea;
}
.chat-detail,.chat-time{
  font-size: 10px;
  color: #929292;
}
.chat-time{
  float:right;
}
#control_panel{
  position: absolute;
  top: calc( 80% + 5px );
  width: 200px;
  border-top: 1px solid #ddd;
}
#create-chat{
  margin-left: 10px;
  margin-top: 10px;
  width: calc( 100% - 20px);
}
#chat-tabs {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.el-tabs__content {
  flex: 1 1 auto;
  overflow: auto;
  height: 100%;
}
.el-tab-pane,.chat-content {
  width: 100%;
  height: 100%;
}
</style>