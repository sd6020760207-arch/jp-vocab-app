<script setup>
import { computed, ref, onMounted} from 'vue'
import { useAppStore } from './stores/appStore'


const appStore = useAppStore();

let sentenceZh = ref(false);

onMounted(() => {
  if (currentWord.value) {
    speak(currentWord.value.jp)
  }
})


function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 0.2;
  audio.play();
}//播放音效

let sentenceSwitch = function(){
  sentenceZh.value = !sentenceZh.value
}//例句開關

const currentWord = computed(() => {
  return appStore.wordDetailList[appStore.wordDetailIndex]
})


const isFirstWord = computed(() => {
  return appStore.wordDetailIndex === 0
})


const isLastWord = computed(() => {
  return appStore.wordDetailIndex === appStore.wordDetailList.length - 1
})


function prevWord() {
  if (isFirstWord.value) return
  appStore.wordDetailIndex--
  playSound("/sounds/button.mp3");
  sentenceZh.value = false; 
  speak(currentWord.value.jp);
}


function nextWord() {
  if (isLastWord.value) return
  appStore.wordDetailIndex++
  playSound("/sounds/button.mp3");
  sentenceZh.value = false; 
  speak(currentWord.value.jp);
}


function speak(text) {
  if (!text) return


  speechSynthesis.cancel()


  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.6


  speechSynthesis.speak(utterance)
}
</script>


<template>
  <div class="word-detail-page">
    <header class="page-header">
      <button class="close-btn" @click="appStore.page = 'wordList'">×</button>


      <h1>單字詳情</h1>


      <div class="header-space"></div>
    </header>

    <main v-if="currentWord" class="detail-card">
      <button
      class="heart-btn"
      :class="{ active: appStore.isFavorite(currentWord) }"
      @click="appStore.toggleFavorite(currentWord)"
      >
      {{ appStore.isFavorite(currentWord) ? '♥' : '♡' }}
      </button>

      <div class="level">
        {{ currentWord.levelTitle }}
      </div>


      <div class="jp">
        {{ currentWord.jp }}
      </div>


      <div class="hiragana">
        {{ currentWord.hiragana }}
      </div>


      <div class="meta">
        <span class="pos">{{ currentWord.pos }}</span>
        <span class="zh">{{ currentWord.zh }}</span>
      </div>


      <button class="sound-btn" @click="speak(currentWord.jp)">
        🔊
      </button>


      <section class="sentence-box">
        <div class="sentence-title">例句</div>


        <p class="sentence">
            <span>
                {{ currentWord.sentence }}
            </span>
            <button @click="speak(currentWord.sentence)" class="mini-sound">
                🔊
            </button>
        </p>


        <p class="sentence-zh">
            <span>
                {{ sentenceZh ? currentWord.sentenceZh : '--- 中文翻譯 ---' }}
            </span>
            <button
            class="mini-toggle"
            @click="sentenceSwitch"
            >
            {{ sentenceZh ? '開' : '關' }}
          </button>
        </p>
      </section>
    </main>


    <main v-else class="empty">
      沒有單字資料
    </main>


    <footer class="bottom-nav">
      <button
        class="nav-btn"
        :disabled="isFirstWord"
        @click="prevWord"
      >
        上一個
      </button>


      <div class="page-count">
        {{ appStore.wordDetailIndex + 1 }} / {{ appStore.wordDetailList.length }}
      </div>


      <button
        class="nav-btn"
        :disabled="isLastWord"
        @click="nextWord"
      >
        下一個
      </button>
    </footer>
  </div>
</template>


<style scoped>
.word-detail-page {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #fbfaf6;
  font-family: Arial, "Noto Sans TC", sans-serif;
  box-sizing: border-box;
  padding: 18px;
  display: flex;
  flex-direction: column;
}


.page-header {
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  margin-bottom: 18px;
}


.close-btn {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: #fff;
  color: #555;
  font-size: 32px;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}


.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #3d352f;
  letter-spacing: 2px;
}


.header-space {
  width: 42px;
  height: 42px;
}


.detail-card {
  position: relative;
  flex: 1;
  background: #fff;
  border: 1px solid #e6e0d8;
  border-radius: 20px;
  padding: 24px 20px;
  box-sizing: border-box;
  text-align: center;
  overflow-y: auto;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}




.level {
  font-size: 14px;
  color: #9b8f82;
  margin-bottom: 18px;
}


.jp {
  font-size: 42px;
  color: #2d9fb0;
  margin-bottom: 10px;
}


.hiragana {
  font-size: 20px;
  color: #777;
  margin-bottom: 16px;
}


.meta {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}


.pos {
  font-size: 14px;
  color: #776f67;
  background: #f2eee8;
  border-radius: 999px;
  padding: 4px 10px;
}


.zh {
  font-size: 22px;
  color: #3d352f;
}


.sound-btn {
    width: 60px;
    height: 60px;
    border: none;
    border-radius: 50%;
    background: rgba(238, 238, 238, 0.92);
    color: #777;
    font-size: 30px;
    cursor: pointer;
    margin-bottom: 20px;
}


.sentence-box {
  text-align: left;
  background: #f8f5ef;
  border-radius: 16px;
  padding: 16px;
}


.sentence-title {
  font-size: 14px;
  color: #9b8f82;
  margin-bottom: 10px;
}


.sentence {
  justify-content: space-between;
  gap: 10px;
  min-height: 42px;  
  font-size: 16px;
  color: #3d352f;
  line-height: 1.6;
  margin: 0 0 10px;
  display: flex;
}


.sentence-zh {
  font-size: 15px;
  color: #666;
  line-height: 1.6;
  margin: 0;
  display: flex;
  justify-content: space-between;
}


.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #777;
}


.bottom-nav {
  height: 56px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
}


.nav-btn {
  flex: 1;
  height: 42px;
  border: none;
  border-radius: 999px;
  background: #fff;
  color: #3d352f;
  font-size: 15px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
}


.nav-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}


.page-count {
  min-width: 56px;
  text-align: center;
  font-size: 14px;
  color: #777;
}

.mini-sound {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(232, 232, 232, 0.95);
  color: #666;
  font-size: 13px;
  cursor: pointer;
  flex-shrink: 0;
}

.mini-toggle {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(232, 232, 232, 0.95);
  color: #666;
  font-size: 13px;
  cursor: pointer;
  flex-shrink: 0;
}

.sentence span,
.sentence-zh span {
  flex: 1;
}

.sentence-zh {
  gap: 10px;
  align-items: center;
}

.heart-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: #f2eee8;
  color: #aaa;
  font-size: 22px;
  cursor: pointer;
  line-height: 1;
}

.heart-btn.active {
  background: #ffe8ec;
  color: #e85d75;
}

</style>

