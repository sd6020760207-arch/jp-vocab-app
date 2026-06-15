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
  <div class="card-page">
    <!-- 頂部 -->
    <header class="card-header">
      <button class="header-icon" @click="appStore.backMenu">×</button>


      <div class="header-title">
        <div class="level-title">地塊學習</div>
        <div class="level-subtitle">Lv.3</div>
      </div>


      <button
        class="header-icon music-icon"
        @click="speak(appStore.selectedLevel.words[index].jp)"
      >
        ♫
      </button>
    </header>


    <!-- 進度條 -->
    <div class="progress-row">
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: ((index + 1) / appStore.selectedLevel.words.length * 100) + '%' }"
        ></div>
      </div>


      <span class="progress-text">
        {{ index + 1 }} / {{ appStore.selectedLevel.words.length }}
      </span>
    </div>


    <!-- 單字卡 -->
    <main class="study-card">
      <div class="card-top">
        <button class="bookmark-btn"
          @click="appStore.toggleFavorite(appStore.selectedLevel.words[index])"
          :class="{ active: appStore.isFavorite(appStore.selectedLevel.words[index]) }">
          {{ appStore.isFavorite(appStore.selectedLevel.words[index]) ? '♥' : '♡' }}
        </button>


        <button
          class="sound-btn"
          @click="speak(appStore.selectedLevel.words[index].jp)"
        >
          🔊
        </button>
      </div>


      <section class="word-area">
        <div class="jp-word">
          {{ appStore.selectedLevel.words[index].jp }}
        </div>


        <div class="hiragana">
          {{ appStore.selectedLevel.words[index].hiragana }}
        </div>


        <div class="tag-row">
          <span class="pos-tag">
            {{ appStore.selectedLevel.words[index].pos }}
          </span>


          <span class="meaning">
            {{ appStore.selectedLevel.words[index].zh }}
          </span>
        </div>
      </section>


      <div class="divider-row">
        <span></span>
        <p>例句練習</p>
        <span></span>
      </div>


      <section class="sentence-box">
        <div class="sentence-line">
          <span class="sentence-text">
            {{ appStore.selectedLevel.words[index].sentence }}
          </span>


          <button
            class="mini-sound"
            @click="speak(appStore.selectedLevel.words[index].sentence)"
          >
            🔊
          </button>
        </div>


        <div class="sentence-line translation-line">
          <span class="sentence-text">
            {{ sentenceZh ? appStore.selectedLevel.words[index].sentenceZh : '--- 中文翻譯 ---' }}
          </span>


          <button
            class="mini-toggle"
            @click="sentenceSwitch"
          >
            {{ sentenceZh ? '開' : '關' }}
          </button>
        </div>
      </section>
    </main>


    <!-- 狸貓提示 -->
    <section class="mascot-area">
      <div class="tanuki">🦝</div>


      <div class="talk-bubble">
        {{ appStore.mode === 'review' ? '剛剛那題再看一下～' : '先把單字看熟吧～' }}
      </div>


      <div class="stone-light">🏮</div>
    </section>


    <!-- 底部操作 -->
    <footer class="card-footer" v-if="appStore.mode === 'study'">
      <button
        class="footer-btn ghost"
        :disabled="index === 0"
        @click="prev"
      >
        上一個
      </button>


      <button
        class="footer-btn primary"
        @click="index < appStore.selectedLevel.words.length - 1 ? next() : appStore.startGame()"
      >
        {{ index < appStore.selectedLevel.words.length - 1 ? '下一個' : '開始測驗' }}
      </button>
    </footer>


    <footer class="card-footer" v-if="appStore.mode === 'review'">
      <button
        class="footer-btn ghost"
        @click="appStore.backMenu"
      >
        回主選單
      </button>


      <button
        class="footer-btn primary"
        @click="appStore.page = 'game'"
      >
        繼續測驗
      </button>
    </footer>


    <button
      class="skip-btn"
      v-if="appStore.mode === 'study'"
      @click="appStore.startGame()"
    >
      跳過單字卡，直接開始測驗
    </button>
  </div>
</template>


<style scoped>
.card-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: Arial, "Noto Sans TC", sans-serif;
  background:
    radial-gradient(circle at 8% 10%, rgba(190, 170, 120, 0.14), transparent 26%),
    radial-gradient(circle at 95% 70%, rgba(250, 170, 185, 0.2), transparent 24%),
    linear-gradient(180deg, #fffdf8 0%, #fbfaf6 58%, #f6efe4 100%);
  padding: 18px 18px 18px;
  box-sizing: border-box;
}


/* 淡淡鳥居 */
.card-page::before {
  content: "⛩";
  position: absolute;
  left: 16px;
  top: 76px;
  font-size: 58px;
  opacity: 0.13;
}


/* 右側竹葉 */
.card-page::after {
  content: "🎋";
  position: absolute;
  right: 8px;
  top: 78px;
  font-size: 54px;
  opacity: 0.18;
}


/* 頂部 */
.card-header {
  position: relative;
  z-index: 2;
  height: 72px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}


.header-icon {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.78);
  color: #555;
  font-size: 30px;
  line-height: 1;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  cursor: pointer;
}


.music-icon {
  font-size: 28px;
  color: #666;
}


.header-title {
  text-align: center;
  color: #333;
}


.level-title {
  font-size: 24px;
  letter-spacing: 2px;
  margin-top: 3px;
}


.level-subtitle {
  font-size: 14px;
  color: #888;
  margin-top: 2px;
}


/* 進度條 */
.progress-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 18px 16px;
}


.progress-track {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: rgba(220, 220, 215, 0.8);
  overflow: hidden;
}


.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: #f2c84b;
  transition: width 0.25s ease;
}


.progress-text {
  min-width: 44px;
  font-size: 13px;
  color: #b69b38;
}


/* 主卡片 */
.study-card {
  position: relative;
  z-index: 2;
  height: 430px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(220, 220, 220, 0.88);
  border-radius: 26px;
  box-shadow: 0 10px 32px rgba(0, 0, 0, 0.08);
  padding: 18px 18px 20px;
  box-sizing: border-box;
}


.card-top {
  height: 34px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}


.bookmark-btn {
  width: 34px;
  height: 34px;
  border: none;
  background: transparent;
  color: #888;
  font-size: 28px;
  cursor: pointer;
}


.sound-btn {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: rgba(238, 238, 238, 0.92);
  color: #777;
  font-size: 18px;
  cursor: pointer;
}


/* 單字區 */
.word-area {
  text-align: center;
  margin: 26px 0 18px;
}


.jp-word {
  font-size: 42px;
  font-weight: 500;
  color: #3d352f;
  line-height: 1.2;
  min-height: 52px;
}


.hiragana {
  margin-top: 8px;
  font-size: 20px;
  color: #777;
}


.tag-row {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}


.pos-tag {
  border: 1px solid #d7d2ca;
  background: rgba(245, 242, 237, 0.9);
  color: #776f67;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 13px;
}


.meaning {
  color: #3d352f;
  font-size: 22px;
}


/* 分隔線 */
.divider-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0 12px;
}


.divider-row span {
  flex: 1;
  height: 1px;
  background: #e0ded8;
}


.divider-row p {
  margin: 0;
  font-size: 13px;
  color: #8a8178;
}


/* 例句盒 */
.sentence-box {
  background: rgba(250, 250, 247, 0.92);
  border: 1px solid #ece8df;
  border-radius: 18px;
  padding: 12px;
  box-sizing: border-box;
}


.sentence-line {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
}


.translation-line {
  border-top: 1px solid #e7e2d9;
  margin-top: 8px;
  padding-top: 8px;
}


.sentence-text {
  flex: 1;
  color: #504941;
  font-size: 14px;
  line-height: 1.6;
}


.mini-sound,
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


/* 狸貓提示 */
.mascot-area {
  position: relative;
  z-index: 3;
  height: 76px;
  margin-top: -2px;
}


.tanuki {
  position: absolute;
  left: 4px;
  bottom: 0;
  font-size: 48px;
  line-height: 1;
}


.talk-bubble {
  position: absolute;
  left: 70px;
  bottom: 18px;
  max-width: 190px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  padding: 10px 15px;
  color: #5f5650;
  font-size: 13px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}


.stone-light {
  position: absolute;
  right: 14px;
  bottom: 6px;
  font-size: 42px;
  opacity: 0.9;
}


/* 底部按鈕 */
.card-footer {
  position: absolute;
  z-index: 5;
  left: 18px;
  right: 18px;
  bottom: 52px;
  display: flex;
  gap: 10px;
}


.footer-btn {
  flex: 1;
  height: 42px;
  border: none;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.08);
}


.footer-btn.primary {
  background: rgba(205, 226, 155, 0.98);
  color: #fff;
}


.footer-btn.ghost {
  background: rgba(255, 255, 255, 0.88);
  color: #8a8178;
}


.footer-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}


.skip-btn {
  position: absolute;
  z-index: 5;
  left: 18px;
  right: 18px;
  bottom: 12px;
  height: 34px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #9b8f82;
  font-size: 12px;
  cursor: pointer;
}

.bookmark-btn.active {
  background: #ffe8ec;
  color: #e85d75;
  border-radius: 50%;
}

</style>

