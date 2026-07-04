<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useAppStore } from './stores/appStore'

const appStore = useAppStore()
const isDev = import.meta.env.DEV

const props = defineProps({
  level: {
    type: Object,
    required: true
  }
})

const selectedWordIndex = ref(null)


function toggleWordDetail(index) {
  if (selectedWordIndex.value === index) {
    selectedWordIndex.value = null
  } else {
    selectedWordIndex.value = index
  }
}

const emit = defineEmits(['close', 'start'])

const now = ref(Date.now())//第一次近來先抓區一次目前時間
let timerId = null

onMounted(() => {//每分鐘更新最新時間
  timerId = setInterval(() => {
    now.value = Date.now()
  }, 60 * 1000)
})

onUnmounted(() => {//關閉後停止更新時間
  clearInterval(timerId)
})

const showWordList = ref(false)

const levelWords = computed(() => {
  return props.level.words.map(word => {
    return {
      ...word,
      jlpt: props.level.jlpt,
      levelId: props.level.id,
      levelTitle: props.level.title
    }
  })
})

function toggleWordList() {
  showWordList.value = !showWordList.value
}

const record = computed(() => {//拿關卡記錄
  return appStore.getLevelRecord(props.level)
})

const clearText = computed(() => {//破關次數/7
  return `${record.value.clearCount} / 7`
})

const canPlay = computed(() => {
  if (record.value.completed) return false//全部關卡破完回傳fales
  if (!record.value.nextAvailableAt) return true//沒有冷卻時間回傳true

  return now.value >= record.value.nextAvailableAt//現在時間大於冷卻時間代表可解鎖回傳ture
})

const cooldownText = computed(() => {//顯示關卡狀態
  if (record.value.completed) {//全部關卡已完成record.value.completed會是true
    return '已完成'
  }

  if (!record.value.nextAvailableAt) {//沒有冷卻時間可以挑戰
    return '可以挑戰'
  }

  const remaining = record.value.nextAvailableAt - now.value//關卡解鎖時間減去現在時間

  if (remaining <= 0) {//remaining <= 0等於冷卻時間到可以挑戰
    return '可以挑戰'
  }

  return formatRemainingTime(remaining)//冷卻時間還沒到顯示剩餘時間
})

function formatRemainingTime(ms) {//ms是剩餘冷卻時間的參數，涵式跑完能得到白話的剩餘時間
  const totalMinutes = Math.ceil(ms / (60 * 1000))

  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return `${days}天${hours}小時`
  }

  if (hours > 0) {
    return `${hours}小時${minutes}分`
  }

  return `${minutes}分`
}
</script>

<template>
  <div class="panel-mask" @click="emit('close')">
    <section class="level-panel" @click.stop>
      <div class="handle"></div>

      <h2 class="level-title">
        {{ level.title || `地塊 ${level.id}` }}
      </h2>

      <div class="level-subtitle">
        {{ level.jlpt }}｜目前進度 {{ clearText }}
      </div>

      <div class="clear-steps">
        <div
          v-for="n in 7"
          :key="n"
          class="step"
          :class="{ active: n <= record.clearCount, completed: record.completed && n === 7 }"
            >
          {{ n }}
        </div>
      </div>

      <div class="info-box">
        <div class="info-row">
          <span>破關次數</span>
          <strong>{{ clearText }}</strong>
        </div>

        <div class="info-row">
          <span>冷卻狀態</span>
          <strong>{{ cooldownText }}</strong>
        </div>
      </div>

      <div class="panel-actions">
        <button
          class="word-list-btn"
          @click="toggleWordList"
          >
          {{ showWordList ? '收起單字列表' : '☰ 本關單字列表' }}
        </button>

        <button
          class="start-btn"
          :disabled="!canPlay"
          @click="emit('start')"
          >
          {{ canPlay ? '開始學習' : '冷卻中' }}
        </button>
      </div>

      <section
        v-if="showWordList"
        class="level-word-list"
        >
        <article
          v-for="(word, index) in levelWords"
          :key="word.levelId + '-' + word.jp"
          class="level-word-row"
          >
          <div class="level-word-main">
            <div class="level-word-top">
              <strong class="level-word-jp">
                {{ word.jp }}
              </strong>
              <span class="level-word-hiragana">
                {{ word.hiragana }}
              </span>
            </div>
            <div class="level-word-meta">
              <span class="level-word-pos">
                {{ word.pos }}
              </span>
              <span class="level-word-zh">
                {{ word.zh }}
              </span>
            </div>
            <div
              v-if="selectedWordIndex === index"
              class="level-word-detail"
              >
              <p class="detail-sentence">
                {{ word.sentence }}
              </p>
              <p class="detail-sentence-zh">
                {{ word.sentenceZh }}
              </p>
            </div>
          </div>

          <div class="level-word-actions">
            <button
              class="mini-heart-btn"
              :class="{ active: appStore.isFavorite(word) }"
              @click.stop="appStore.toggleFavorite(word)"
            >
              {{ appStore.isFavorite(word) ? '♥' : '♡' }}
            </button>


            <button
              class="mini-detail-btn"
              @click.stop="toggleWordDetail(index)"
            >
              {{ selectedWordIndex === index ? '收起' : '查看' }}
            </button>
          </div>
        </article>
      </section>

      <div v-if="isDev" class="debug-box">
        <button @click="appStore.debugAdvanceCooldown(level, 1)">
          冷卻快轉 1 小時
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.panel-mask {
  position: absolute;
  inset: 0;
  z-index: 80;
  background: rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: flex-end;
}

.level-panel {
  width: 100%;
  min-height: 260px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 28px 28px 0 0;
  padding: 18px 22px 24px;
  box-sizing: border-box;
  box-shadow: 0 -10px 32px rgba(0, 0, 0, 0.12);
}

.handle {
  width: 72px;
  height: 5px;
  border-radius: 999px;
  background: #d8d8d8;
  margin: 0 auto 20px;
}

.level-title {
  margin: 0;
  text-align: center;
  font-size: 24px;
  color: #555;
  letter-spacing: 2px;
}

.level-subtitle {
  margin-top: 8px;
  text-align: center;
  color: #999;
  font-size: 14px;
}

.clear-steps {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin: 22px 0;
}

.step {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e8e8e8;
  color: #aaa;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.step.active {
  background: #68d0d8;
  color: #fff;
}

.step.completed {
  background: #f2c84b;
  color: #fff;
}

.info-box {
  background: #f7f7f7;
  border-radius: 18px;
  padding: 14px 16px;
  margin-bottom: 18px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #777;
  font-size: 14px;
}

.info-row + .info-row {
  margin-top: 10px;
}

.info-row strong {
  color: #444;
  font-size: 15px;
}

.panel-actions {
  display: flex;
  gap: 12px;
}

.word-list-btn,
.start-btn {
  flex: 1;
  height: 46px;
  border: none;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.word-list-btn {
  background: #f7d95d;
  color: #fff;
}

.start-btn {
  background: #7bd0d8;
  color: #fff;
}

.start-btn:disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

.debug-box {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.debug-box button {
  flex: 1;
  height: 36px;
  border: none;
  border-radius: 12px;
  background: #eee;
  color: #666;
  font-size: 12px;
  cursor: pointer;
}

.level-word-list {
  margin-top: 14px;
  max-height: 260px;
  overflow-y: auto;
  padding-right: 4px;
}

.level-word-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
  background: #fff;
  border: 1px solid #e6e0d8;
  border-radius: 14px;
  padding: 10px 12px;
  margin-bottom: 8px;
}

.level-word-main {
  min-width: 0;
}

.level-word-top {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 5px;
}

.level-word-jp {
  font-size: 18px;
  color: #2d9fb0;
  line-height: 1.2;
}

.level-word-hiragana {
  font-size: 12px;
  color: #8a8178;
}

.level-word-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-word-pos {
  font-size: 11px;
  color: #776f67;
  background: #f2eee8;
  border-radius: 999px;
  padding: 3px 8px;
  flex-shrink: 0;
}

.level-word-zh {
  font-size: 14px;
  color: #3d352f;
  line-height: 1.35;
  word-break: keep-all;
}

.level-word-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.mini-heart-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: #f2eee8;
  color: #aaa;
  font-size: 18px;
  cursor: pointer;
  line-height: 1;
}

.mini-heart-btn.active {
  background: #ffe8ec;
  color: #e85d75;
}

.mini-detail-btn {
  border: none;
  border-radius: 999px;
  background: #2d9fb0;
  color: #fff;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.level-word-list::-webkit-scrollbar {
  width: 4px;
}

.level-word-list::-webkit-scrollbar-thumb {
  background: rgba(120, 100, 80, 0.25);
  border-radius: 999px;
}

.level-word-list::-webkit-scrollbar-track {
  background: transparent;
}

.level-word-detail {
  margin-top: 8px;
  padding: 9px 10px;
  border-radius: 12px;
  background: #fbfaf6;
  border: 1px solid #eee5da;
}

.detail-sentence {
  margin: 0 0 5px;
  font-size: 13px;
  color: #3d352f;
  line-height: 1.45;
}

.detail-sentence-zh {
  margin: 0;
  font-size: 12px;
  color: #8a8178;
  line-height: 1.45;
}
</style>