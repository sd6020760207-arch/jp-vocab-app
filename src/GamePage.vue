<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAppStore } from './stores/appStore'


const appStore = useAppStore()
const isDev = import.meta.env.DEV


// 遊戲狀態
const queue = ref([])
const current = ref(null)
const choices = ref([])
const correctIndex = ref(-1)
const total = ref(0)


const correctCount = ref(0)
const wrongCount = ref(0)


const msg = ref('')
const queueColor = ref('msg')


const question = ref('—')


const selectedIndex = ref(null)
const buttonsDisabled = ref(false)


const clearRecorded = ref(false)
const isRoundComplete = ref(false)


const firstWrongQuestionIds = ref([])


const props = defineProps({
  level: Object
})


/*
  優先使用父元件傳來的 level。
  沒有的話，就使用 Pinia 裡目前選取的關卡。
*/
const activeLevel = computed(() => {
  return props.level || appStore.selectedLevel
})


const levelNumber = computed(() => {
  return activeLevel.value?.id ?? '—'
})


const levelSubtitle = computed(() => {
  return activeLevel.value?.title || activeLevel.value?.jlpt || ''
})


const currentWord = computed(() => {
  return current.value?.word || null
})


/*
  queue 裡的是「還沒有答對完成」的題目。


  原始題數 - queue 長度
  就是真正完成的題目數。
*/
const completedQuestionCount = computed(() => {
  if (total.value === 0) return 0


  return total.value - queue.value.length
})


const progressPercent = computed(() => {
  if (total.value === 0) return 0


  const percent =
    completedQuestionCount.value /
    total.value *
    100


  return Math.min(100, Math.round(percent))
})


const progressText = computed(() => {
  return `${completedQuestionCount.value} / ${total.value}`
})


function speak(text) {
  if (!text) return


  speechSynthesis.cancel()


  const utterance =
    new SpeechSynthesisUtterance(text)


  utterance.lang = 'ja-JP'
  utterance.rate = 0.6


  speechSynthesis.speak(utterance)
}


function playSound(src) {
  const audio = new Audio(src)


  audio.volume = 0.15
  audio.play()
}


function shuffle(arr) {
  const copiedArray = arr.slice()


  for (
    let i = copiedArray.length - 1;
    i > 0;
    i--
  ) {
    const j = Math.floor(
      Math.random() * (i + 1)
    )


    ;[
      copiedArray[i],
      copiedArray[j]
    ] = [
      copiedArray[j],
      copiedArray[i]
    ]
  }


  return copiedArray
}


onMounted(() => {
  if (appStore.gameState) {
    restore(appStore.gameState)
  } else {
    restart()
  }
})


function debugFinishRound() {
  if (queue.value.length === 0) return


  queue.value = []
  render()
}


function goReviewCard() {
  appStore.backCard({
    lastWord: appStore.lastWord,
    queue: queue.value,
    correctCount: correctCount.value,
    wrongCount: wrongCount.value,
    firstWrongQuestionIds: [
      ...firstWrongQuestionIds.value
    ]
  })
}


function generateQuestions(words) {
  const questions = []


  for (const word of words) {
    questions.push({
      id:
        `${word.jlpt}-` +
        `${word.levelId}-` +
        `${word.jp}-jp-to-zh`,


      type: 'jp-to-zh',
      question: word.jp,
      answer: word.zh,
      word
    })


    questions.push({
      id:
        `${word.jlpt}-` +
        `${word.levelId}-` +
        `${word.jp}-zh-to-jp`,


      type: 'zh-to-jp',
      question: word.zh,
      answer: word.jp,
      word
    })


    questions.push({
      id:
        `${word.jlpt}-` +
        `${word.levelId}-` +
        `${word.jp}-fill`,


      type: 'fill',
      question: word.sentenceBlank,
      answer: word.jp,
      word
    })
  }


  return shuffle(questions)
}


function pickWrongZh(correctZh) {
  const words = activeLevel.value?.words || []


  const pool = words
    .map(word => word.zh)
    .filter(zh => zh !== correctZh)


  return shuffle(pool).slice(0, 2)
}


function pickWrongJp(correctJp) {
  const words = activeLevel.value?.words || []


  const pool = words
    .map(word => word.jp)
    .filter(jp => jp !== correctJp)


  return shuffle(pool).slice(0, 2)
}


function recordFirstWrong(questionItem) {
  const alreadyRecorded =
    firstWrongQuestionIds.value.includes(
      questionItem.id
    )


  if (!alreadyRecorded) {
    firstWrongQuestionIds.value.push(
      questionItem.id
    )
  }
}


function render() {
  /*
    queue 清空，代表全部題目都已答對完成。
  */
  if (queue.value.length === 0) {
    if (
      !clearRecorded.value &&
      activeLevel.value
    ) {
      appStore.recordLevelClear(
        activeLevel.value
      )


      clearRecorded.value = true
    }


    isRoundComplete.value = true
    buttonsDisabled.value = true
    selectedIndex.value = null


    current.value = null
    choices.value = []


    question.value = '🎉 完成一輪'


    msg.value =
      '這輪完成了，村莊又往前蓋了一點。'


    queueColor.value = 'ok'


    return
  }


  isRoundComplete.value = false
  selectedIndex.value = null
  buttonsDisabled.value = false


  current.value = queue.value[0]


  const currentQuestion = current.value


  question.value = currentQuestion.question


  if (
    currentQuestion.type === 'jp-to-zh'
  ) {
    const wrongAnswers = pickWrongZh(
      currentQuestion.answer
    )


    choices.value = shuffle([
      currentQuestion.answer,
      ...wrongAnswers
    ])
  } else {
    const wrongAnswers = pickWrongJp(
      currentQuestion.answer
    )


    choices.value = shuffle([
      currentQuestion.answer,
      ...wrongAnswers
    ])
  }


  correctIndex.value =
    choices.value.indexOf(
      currentQuestion.answer
    )


  msg.value = ''
  queueColor.value = 'msg'
}


function pick(index) {
  if (queue.value.length === 0) return
  if (buttonsDisabled.value) return


  selectedIndex.value = index


  const isCorrect =
    index === correctIndex.value


  if (isCorrect) {
    playSound('/sounds/correct.mp3')


    const correctItem =
      queue.value.shift()


    speak(correctItem.word.jp)


    appStore.lastWord =
      correctItem.word


    correctCount.value++


    msg.value = '✅ 答對了'
    queueColor.value = 'ok'
    buttonsDisabled.value = true


    setTimeout(render, 1000)


    return
  }


  playSound('/sounds/wrong.mp3')


  wrongCount.value++


  const wrongItem =
    queue.value.shift()


  recordFirstWrong(wrongItem)


  appStore.lastWord =
    wrongItem.word


  queue.value.push(wrongItem)


  msg.value = '❌ 再複習一次'
  queueColor.value = 'ng'
  buttonsDisabled.value = true


  setTimeout(goReviewCard, 1000)
}


function skip() {
  if (queue.value.length === 0) return
  if (buttonsDisabled.value) return


  wrongCount.value++


  const skippedItem =
    queue.value.shift()


  recordFirstWrong(skippedItem)


  appStore.lastWord =
    skippedItem.word


  queue.value.push(skippedItem)


  msg.value = '⏭️ 已跳過'
  queueColor.value = 'ng'
  buttonsDisabled.value = true


  setTimeout(render, 300)
}


function goResultPage() {
  if (!activeLevel.value) return


  const record =
    appStore.getLevelRecord(
      activeLevel.value
    )


  const firstCorrectCount =
    total.value -
    firstWrongQuestionIds.value.length


  appStore.setGameResult({
    level: activeLevel.value,
    totalQuestions: total.value,
    firstCorrectCount,
    clearCount: record.clearCount,
    nextAvailableAt:
      record.nextAvailableAt,
    completed: record.completed
  })


  appStore.goResultPage()
}


function restart() {
  if (!activeLevel.value) return


  queue.value = generateQuestions(
    activeLevel.value.words
  )


  total.value =
    activeLevel.value.words.length * 3


  appStore.lastWord = null


  clearRecorded.value = false
  isRoundComplete.value = false


  firstWrongQuestionIds.value = []


  correctCount.value = 0
  wrongCount.value = 0


  msg.value = ''
  queueColor.value = 'msg'


  selectedIndex.value = null
  buttonsDisabled.value = false


  render()
}


function restore(saveState) {
  if (!activeLevel.value) return


  queue.value =
    saveState.queue || []


  total.value =
    activeLevel.value.words.length * 3


  correctCount.value =
    saveState.correctCount || 0


  wrongCount.value =
    saveState.wrongCount || 0


  firstWrongQuestionIds.value =
    saveState.firstWrongQuestionIds || []


  appStore.lastWord =
    saveState.lastWord || null


  clearRecorded.value = false
  isRoundComplete.value = false
  buttonsDisabled.value = false


  render()
}
</script>


<template>
  <div class="game-page">
    <header class="game-header">
      <button
        class="header-icon"
        :disabled="isRoundComplete"
        @click="appStore.backMenu"
      >
        ×
      </button>


      <div class="header-title">
        <div class="level-title">
          地塊 {{ levelNumber }}
        </div>


        <div class="level-subtitle">
          {{ levelSubtitle }}
        </div>
      </div>


      <button class="header-icon music-icon">
        ♫
      </button>
    </header>


    <div class="progress-row">
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{
            width: progressPercent + '%'
          }"
        ></div>
      </div>


      <span class="progress-text">
        {{ progressText }}
      </span>
    </div>


    <main class="quiz-card">
      <div class="card-top">
        <button
          class="bookmark-btn"
          :class="{
            active:
              currentWord &&
              appStore.isFavorite(
                currentWord
              )
          }"
          :disabled="!currentWord"
          @click="
            currentWord &&
            appStore.toggleFavorite(
              currentWord
            )
          "
        >
          {{
            currentWord &&
            appStore.isFavorite(
              currentWord
            )
              ? '♥'
              : '♡'
          }}
        </button>


        <button
          class="sound-btn"
          :disabled="
            !currentWord ||
            isRoundComplete
          "
          @click="speak(question)"
        >
          🔊
        </button>
      </div>


      <div class="question-area">
        <div
          class="question-text"
          :class="{
            sentence:
              current &&
              current.type === 'fill',


            complete:
              isRoundComplete
          }"
        >
          {{ question }}
        </div>


        <div
          v-if="!isRoundComplete"
          class="question-type"
        >
          請選擇最適合的答案
        </div>
      </div>


      <template v-if="!isRoundComplete">
        <div class="divider-row">
          <span></span>
          <p>三選一測驗</p>
          <span></span>
        </div>


        <div class="options">
          <button
            v-for="(
              choice,
              index
            ) in choices"
            :key="
              choice + '-' + index
            "
            class="choice"
            :disabled="
              buttonsDisabled
            "
            :class="{
              correct:
                selectedIndex !== null &&
                correctIndex === index,


              wrong:
                selectedIndex === index &&
                correctIndex !== index
            }"
            @click="pick(index)"
          >
            {{ choice }}
          </button>
        </div>
      </template>


      <div class="message-slot">
        <div
          v-if="msg"
          :class="[
            'message',
            queueColor
          ]"
        >
          {{ msg }}
        </div>
      </div>
    </main>


    <section class="mascot-area">
      <div class="tanuki">
        🦝
      </div>


      <div class="talk-bubble">
        {{
          appStore.lastWord
            ? '上一個：' +
              appStore.lastWord.jp
            : '這題我先放著～'
        }}
      </div>


      <div class="stone-light">
        🏮
      </div>
    </section>


    <footer class="game-footer">
      <button
        v-if="!isRoundComplete"
        class="footer-btn previous-btn"
        :disabled="
          queue.length === 0 ||
          !appStore.lastWord
        "
        @click="goReviewCard"
      >
        {{
          !appStore.lastWord
            ? '上一個單字'
            : '上一個｜' +
              appStore.lastWord.jp
        }}
      </button>


      <button
        v-if="!isRoundComplete"
        class="footer-btn skip-btn"
        :disabled="buttonsDisabled"
        @click="skip"
      >
        跳過
      </button>


      <button
        v-if="isRoundComplete"
        class="continue-btn"
        @click="goResultPage"
      >
        查看結果
      </button>


      <button
        v-if="
          isDev &&
          !isRoundComplete
        "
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
  box-sizing: border-box;


  display: flex;
  flex-direction: column;


  padding:
    16px
    18px
    14px;


  font-family:
    Arial,
    "Noto Sans TC",
    sans-serif;


  background:
    radial-gradient(
      circle at 10% 10%,
      rgba(190, 170, 120, 0.16),
      transparent 26%
    ),
    radial-gradient(
      circle at 95% 70%,
      rgba(250, 170, 185, 0.2),
      transparent 24%
    ),
    linear-gradient(
      180deg,
      #fffdf8 0%,
      #fbfaf6 58%,
      #f6efe4 100%
    );
}


.game-page::before {
  content: "⛩";


  position: absolute;
  left: 18px;
  top: 68px;


  font-size: 56px;
  opacity: 0.11;


  pointer-events: none;
}


.game-page::after {
  content: "🎋";


  position: absolute;
  right: 8px;
  top: 76px;


  font-size: 52px;
  opacity: 0.16;


  pointer-events: none;
}


/* 頂部 */


.game-header {
  position: relative;
  z-index: 2;


  height: 56px;
  flex-shrink: 0;


  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}


.header-icon {
  width: 40px;
  height: 40px;


  padding: 0;


  border: none;
  border-radius: 50%;


  background:
    rgba(255, 255, 255, 0.82);


  color: #555;
  font-size: 28px;
  line-height: 1;


  box-shadow:
    0 4px 16px
    rgba(0, 0, 0, 0.08);


  cursor: pointer;
}


.header-icon:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}


.music-icon {
  font-size: 25px;
  color: #666;
}


.header-title {
  text-align: center;
}


.level-title {
  margin-top: 2px;


  color: #342d28;


  font-size: 22px;
  font-weight: 700;
  letter-spacing: 2px;
}


.level-subtitle {
  max-width: 210px;


  margin-top: 3px;


  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;


  color: #928981;
  font-size: 12px;
}


/* 進度條 */


.progress-row {
  position: relative;
  z-index: 2;


  flex-shrink: 0;


  display: flex;
  align-items: center;
  gap: 10px;


  margin:
    3px
    8px
    12px;
}


.progress-track {
  flex: 1;


  height: 9px;


  overflow: hidden;


  border-radius: 999px;


  background:
    rgba(220, 218, 211, 0.9);
}


.progress-fill {
  width: 0;
  height: 100%;


  border-radius: inherit;


  background:
    linear-gradient(
      90deg,
      #e8b936,
      #f4d36c
    );


  transition:
    width
    0.3s
    ease;
}


.progress-text {
  min-width: 48px;


  color: #a98c2c;


  text-align: right;


  font-size: 12px;
  font-weight: 700;
}


/* 題目卡 */


.quiz-card {
  position: relative;
  z-index: 2;


  /*
    重點在這裡。


    不再使用 flex: 1 把整個剩餘高度吃光。
    根據手機高度控制在合理範圍。
  */
  height:
    clamp(
      390px,
      52vh,
      445px
    );


  flex-shrink: 0;


  box-sizing: border-box;


  padding:
    17px
    18px
    14px;


  border:
    1px solid
    rgba(220, 220, 220, 0.88);


  border-radius: 26px;


  background:
    rgba(255, 255, 255, 0.86);


  box-shadow:
    0 10px 32px
    rgba(0, 0, 0, 0.08);
}


.card-top {
  height: 38px;


  display: flex;
  align-items: center;
  justify-content: space-between;
}


.bookmark-btn {
  width: 38px;
  height: 38px;


  padding: 0;


  border: none;
  border-radius: 50%;


  background: transparent;


  color: #888;
  font-size: 29px;
  line-height: 1;


  cursor: pointer;
}


.bookmark-btn.active {
  background: #ffe8ec;
  color: #e85d75;
}


.bookmark-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}


.sound-btn {
  width: 42px;
  height: 42px;


  padding: 0;


  border: none;
  border-radius: 50%;


  background:
    rgba(238, 238, 238, 0.94);


  color: #777;


  font-size: 18px;


  cursor: pointer;
}


.sound-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}


/* 題目 */


.question-area {
  margin:
    20px
    0
    14px;


  text-align: center;
}


.question-text {
  min-height: 52px;


  display: flex;
  align-items: center;
  justify-content: center;


  color: #3d352f;


  font-size: 36px;
  font-weight: 500;
  line-height: 1.3;
}


.question-text.sentence {
  min-height: 64px;


  padding: 0 4px;


  font-size: 18px;
  line-height: 1.55;
}


.question-text.complete {
  min-height: 110px;


  font-size: 28px;
  font-weight: 700;
}


.question-type {
  margin-top: 8px;


  color: #8d857d;


  font-size: 14px;
}


.divider-row {
  display: flex;
  align-items: center;
  gap: 12px;


  margin:
    13px
    0
    13px;
}


.divider-row span {
  flex: 1;


  height: 1px;


  background: #e0ded8;
}


.divider-row p {
  margin: 0;


  color: #8a8178;


  font-size: 12px;
}


/* 選項 */


.options {
  display: grid;
  gap: 13px;
}


.choice {
  width: 100%;
  min-height: 58px;


  box-sizing: border-box;


  padding:
    10px
    14px;


  border:
    1px solid
    #dedbd6;


  border-radius: 16px;


  background:
    rgba(255, 255, 255, 0.96);


  color: #29231f;


  font-size: 20px;
  line-height: 1.3;
  text-align: center;


  box-shadow:
    0 4px 11px
    rgba(0, 0, 0, 0.045);


  cursor: pointer;
}


.choice:hover {
  background: #faf8f4;
}


.choice:disabled {
  opacity: 0.85;
  cursor: not-allowed;
}


.choice.correct {
  border-color: #55aaa7;


  background: #e8f6f7;


  color: #0d80a6;


  font-weight: 700;
}


.choice.wrong {
  border-color: #aa5555;


  background: #f7e8e8;


  color: #a60d0d;


  font-weight: 700;
}


/* 答題訊息 */


.message-slot {
  min-height: 24px;


  margin-top: 10px;
}


.message {
  text-align: center;


  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;


  color: #777;
}


.message.ok {
  color: #14815d;
}


.message.ng {
  color: #b43c47;
}


/* 狸貓 */


.mascot-area {
  position: relative;
  z-index: 3;


  height: 78px;
  flex-shrink: 0;


  margin-top: 3px;
}


.tanuki {
  position: absolute;


  left: 5px;
  bottom: 0;


  font-size: 55px;
  line-height: 1;
}


.talk-bubble {
  position: absolute;


  left: 73px;
  bottom: 19px;


  max-width: 190px;


  box-sizing: border-box;


  overflow: hidden;


  padding:
    10px
    14px;


  border-radius: 999px;


  background:
    rgba(255, 255, 255, 0.92);


  box-shadow:
    0 4px 15px
    rgba(0, 0, 0, 0.075);


  color: #5f5650;


  font-size: 13px;


  white-space: nowrap;
  text-overflow: ellipsis;
}


.stone-light {
  position: absolute;


  right: 13px;
  bottom: 5px;


  font-size: 44px;


  opacity: 0.88;
}


/* 底部操作 */


.game-footer {
  position: relative;
  z-index: 5;


  min-height: 46px;
  flex-shrink: 0;


  display: flex;
  gap: 9px;


  margin-top: auto;
}


.footer-btn,
.continue-btn {
  height: 46px;
  min-width: 0;


  padding:
    0
    13px;


  border: none;
  border-radius: 999px;


  color: #fff;


  font-size: 13px;
  font-weight: 700;


  box-shadow:
    0 5px 16px
    rgba(0, 0, 0, 0.09);


  cursor: pointer;
}


.previous-btn {
  flex: 1;


  overflow: hidden;


  background: #aeca72;


  white-space: nowrap;
  text-overflow: ellipsis;
}


.skip-btn {
  flex:
    0
    0
    90px;


  background: #d7b36b;
}


.footer-btn:disabled {
  opacity: 0.46;
  cursor: not-allowed;
}


.continue-btn {
  flex: 1;


  background: #68c9d2;


  font-size: 15px;
}


.debug-btn {
  flex:
    0
    0
    82px;


  padding: 0 8px;


  background: #aaa;


  font-size: 11px;
}


/* 比較矮的手機 */


@media (max-height: 720px) {
  .game-page {
    padding-top: 12px;
  }


  .game-header {
    height: 51px;
  }


  .progress-row {
    margin-bottom: 9px;
  }


  .quiz-card {
    height: 372px;


    padding:
      14px
      16px
      11px;
  }


  .question-area {
    margin:
      14px
      0
      10px;
  }


  .question-text {
    font-size: 31px;
  }


  .question-text.sentence {
    font-size: 16px;
  }


  .divider-row {
    margin:
      9px
      0
      10px;
  }


  .options {
    gap: 9px;
  }


  .choice {
    min-height: 49px;


    padding:
      7px
      11px;


    font-size: 18px;
  }


  .message-slot {
    margin-top: 7px;
  }


  .mascot-area {
    height: 66px;
  }


  .tanuki {
    font-size: 48px;
  }


  .talk-bubble {
    left: 64px;
    bottom: 14px;


    padding:
      8px
      12px;


    font-size: 12px;
  }


  .stone-light {
    font-size: 38px;
  }


  .footer-btn,
  .continue-btn {
    height: 42px;
  }
}
</style>

