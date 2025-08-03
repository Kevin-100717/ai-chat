<template>
  <div class="screen-to-code">
    <label class="upload-label">
      <input type="file" accept="image/*" @change="handleFileChange" class="file-input" />
      <span class="upload-btn">选择图片</span>
      <span class="file-name">{{ fileName }}</span>
    </label>
    <img
      :src="imageSrc || placeholder"
      alt="Uploaded Image"
      class="uploaded-img"
    />
    <el-select v-model="option" placeholder="Select" style="width: 240px" @change="change_prompt">
        <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
        />
    </el-select>
    <br><br>
    <div id="system_prompt" v-html="initPage(preprocessMarkdown(system))"></div>
    <br><br>
    <el-button @click="startPorc">生成</el-button>
    <div id="result" v-html="initPage(preprocessMarkdown(renderData))"></div>
  </div>
  
</template>
<script>
import prompt from '../utils/application/screen-to-code/prompt';
import mdi from '../utils/markdown';
import katex from "katex"
export default {
  data() {
    return {
        imageSrc: null,
        fileName: '',
        placeholder:new URL('@/assets/placeholder.png', import.meta.url).href,
        imageB64:"",
        option:"html-css",
        options:[
            {
                value: 'html-tailwind',
                label: 'HTML+TAILWIND',
            },
            {
                value: 'html-css',
                label: 'HTML+CSS',
            },
            {
                value: 'bootstrap',
                label: 'BOOTSTRAP',
            },
            {
                value: 'react-tailwind',
                label: 'REACT+TAILWIND',
            },
            {
                value: 'ionic-tailwind',
                label: 'IONIC+TAILWIND',
            }
        ],
        system:"",
        recvText:"",
        renderData:""
    };
  },
  methods: {
    change_prompt(){
        console.log(this.option)
        console.log(prompt)
        this.system = prompt[this.option]
    },
    handleFileChange(event) {
      const file = event.target.files[0];
      if (file) {
        this.fileName = file.name;
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imageSrc = e.target.result;
          this.imageB64 = e.target.result
          console.log('Base64:', this.imageSrc);
        };
        reader.readAsDataURL(file);
      } else {
        this.fileName = '';
        this.imageSrc = null;
      }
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
    async startPorc(){
        const requestBody = {
            "model":"gpt-4o",
            "stream":true,
            "provider": "PollinationsAI",
            "messages":[
                {
                    "role":"system",
                    "content":this.system
                },
                {
                    "role":"user",
                    "content":[
                        {
                          "type":"text",
                          "text":prompt["user"]
                        },
                        {
                          "type":"image_url",
                          "image_url":{
                            "url":this.imageB64
                          }
                        }
                    ]
                }
            ]
        }
        const response = await fetch("http://localhost:1337/v1/chat/completions",{
            method:"POST",
            headers: {
            "Content-Type": "application/json",
            },
            body:JSON.stringify(requestBody)
        })
        if(!response.body){
            return;
        }
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
        this.recvText = ""
        while(true){
            var { value,done } = await reader.read()
            if(done) break;
            value = value?.replace("undefined","")
            this.recvText += value?.replace("undefined","");
            this.parseResponse(this.recvText)
            console.clear()
            console.log(this.renderData)
        }
    },
    parseResponse(data){
      var lines = data.split("\n")
      var txt = ""
      lines.forEach(line => {
          var s = line.split("data: ")[1]
          try{
              var linejs = JSON.parse(s)
              txt += linejs.choices[0].delta.content
          }catch(e){
              console.log(e)
          }
      });
      this.renderData = txt
    },
  },
  mounted(){
    this.change_prompt();
  }
};
</script>
<style scoped>
.screen-to-code{
    height: 100%;
    overflow: auto;
}
.upload-label {
  display: inline-block;
  cursor: pointer;
  margin: 24px auto 0;
  text-align: center;
}
.file-input {
  display: none;
}
.upload-btn {
  display: inline-block;
  padding: 8px 24px;
  background: #409eff;
  color: #fff;
  border-radius: 6px;
  font-size: 16px;
  transition: background 0.2s;
  box-shadow: 0 2px 8px rgba(64,158,255,0.08);
  margin-right: 12px;
}
.upload-btn:hover {
  background: #337ecc;
}
.file-name {
  font-size: 15px;
  color: #666;
  vertical-align: middle;
}
.uploaded-img {
  width: 80%;
  display: block;
  margin: 16px auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  background: #eee;
  object-fit: contain;
  min-height: 120px;
}
</style>
