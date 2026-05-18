<script setup>
import { ref,onMounted, watch } from 'vue';
import { useAppStore } from './stores/appStore'

const appStore = useAppStore();

let index = ref(0); //第幾張卡
let sentenceZh = ref(false);
const emit = defineEmits(["back"]);


function speak(text) {
  if(!text) return;

  speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";

  utterance.rate = 0.6;

  speechSynthesis.speak(utterance);
}

onMounted(() => {
  if (appStore.lastWord) {
    index.value =
    appStore.selectedLevel.words.findIndex(
      w => w.jp === appStore.lastWord.jp
    );
  }

  speak(appStore.selectedLevel.words[index.value].jp);
}
);

function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 0.2;
  audio.play();
}//播放音效

let sentenceSwitch = function(){
  if(sentenceZh.value === true){
    sentenceZh.value = false  
  }else if(sentenceZh.value === false){
    sentenceZh.value = true 
  }
    
}

let next = function(){
  if(index.value < appStore.selectedLevel.words.length - 1){
    index.value++
  };
  sentenceZh.value = false;
  playSound("/sounds/button.mp3");
  speak(appStore.selectedLevel.words[index.value].jp);
};

let prev = function(){
  if(index.value > 0){
    index.value--
  };
  sentenceZh.value = false;
  playSound("/sounds/button.mp3");
  speak(appStore.selectedLevel.words[index.value].jp);
};

</script>

<template>
  <div class="card">
    <div class="card-header">
      <button class="back-icon-btn" @click="appStore.backMenu">
        ←
      </button>

      <div class="header-right">
        <!-- 先留白，以後可以放按鈕或 icon -->
      </div>
    </div>
  
    <div class="card-body">
      <div class="top">
        第 {{ index + 1 }} / {{ appStore.selectedLevel.words.length }}
      </div>

      <div class="jp">
        {{ appStore.selectedLevel.words[index].jp }}
      </div>

      <div class="hiragana">
        {{ '['+appStore.selectedLevel.words[index].hiragana+']' }}
      </div>

      <div class="annotation">
        <span class="pos">{{ appStore.selectedLevel.words[index].pos }}</span>
        <span class="zh">{{ appStore.selectedLevel.words[index].zh }}</span>
      </div>

      <button @click="speak(appStore.selectedLevel.words[index].jp)"
       class="sound-btn">
        🔊 
      </button>

      <div class="sentenceBack">
        <div class="sentence-line">
          <span class="sentence-text">
            {{ appStore.selectedLevel.words[index].sentence }}
          </span>
          <button
          @click="speak(appStore.selectedLevel.words[index].sentence)"
          class="sound-btn2"
          >
          🔊
          </button>
        </div>
        <div class="sentence-line">
          <span class="sentence-text">
            {{sentenceZh === true? appStore.selectedLevel.words[index].sentenceZh:'---[中文翻譯]---' }}
          </span>
          <button
          @click="sentenceSwitch"
          class="sound-btn2"
          >
          {{ sentenceZh === true ?'關':'開'}}
          </button>
        </div>
      </div>

      <div  class="buttons" v-if="appStore.mode === 'study'">
        <button 
        :disabled="index===0" 
        @click="prev" 
        >上一個</button>
        <button 
        @click="index < appStore.selectedLevel.words.length - 1?next():appStore.startGame()"
        >{{index < appStore.selectedLevel.words.length - 1?'下一個':'開始測驗'}}</button>
      </div>

      <button 
      @click="appStore.startGame()"
      v-if="appStore.mode === 'study'"
      >跳過單字卡直接開始</button>
      <button 
      @click="appStore.page='game'"
      v-if="appStore.mode === 'review'"
      >繼續</button>
    </div>
  </div>
</template>
<style scoped>
.card {
  font-family: Arial, "Noto Sans TC", sans-serif;
  max-width: 720px;
  margin: 24px auto;
  border: 1px solid #ddd;
  border-radius: 16px;
  background: #fff;
  overflow: hidden;
}

.top {
  text-align: right;
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.jp {
  font-size: 36px;
  font-weight: 700;
  text-align: center;
  margin: 24px 0 6px;
}

.annotation{
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.zh {
  font-size: 24px;
  margin-left: 10px;
  margin-right: 10px;
}

.pos {
  font-size: 20px;
  margin-right: 10px;
  margin-left: 10px;
  background-color: #ebe6e6;
  padding: 6px 6px;
  border-radius: 5px;
}

.hiragana {
  font-size: 18px;
  text-align: center;
  color: #777676;
  margin-bottom: 10px;
}

.sentenceBack {
  border: 1px solid #eee;
  border-radius: 12px;
  background: #fafafa;
  padding: 16px;
  font-size: 18px;
  line-height: 2.4;
  margin-bottom: 24px;
}

.buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.buttons button {
  flex: 1;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #ccc;
  background: #f7f7f7;
  cursor: pointer;
  font-size: 16px;
}

.buttons button:hover {
  background: #eee;
}

.buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #ccc;
  background: #f7f7f7;
  cursor: pointer;
  font-size: 16px;
  width: 100%;
  margin-bottom: 10px;
}

button:hover {
  background: #eee;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 🔥 上面那條 */
.card-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 2px solid #ddd;
  background: #fff;
}

/* 🔥 左上角返回 */
.back-icon-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
}

/* hover效果 */
.back-icon-btn:hover {
  background: #f0f0f0;
  border-radius: 50%;
}

/* 🔥 右邊留白 */
.header-right {
  width: 40px;
  height: 40px;
}

/* 🔥 下面內容 */
.card-body {
  padding: 20px;
}

.sound-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid #ccc;
  background: #f7f7f7;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  padding: 0;
  margin: 0 auto 16px;
}

.sentence-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sentence-text {
  flex: 1;
  line-height: 2.4;
}

.sound-btn2 {
  width: 28px;
  height: 28px;
  min-width: 28px;
  border-radius: 50%;
  border: 1px solid #ccc;
  background: #f7f7f7;
  cursor: pointer;

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 13px;
  padding: 0;
  margin: 0;
}
</style>