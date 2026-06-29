<script setup>
import { ref ,onMounted, computed} from 'vue';
import { useAppStore } from './stores/appStore'

const appStore = useAppStore();
const isDev = import.meta.env.DEV


// 2) 遊戲狀態
let queue = ref([]);         // 佇列：目前這輪還沒「答對完成」的題
let current = ref(null);          // 當前題目 {jp, zh}
let choices = ref([]);            // 這題的三個選項（中文）
let correctIndex = ref(-1);       // 正確答案在 choices 的索引
let total = ref(0);               // 原始題數（10）
let answeredCorrect = ref(0);     // 答對數（完成題）
let correctCount = ref(0);
let wrongCount = ref(0);
let msg = ref("");
let question = ref("—");
let progress = ref("第 0/0 題");
let c0 = ref("");
let c1 = ref("");
let c2 = ref("");
let skipBtn = ref("跳過（當作答錯丟到最後)");
let ButtonsDisabled = ref(false);
let stats = ref("對：0｜錯：0");
let queueColor = ref("msg");
let selectedIndex = ref(null);
let clearRecorded = ref(false);

let isRoundComplete = ref(false);//控制上一個單字，跳過?繼續?
let firstWrongQuestionIds = ref([]);//第一次就答對的題目


const props = defineProps({
  level: Object,
});//接收傳進來的資料

const emit = defineEmits(["back","prevCard","backCard",]);

const currentWord = computed(() => {
  return current.value?.word
})

function speak(text) {
  if(!text) return;

  speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";

  utterance.rate = 0.6;

  speechSynthesis.speak(utterance);
}//按播放後念句子

function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 0.15;
  audio.play();
}//播放音效

function debugFinishRound() {
  if (queue.value.length === 0) return

  queue.value = []
  render()
}//通關測試


function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}//陣列洗牌用

//進關卡
onMounted(()=>{
  if(appStore.gameState){
    restore(appStore.gameState)//有存檔資料執行restore(props.saveState)跑讀檔函式
  }else{
    restart();//沒存檔資料執行restart()重頭開始
  }
});

let goReviewCard = function(){
  appStore.backCard({
    lastWord : appStore.lastWord,
    queue : queue.value,
    correctCount : correctCount.value,
    wrongCount : wrongCount.value,
    firstWrongQuestionIds: [...firstWrongQuestionIds.value]
  })
}


//題目生成器
let generateQuestions = function(words){
  let questions = []


  for(const w of words){


    questions.push({
      id: `${w.jlpt}-${w.levelId}-${w.jp}-jp-to-zh`,
      type: "jp-to-zh",
      question: w.jp,
      answer: w.zh,
      word: w
    })


    questions.push({
      id: `${w.jlpt}-${w.levelId}-${w.jp}-zh-to-jp`,
      type: "zh-to-jp",
      question: w.zh,
      answer: w.jp,
      word: w
    })


    questions.push({
      id: `${w.jlpt}-${w.levelId}-${w.jp}-fill`,
      type: "fill",
      question: w.sentenceBlank,
      answer: w.jp,
      word: w
    })
  }


  return shuffle(questions)
}


function pickWrongZh(correctZh){
      const pool = appStore.selectedLevel.words
        .map(w => w.zh)
        .filter(zh => zh !== correctZh);
      const shuffled = shuffle(pool);
      return [shuffled[0], shuffled[1]];
    }//把正確的中文拿走，剩下的洗牌留第0個第1個
    
function pickWrongJp(correctJp){
  const pool = appStore.selectedLevel.words
    .map(w => w.jp)
    .filter(jp => jp !== correctJp);

  return shuffle(pool).slice(0,2);
}

function recordFirstWrong(question) {//第一次答錯打題目放到firstWrongQuestionIds陣列
  if (!firstWrongQuestionIds.value.includes(question.id)) {
    firstWrongQuestionIds.value.push(question.id)
  }
}


function render(){
  if (queue.value.length === 0) {
  if (!clearRecorded.value) {
    appStore.recordLevelClear(appStore.selectedLevel)//更新關卡狀態
    clearRecorded.value = true//防止執行兩次
  }


  isRoundComplete.value = true//控制上一個單字，跳過?繼續?這裡是繼續

  //更新畫面
  question.value = "🎉 完成一輪"
  queueColor.value = "ok"
  progress.value = `第 ${total.value}/${total.value} 題`
  msg.value = "這輪完成了。人類記憶力勉強還能運作。"
  ButtonsDisabled.value = true


  return
}


  selectedIndex.value = null;//清除答題選項
  ButtonsDisabled.value = false;//所有按鈕可以按
  current.value = queue.value[0];//第一題

  const q = current.value;//q是當前題目

  if(q.type === "jp-to-zh"){//這題如果是題目日文選項中文
    question.value = q.question;//把日文放到題目顯示
    const wrongs = pickWrongZh(q.answer);
    //去單字資料庫把正確中文除外後洗牌出兩個錯的中文當選項wrongs會是一個陣列內容是兩個錯的中文
    choices.value = shuffle([q.answer, ...wrongs]);
    //兩個錯的中文跟正確中文洗牌變成一個陣列放到choices.value

  }else if(q.type === "zh-to-jp"){
    question.value = q.question;
    const wrongs = pickWrongJp(q.answer);
    choices.value = shuffle([q.answer, ...wrongs]);

  }else if(q.type === "fill"){
    question.value = q.question;
    const wrongs = pickWrongJp(q.answer);
    choices.value = shuffle([q.answer, ...wrongs]);
  }

  // 產生 3 選 1：1 正確 + 2 干擾
  correctIndex.value = choices.value.indexOf(q.answer);//correctIndex=正確的選項會被洗到的位置

  // 畫面更新
  c0.value = "A. " + choices.value[0];
  c1.value = "B. " + choices.value[1];
  c2.value = "C. " + choices.value[2];

  // 進度：已完成（答對移出）多少題
  answeredCorrect.value = total.value - queue.value.length;
  progress.value = `第 ${answeredCorrect.value+1}/${total.value} 題（剩餘 ${queue.value.length}）`;
  stats.value = `對：${correctCount.value}｜錯：${wrongCount.value}`;
  msg.value = "";
  
}

function pick(i){
  if(queue.value.length === 0) return;

  selectedIndex.value = i;//記錄我的答題選項

  const isCorrect = (i === correctIndex.value);
  if(isCorrect){
    playSound("/sounds/correct.mp3");

    const correctItem = queue.value.shift();
    speak(correctItem.word.jp);
    appStore.lastWord = correctItem.word;
    correctCount.value++;
    msg.value = "✅ 對了。下一題。";
    queueColor.value = "ok"
    // 小延遲讓你看到回饋
    ButtonsDisabled.value = true;
    setTimeout(render, 1150);
  }else{
  playSound("/sounds/wrong.mp3")


  wrongCount.value++


  const wrongItem = queue.value.shift()
  recordFirstWrong(wrongItem)


  appStore.lastWord = wrongItem.word
  queue.value.push(wrongItem)


  msg.value = "❌ 錯。它去隊尾排隊，等等再來煩你。"
  queueColor.value = "ng"
  ButtonsDisabled.value = true


  setTimeout(goReviewCard, 1150)
  }

  stats.value = `對：${correctCount.value}｜錯：${wrongCount.value}`;}


  function skip(){
  // 跳過 = 當作答錯（丟隊尾）
  if(queue.value.length === 0) return;
  wrongCount.value++;
  const item = queue.value.shift();
  recordFirstWrong(item);
  appStore.lastWord = item.word;
  queue.value.push(item);
  msg.value = "⏭️ 跳過。它去後面等你。";
  queueColor.value = "ng"
  ButtonsDisabled.value = true;
  setTimeout(render, 300);
  stats.value = `對：${correctCount.value}｜錯：${wrongCount.value}`;
}

function goResultPage() {
  const record = appStore.getLevelRecord(appStore.selectedLevel)


  const firstCorrectCount = total.value - firstWrongQuestionIds.value.length


  appStore.setGameResult({
    level: appStore.selectedLevel,
    totalQuestions: total.value,
    firstCorrectCount,
    clearCount: record.clearCount,
    nextAvailableAt: record.nextAvailableAt,
    completed: record.completed
  })


  appStore.goResultPage()
}


let restart=function(){
  if(!appStore.selectedLevel)return


  queue.value = generateQuestions(appStore.selectedLevel.words)
  total.value = appStore.selectedLevel.words.length * 3


  clearRecorded.value = false//讓記錄過關次數的涵式是可以執行的狀態
  isRoundComplete.value = false//ui按鈕顯示跳過跟上一個單字
  firstWrongQuestionIds.value = []//錯題記錄清空


  correctCount.value = 0
  wrongCount.value = 0
  msg.value = ""//提示詞清空
  queueColor.value = "msg"//修改css屬性
  ButtonsDisabled.value = false//解鎖按鈕


  render()
}


let restore = function(saveState){
  queue.value = saveState.queue
  total.value = appStore.selectedLevel.words.length * 3
  correctCount.value = saveState.correctCount
  wrongCount.value = saveState.wrongCount
  firstWrongQuestionIds.value = saveState.firstWrongQuestionIds || []
  appStore.lastWord = saveState.lastWord


  isRoundComplete.value = false
  clearRecorded.value = false
  ButtonsDisabled.value = false


  render()
}

;
</script>

<template>
  <div class="game-page">
    <!-- 頂部 -->
    <header class="game-header">
      <button class="header-icon" @click="appStore.backMenu" :disabled="isRoundComplete" >×</button>

      <div class="header-title">
        <div class="level-title">地塊 61</div>
        <div class="level-subtitle">Lv.3</div>
      </div>

      <button class="header-icon music-icon">♫</button>
    </header>

    <!-- 進度條 -->
    <div class="progress-row">
      <div class="progress-track">
        <div class="progress-fill"></div>
      </div>
      <span class="progress-text">{{ progress }}</span>
    </div>

    <!-- 題目卡 -->
    <main class="quiz-card">
      <div class="card-top">
        <button
          class="bookmark-btn"
          :class="{ active: currentWord && appStore.isFavorite(currentWord) }"
          :disabled="!currentWord"
          @click="appStore.toggleFavorite(currentWord)"
          >
          {{ currentWord && appStore.isFavorite(currentWord) ? '♥' : '♡' }}
        </button>

        <button class="sound-btn" @click="speak(question)">🔊</button>
      </div>

      <div class="question-area">
        <div class="question-text"
        :class="{sentence:current && current.type === 'fill'}"
        >{{ question }}</div>
        <div class="question-type">請選擇最適合的答案</div>
      </div>

      <div class="divider-row">
        <span></span>
        <p>三選一測驗</p>
        <span></span>
      </div>

      <div class="options">
        <button
          :disabled="ButtonsDisabled"
          class="choice"
          :class="{
            correct: selectedIndex !== null && correctIndex === 0,
            wrong: selectedIndex === 0 && correctIndex !== 0
          }"
          @click="pick(0)"
        >
          {{ c0.replace('A. ', '') }}
        </button>

        <button
          :disabled="ButtonsDisabled"
          class="choice"
          :class="{
            correct: selectedIndex !== null && correctIndex === 1,
            wrong: selectedIndex === 1 && correctIndex !== 1
          }"
          @click="pick(1)"
        >
          {{ c1.replace('B. ', '') }}
        </button>

        <button
          :disabled="ButtonsDisabled"
          class="choice"
          :class="{
            correct: selectedIndex !== null && correctIndex === 2,
            wrong: selectedIndex === 2 && correctIndex !== 2
          }"
          @click="pick(2)"
        >
          {{ c2.replace('C. ', '') }}
        </button>
      </div>

      <div :class="['message', queueColor]">
        {{ msg || '答錯會回到單字卡複習，這就是知識的復仇。' }}
      </div>
    </main>

    <!-- 狸貓提示區，先用 emoji 當佔位 -->
    <section class="mascot-area">
      <div class="tanuki">🦝</div>
      <div class="talk-bubble">
        {{ appStore.lastWord ? '上一個：' + appStore.lastWord.jp : '這題我先放著～' }}
      </div>
      <div class="stone-light">🏮</div>
    </section>

    <!-- 底部狀態卡 -->
    <section class="bottom-status">
      <div class="status-item">
        <div class="status-icon">🌳</div>
        <div>
          <span>村莊等級</span>
          <strong>Lv.3</strong>
        </div>
      </div>

      <div class="status-item">
        <div class="status-icon">🪙</div>
        <div>
          <span>答題狀態</span>
          <strong>{{ stats }}</strong>
        </div>
      </div>

      <div class="status-item">
        <div class="status-icon">🏠</div>
        <div>
          <span>小屋進度</span>
          <strong>45%</strong>
        </div>
      </div>
    </section>

    <!-- 底部操作 -->
    <footer class="game-footer">
      <button
        class="footer-btn"
        @click="goReviewCard"
        v-if="!isRoundComplete"
        :disabled="queue.length === 0 || !appStore.lastWord"
        >
        {{ !appStore.lastWord ? '上一個單字' : '上一個｜' + appStore.lastWord.jp }}
      </button>

      <button
        class="footer-btn"
        :disabled="ButtonsDisabled"
        v-if="!isRoundComplete"
        @click="skip"
        >
        {{ skipBtn }}
      </button>

      <button
        class="continue-btn"
        v-if="isRoundComplete"
        @click="goResultPage"
        >
        繼續
      </button>


      <button
        v-if="isDev && !isRoundComplete"
        class="footer-btn debug-btn"
        @click="debugFinishRound"
        >
        測試通關
      </button>


    </footer>
  </div>
</template>
<style scoped>
.game-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: Arial, "Noto Sans TC", sans-serif;
  background:
    radial-gradient(circle at 10% 10%, rgba(190, 170, 120, 0.16), transparent 26%),
    radial-gradient(circle at 95% 70%, rgba(250, 170, 185, 0.2), transparent 24%),
    linear-gradient(180deg, #fffdf8 0%, #fbfaf6 58%, #f6efe4 100%);
  padding: 18px 18px 18px;
  box-sizing: border-box;
}

/* 淡淡鳥居 */
.game-page::before {
  content: "⛩";
  position: absolute;
  left: 18px;
  top: 72px;
  font-size: 58px;
  opacity: 0.13;
}

/* 右側竹葉感 */
.game-page::after {
  content: "🎋";
  position: absolute;
  right: 8px;
  top: 78px;
  font-size: 54px;
  opacity: 0.18;
}

/* 頂部 */
.game-header {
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
  font-size: 30px;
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

/* 進度 */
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
  width: 42%;
  height: 100%;
  border-radius: 999px;
  background: #f2c84b;
}

.progress-text {
  min-width: 44px;
  font-size: 13px;
  color: #b69b38;
}

/* 主卡片 */
.quiz-card {
  position: relative;
  z-index: 2;
  height: 410px;
  background: rgba(255, 255, 255, 0.82);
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

/* 題目區 */
.question-area {
  text-align: center;
  margin: 30px 0 20px;
}

.question-text {
  font-size: 38px;
  font-weight: 500;
  color: #3d352f;
  line-height: 1.25;
  min-height: 48px;
}

.question-text.sentence {
  font-size: 18px;
  font-weight: 500;
  color: #3d352f;
  line-height: 1.25;
  min-height: 48px;
}

.question-type {
  margin-top: 10px;
  font-size: 15px;
  color: #888;
}

.divider-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0 14px;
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

/* 選項 */
.options {
  display: grid;
  gap: 12px;
}

.choice {
  width: 100%;
  height: 52px;
  border-radius: 14px;
  border: 1px solid #e1e1e1;
  background: rgba(255, 255, 255, 0.92);
  color: #222;
  font-size: 20px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
}

.choice:hover {
  background: #f8f8f8;
}

.choice:disabled {
  opacity: 0.8;
  cursor: not-allowed;
}

/* 答題回饋 */
.choice.correct {
  background: #e8f6f7;
  border-color: #55aaa7;
  color: #0d80a6;
  font-weight: 700;
}

.choice.wrong {
  background: #f7e8e8;
  border-color: #aa5555;
  color: #a60d0d;
  font-weight: 700;
}

.message {
  min-height: 24px;
  margin-top: 14px;
  text-align: center;
  font-size: 13px;
  color: #777;
}

.message.ok {
  color: #0a7a0a;
}

.message.ng {
  color: #b00020;
}

/* 狸貓提示 */
.mascot-area {
  position: relative;
  z-index: 3;
  height: 92px;
  margin-top: -4px;
}

.tanuki {
  position: absolute;
  left: 4px;
  bottom: 0;
  font-size: 58px;
  line-height: 1;
}

.talk-bubble {
  position: absolute;
  left: 82px;
  bottom: 22px;
  max-width: 190px;
  background: rgba(255, 255, 255, 0.88);
  border-radius: 999px;
  padding: 11px 16px;
  color: #5f5650;
  font-size: 14px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stone-light {
  position: absolute;
  right: 16px;
  bottom: 8px;
  font-size: 48px;
  opacity: 0.9;
}

/* 底部狀態 */
.bottom-status {
  position: relative;
  z-index: 4;
  height: 68px;
  margin-top: -4px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 24px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  padding: 0 12px;
  box-sizing: border-box;
}

.status-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}

.status-icon {
  font-size: 24px;
}

.status-item span {
  display: block;
  color: #777;
  font-size: 11px;
}

.status-item strong {
  display: block;
  color: #3d352f;
  font-size: 14px;
  line-height: 1.2;
}

/* 底部操作 */
.game-footer {
  position: absolute;
  z-index: 5;
  left: 18px;
  right: 18px;
  bottom: 14px;
  display: flex;
  gap: 10px;
}

.footer-btn {
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 999px;
  background: rgba(205, 226, 155, 0.96);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.08);
}

.footer-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.bookmark-btn.active {
  background: #ffe8ec;
  color: #e85d75;
  border-radius: 50%;
}

.debug-btn {
  background: #bbb;
  color: #fff;
}

.continue-btn {
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 999px;
  background: #68d0d8;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 5px 16px rgba(0, 0, 0, 0.08);
}



</style>