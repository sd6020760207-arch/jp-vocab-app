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
        <button class="word-list-btn">
            ☰ 本關單字列表
        </button>

        <button
            class="start-btn"
            :disabled="!canPlay"
            @click="emit('start')"
            >
            {{ canPlay ? '開始學習' : '冷卻中' }}
        </button>
        </div>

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
</style>