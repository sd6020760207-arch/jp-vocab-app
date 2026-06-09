<script setup>
import { computed } from 'vue'
import { useAppStore } from './stores/appStore'

const appStore = useAppStore()

const allWords = computed(() => {//渲染畫面的時候觸發這個涵式
  const result = []

  for (const level of appStore.levels) {//目前五個關卡拆分出來
    for (const word of level.words) {
      result.push({
        ...word,//每關的words放到新的物件
        levelTitle: level.title,//標駐第幾關
        levelId: level.id//標註ID
      })
    }
  }
  return result
  //出來會變成一個陣列，陣列裡面有物件，
  // 每個物件是一個單子，物件裡面是單子的屬性，
  // 全部的單字都放在這個陣列裡面，
})

</script>

<template>
  <div class="word-list-page">
    <header class="page-header">
      <button class="close-btn" @click="appStore.page = 'menu'">×</button>
      <h1>單字總表</h1>
      <div class="header-space"></div>
    </header>

    <section class="word-scroll">
      <article
        v-for="(word, index) in allWords"
        :key="word.levelId + '-' + word.jp"
        class="word-row"
        >
        <div class="word-content">
          <div class="jp">{{ word.jp }}</div>

          <div class="meta">
            <span class="pos">{{ word.pos }}</span>
            <span class="zh">{{ word.zh }}</span>
          </div>
        </div>


        <button
          class="detail-btn"
          @click="appStore.openWordDetail(allWords, index)"
        >
          查看
        </button>
      </article>
    </section>
  </div>
</template>

<style scoped>
.word-list-page {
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
  margin-bottom: 14px;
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

.word-scroll {
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
  padding-bottom: 16px;
}

.word-row {
  background: #fff;
  border: 1px solid #e6e0d8;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}

.jp {
  font-size: 28px;
  color: #2d9fb0;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
}

.meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pos {
  font-size: 14px;
  color: #776f67;
  background: #f2eee8;
  border-radius: 999px;
  padding: 4px 10px;
  flex-shrink: 0;
}

.zh {
  font-size: 18px;
  color: #3d352f;
}

.sound-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(238, 238, 238, 0.92);
  color: #777;
  font-size: 14px;
  cursor: pointer;
}

.card-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(238, 238, 238, 0.92);
  color: #777;
  font-size: 14px;
  cursor: pointer;  
}

.word-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}


.word-content {
  flex: 1;
}


.detail-btn {
  border: none;
  border-radius: 999px;
  background: #2d9fb0;
  color: white;
  padding: 8px 14px;
  font-size: 14px;
  cursor: pointer;
  flex-shrink: 0;
}
.word-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}


.word-content {
  flex: 1;
}


.detail-btn {
  border: none;
  border-radius: 999px;
  background: #2d9fb0;
  color: white;
  padding: 8px 14px;
  font-size: 14px;
  cursor: pointer;
  flex-shrink: 0;
}

</style>
