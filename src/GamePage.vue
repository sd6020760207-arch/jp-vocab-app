<script setup>
import { ref ,onMounted} from 'vue';
import { useAppStore } from './stores/appStore'

const appStore = useAppStore();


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

const props = defineProps({
  level: Object,
});//接收傳進來的資料

const emit = defineEmits(["back","prevCard","backCard",]);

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
    wrongCount : wrongCount.value})
}

//題目生成器
let generateQuestions = function(words){
  let questions = [];

  for(const w of words){

    //1 日文 > 中文
    questions.push({
      type: "jp-to-zh",
      question: w.jp,
      answer: w.zh,
      word: w
    });

    //2 中文 > 日文
    questions.push({
      type: "zh-to-jp",
      question: w.zh,
      answer: w.jp,
      word: w
    });

    //3 例句填空
    questions.push({
      type: "fill",
      question: w.sentenceBlank,
      answer: w.jp,
      word: w
    });
  
  }

  return shuffle(questions);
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

function render(){
  if(queue.value.length === 0){
    // 全部答對完成
    question.value = "🎉 完成一輪";//完成後顯示
    queueColor.value = "ok"
    progress.value = `第 ${total.value}/${total.value} 題`;//完成後顯示
    msg.value = "你終於把 10 題都答對了。人類的堅持偶爾也會派上用場。";//完成後顯示
    ButtonsDisabled.value = true;
    return;//強制結束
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
        playSound("/sounds/wrong.mp3");

        wrongCount.value++;
        // 答錯：把題目移到隊尾
        const wrongItem = queue.value.shift();
        appStore.lastWord = wrongItem.word;
        queue.value.push(wrongItem);
        msg.value = "❌ 錯。它去隊尾排隊，等等再來煩你。";
        queueColor.value = "ng"
        ButtonsDisabled.value = true;

        setTimeout(goReviewCard, 1150);
      }
      stats.value = `對：${correctCount.value}｜錯：${wrongCount.value}`;}


      function skip(){
      // 跳過 = 當作答錯（丟隊尾）
      if(queue.value.length === 0) return;
      wrongCount.value++;
      const item = queue.value.shift();
      appStore.lastWord = item.word;
      queue.value.push(item);
      msg.value = "⏭️ 跳過。它去後面等你。";
      queueColor.value = "ng"
      ButtonsDisabled.value = true;
      setTimeout(render, 300);
      stats.value = `對：${correctCount.value}｜錯：${wrongCount.value}`;
    }

let restart=function(){
  // 初始化一輪：把 10 題洗牌放進 queue
  if(!appStore.selectedLevel)return;//防bug如果沒有關卡資料先停住
  
  queue.value = generateQuestions(appStore.selectedLevel.words);
  //props.level.words就是10個單字的各屬性，生成30題10個單子每個單式三種類形
  //queue.value就會是一個陣列有30個物件每個物件就是一提的資料
  
  total.value = appStore.selectedLevel.words.length * 3;
  //10個單字*3是三種類型共30題，total.value主要顯示介面而已
  
  correctCount.value = 0;//答對題數歸0
  wrongCount.value = 0;//答錯題數歸0
  msg.value = "";//清空互動介面
  queueColor.value = "msg";//互動介面class回到預設
  ButtonsDisabled.value = false;//解鎖按鈕
  render();  
};

let restore = function(saveState){
  queue.value = saveState.queue;
  total.value = appStore.selectedLevel.words.length * 3;
  correctCount.value = saveState.correctCount;
  wrongCount.value = saveState.wrongCount;
  appStore.lastWord = saveState.lastWord;

  render();
}
;
</script>

<template>
  <nav>
    <div class="card">
      <div class="card-header">
        <button class="back-icon-btn" @click="appStore.backMenu">
          ←
        </button>

        <div class="header-right">
          <!-- 先留白，以後可以放 icon 或按鈕 -->
        </div>
      </div>

      <div class="card-body">
        <div class="topbar">
          <div>{{ progress }}</div>
          <div>{{ stats }}</div>
        </div>

        <div class="jp">{{ question }}</div>
        <div class="hint">選出正確的答案（答錯會被丟到最後再來一次）</div>

        <div class="options">
          <button :disabled="ButtonsDisabled" 
          class="choice" 
          :class="{
            correct : selectedIndex !== null && correctIndex === 0,
            wrong : selectedIndex === 0 && correctIndex !== 0
          }"
          @click="pick(0)"
          >{{ c0 }}</button>
          <button :disabled="ButtonsDisabled" 
          class="choice" 
          :class="{
            correct : selectedIndex !== null && correctIndex === 1,
            wrong : selectedIndex === 1 && correctIndex !== 1}"
          @click="pick(1)">{{ c1 }}</button>
          <button :disabled="ButtonsDisabled" 
          class="choice" 
          :class="{
            correct : selectedIndex !== null && correctIndex === 2,
            wrong : selectedIndex === 2 && correctIndex !== 2}"
          @click="pick(2)">{{ c2 }}</button>
        </div>

        <div :class="queueColor">{{ msg }}</div>

        <div class="footer">
          <button 
          @click="goReviewCard" :disabled="queue.length === 0 || !appStore.lastWord">
          {{ !appStore.lastWord?'上一個單字':'上一個 | '+appStore.lastWord.jp }}</button>
          <button :disabled="ButtonsDisabled" @click="skip">{{ skipBtn }}</button>
        </div>
      </div>
    </div>
  </nav>
</template>
<style scoped>
nav {
  font-family: Arial, "Noto Sans TC", sans-serif;
  max-width: 720px;
  margin: 24px auto;
  padding: 0 16px;
  line-height: 1.6;
}

.card {
  border: 1px solid #ddd;
  border-radius: 16px;
  background: #fff;
  overflow: hidden;
}

.card-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 2px solid #ddd;
  background: #fff;
}

.back-icon-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 0;
}

.back-icon-btn:hover {
  background: #f0f0f0;
  border-radius: 50%;
}

.header-right {
  width: 40px;
  height: 40px;
}

.card-body {
  padding: 16px;
}

.topbar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #444;
}

.jp {
  font-size: 36px;
  font-weight: 700;
  text-align: center;
  margin: 18px 0 8px;
}

.hint {
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-bottom: 18px;
}

.options {
  display: grid;
  gap: 10px;
}

button.choice {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  text-align: left;
}

button.choice:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.msg {
  margin-top: 12px;
  font-size: 14px;
  min-height: 22px;
}

.ok {
  color: #0a7a0a;
}

.ng {
  color: #b00020;
}

.footer {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.footer button {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #ccc;
  background: #f7f7f7;
  cursor: pointer;
  font-size: 14px;
}

.footer button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

button.choice.correct {
  background: #e8f6f7;
  border-color: #55aaa7;
  color: #0d80a6;
  font-weight: 700;
}

button.choice.wrong {
  background: #f7e8e8;
  border-color: #aa5555;
  color: #a60d0d;
  font-weight: 700;
}
</style>