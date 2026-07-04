<script setup>
import { computed, onMounted } from 'vue'
import { useAppStore } from './stores/appStore'


const appStore = useAppStore()
const emit = defineEmits(['close'])


const jlptList = ['N5', 'N4', 'N3', 'N2', 'N1']


onMounted(async () => {
  await Promise.all(
    jlptList.map(jlpt => appStore.loadJlptLevels(jlpt))
  )
})


const allLevels = computed(() => {
  return jlptList.flatMap(jlpt => {
    return appStore.levelsByJlpt[jlpt] || []
  })
})


const totalWords = computed(() => {
  return allLevels.value.reduce((total, level) => {
    return total + level.words.length
  }, 0)
})


const learnedWords = computed(() => {
  return allLevels.value.reduce((total, level) => {
    const record = appStore.getLevelRecord(level)


    if (record.clearCount >= 1) {
      return total + level.words.length
    }


    return total
  }, 0)
})


const completedWords = computed(() => {
  return allLevels.value.reduce((total, level) => {
    const record = appStore.getLevelRecord(level)


    if (record.clearCount >= 7) {
      return total + level.words.length
    }


    return total
  }, 0)
})


const totalClearCount = computed(() => {
  return allLevels.value.reduce((total, level) => {
    const record = appStore.getLevelRecord(level)


    return total + Math.min(record.clearCount, 7)
  }, 0)
})


const favoriteCount = computed(() => {
  return appStore.favoriteWordIds.length
})


const completedPercent = computed(() => {
  if (totalWords.value === 0) return 0


  return Math.floor(
    completedWords.value / totalWords.value * 100
  )
})


const jlptStats = computed(() => {
  return jlptList.map(jlpt => {
    const levels = appStore.levelsByJlpt[jlpt] || []


    let total = 0
    let learned = 0
    let completed = 0


    for (const level of levels) {
      const record = appStore.getLevelRecord(level)
      const wordCount = level.words.length


      total += wordCount


      if (record.clearCount >= 1) {
        learned += wordCount
      }


      if (record.clearCount >= 7) {
        completed += wordCount
      }
    }


    const percent = total === 0
      ? 0
      : Math.floor(completed / total * 100)


    return {
      jlpt,
      total,
      learned,
      completed,
      percent
    }
  })
})
</script>


<template>
  <div class="panel-mask" @click="emit('close')">
    <section class="record-panel" @click.stop>
      <header class="panel-header">
        <div>
          <h2>學習記錄</h2>
          <p>看看村莊到底蓋了多少，不再靠感覺幻想。</p>
        </div>


        <button
          class="close-btn"
          @click="emit('close')"
        >
          ×
        </button>
      </header>


      <div class="main-stats">
        <div class="stat-card learned">
          <span>背過單字</span>


          <strong>
            {{ learnedWords }}
          </strong>


          <small>
            / {{ totalWords }}
          </small>
        </div>


        <div class="stat-card completed">
          <span>背完單字</span>


          <strong>
            {{ completedWords }}
          </strong>


          <small>
            / {{ totalWords }}
          </small>
        </div>
      </div>


      <div class="extra-stats">
        <div>
          <span>累積通關</span>
          <strong>{{ totalClearCount }} 次</strong>
        </div>


        <div>
          <span>收藏單字</span>
          <strong>{{ favoriteCount }} 個</strong>
        </div>
      </div>


      <section class="overall-progress">
        <div class="progress-header">
          <span>整體完成度</span>
          <strong>{{ completedPercent }}%</strong>
        </div>


        <div class="progress-track">
          <div
            class="progress-value"
            :style="{ width: completedPercent + '%' }"
          ></div>
        </div>
      </section>


      <section class="jlpt-section">
        <h3>各村莊進度</h3>


        <article
          v-for="stat in jlptStats"
          :key="stat.jlpt"
          class="jlpt-row"
        >
          <div class="jlpt-name">
            {{ stat.jlpt }}
          </div>


          <div class="jlpt-content">
            <div class="jlpt-numbers">
              <span>
                背過 {{ stat.learned }}/{{ stat.total }}
              </span>


              <span>
                背完 {{ stat.completed }}/{{ stat.total }}
              </span>
            </div>


            <div class="small-progress-track">
              <div
                class="small-progress-value"
                :style="{ width: stat.percent + '%' }"
              ></div>
            </div>
          </div>
        </article>
      </section>
    </section>
  </div>
</template>


<style scoped>
.panel-mask {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
}


.record-panel {
  width: 100%;
  max-height: 86%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 20px;
  background: #fffdf8;
  border-radius: 26px 26px 0 0;
  box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.16);
}


.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}


.panel-header h2 {
  margin: 0 0 4px;
  font-size: 22px;
  color: #3d352f;
}


.panel-header p {
  margin: 0;
  font-size: 12px;
  color: #8a8178;
  line-height: 1.4;
}


.close-btn {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border: none;
  border-radius: 50%;
  background: #f0ece5;
  color: #555;
  font-size: 26px;
  cursor: pointer;
}


.main-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 10px;
}


.stat-card {
  padding: 16px 12px;
  border-radius: 18px;
  text-align: center;
}


.stat-card.learned {
  background: #edf9fb;
  border: 1px solid #ccecef;
}


.stat-card.completed {
  background: #fff5cf;
  border: 1px solid #f1dea0;
}


.stat-card span {
  display: block;
  margin-bottom: 5px;
  font-size: 12px;
  color: #756b61;
}


.stat-card strong {
  font-size: 28px;
  color: #3d352f;
}


.stat-card small {
  margin-left: 3px;
  font-size: 12px;
  color: #8a8178;
}


.extra-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}


.extra-stats div {
  padding: 11px 12px;
  border-radius: 14px;
  background: #f6f2ec;
  text-align: center;
}


.extra-stats span {
  display: block;
  margin-bottom: 3px;
  font-size: 11px;
  color: #8a8178;
}


.extra-stats strong {
  font-size: 15px;
  color: #3d352f;
}


.overall-progress {
  margin-bottom: 20px;
}


.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 7px;
  font-size: 13px;
  color: #5f554d;
}


.progress-track,
.small-progress-track {
  overflow: hidden;
  background: #ebe5dc;
  border-radius: 999px;
}


.progress-track {
  height: 10px;
}


.progress-value {
  height: 100%;
  background: #e5b949;
  border-radius: inherit;
  transition: width 0.25s ease;
}


.jlpt-section h3 {
  margin: 0 0 10px;
  font-size: 15px;
  color: #3d352f;
}


.jlpt-row {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 10px;
  align-items: center;
  padding: 11px 0;
  border-bottom: 1px solid #eee7dd;
}


.jlpt-row:last-child {
  border-bottom: none;
}


.jlpt-name {
  font-size: 16px;
  font-weight: 800;
  color: #2d9fb0;
}


.jlpt-content {
  min-width: 0;
}


.jlpt-numbers {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 11px;
  color: #756b61;
}


.small-progress-track {
  height: 6px;
}


.small-progress-value {
  height: 100%;
  background: #2d9fb0;
  border-radius: inherit;
  transition: width 0.25s ease;
}
</style>