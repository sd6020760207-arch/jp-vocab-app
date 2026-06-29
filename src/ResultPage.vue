<script setup>
import { computed } from 'vue'
import { useAppStore } from './stores/appStore'


const appStore = useAppStore()


const result = computed(() => {
  return appStore.gameResult
})


const accuracyText = computed(() => {
  if (!result.value) return '0 / 0'


  return `${result.value.firstCorrectCount} / ${result.value.totalQuestions}`
})


const clearText = computed(() => {
  if (!result.value) return '0 / 7'


  return `${result.value.clearCount} / 7`
})


const cooldownText = computed(() => {
  if (!result.value) return ''


  if (result.value.completed) {
    return '已完成'
  }


  if (!result.value.nextAvailableAt) {
    return '可以挑戰'
  }


  const remaining = result.value.nextAvailableAt - Date.now()


  if (remaining <= 0) {
    return '可以挑戰'
  }


  return formatRemainingTime(remaining)
})


function formatRemainingTime(ms) {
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


function backToMenu() {
  appStore.page = 'menu'
}
</script>


<template>
  <div class="result-page" v-if="result">
    <h1 class="result-title">
      {{ result.level.title || `地塊 ${result.level.id}` }}
    </h1>


    <section class="result-card">
      <h2>完成！</h2>


      <div class="result-row">
        <span>目前進度</span>
        <strong>{{ clearText }}</strong>
      </div>


      <div class="result-row">
        <span>正確率</span>
        <strong>{{ accuracyText }}</strong>
      </div>


      <div class="result-row">
        <span>下次冷卻</span>
        <strong>{{ cooldownText }}</strong>
      </div>


      <button class="menu-btn" @click="backToMenu">
        回主選單
      </button>
    </section>
  </div>
</template>


<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  padding: 48px 28px;
  box-sizing: border-box;
  background: #f7f7f7;
}


.result-title {
  text-align: center;
  font-size: 24px;
  margin-bottom: 28px;
  color: #333;
}


.result-card {
  background: #fff;
  border-radius: 24px;
  padding: 28px 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}


.result-card h2 {
  text-align: center;
  color: #78c850;
  font-size: 32px;
  margin-bottom: 28px;
}


.result-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  margin: 18px 0;
}


.result-row span {
  color: #555;
}


.result-row strong {
  color: #22b8c7;
}


.menu-btn {
  width: 100%;
  height: 48px;
  margin-top: 28px;
  border: none;
  border-radius: 999px;
  background: #68d0d8;
  color: white;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
</style>
