# 基于g4f为后端的ai聊天器

使用vue+vite+electron+axios搭建的ai聊天ui

g4f：[xtekky/gpt4free: The official gpt4free repository | various collection of powerful language models | o4, o3 and deepseek r1, gpt-4.1, gemini 2.5](https://github.com/xtekky/gpt4free)

参考

[vue.js - 如何丝滑实现 ChatGPT 打字机流式回复？Server-Sent Events！ - 个人文章 - SegmentFault 思否](https://segmentfault.com/a/1190000043926932)

## 部署

```powershell
yarn
yarn run electron:dev
```

## 打包

```powershell
yarn run electron:build
```

## 选择模型提供方

src/components/Chat.vue

```javascript
const requestBody = {
    "model":"替换为需要的模型",
    "stream":true,
    "provider": "PollinationsAI 替换为模型提供方",
    "messages":this.chatData
}
```

## 后期

- [ ] ui优化
- [ ] 添加更多提示词工程