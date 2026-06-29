<script setup>
import { computed ,onMounted, ref} from 'vue'
import { useAppStore } from './stores/appStore'

const appStore = useAppStore()

const selectedTab = ref('all');//jlpt標籤
const selectedMode = ref('all');//總表、收藏、學過 標籤

onMounted(async () => {//開啟畫面抓全部單字API資料
  await appStore.loadJlptLevels('N5')//抓N5
  await appStore.loadJlptLevels('N4')//抓N4
})


const filteredWords = computed(() => {
  if (selectedMode.value === 'favorite') {
    return allWords.value.filter(word => appStore.isFavorite(word))
  }


  if (selectedMode.value === 'learned') {
    return allWords.value.filter(word => word.levelClearCount >= 1)
  }

  if (selectedMode.value === 'finish') {
    return allWords.value.filter(word => word.levelCompleted)
  }


  return allWords.value
})


const allWords = computed(() => {
  const result = []


  const jlptList = selectedTab.value === 'all'//如果selectedTab.value === 'all'
    ? ['N5', 'N4']//jlptList=['N5', 'N4']
    : [selectedTab.value]//不然就是選擇的那個等級


  for (const jlpt of jlptList) {//all的話就會是N5丟進去跑一次完換N4
    for (const level of appStore.levelsByJlpt[jlpt]) {//把各個等級的關卡一關關放進去跑
      const record = appStore.getLevelRecord(level)

      for (const word of level.words) {//每一個關卡的每個單字拆開放進去跑
        result.push({//每一個單字重組成一個新的物件
          ...word,//原本words的內容
          jlpt,//單字等級
          levelTitle: level.title,//第幾關
          levelId: level.id,//所屬關卡ID
          levelClearCount: record.clearCount,
          levelCompleted: record.completed
        })
      }
    }
  }
  return result //傳出來後會變成全部單字放在一個陣列裡面，會有原本的內容、等級、關卡、ID等屬性
})


</script>

<template>
  <div class="word-list-page">
    <header class="page-header">
      <button class="close-btn" @click="appStore.page = 'menu'">×</button>
      <h1>單字總表</h1>
      <div class="header-space"></div>
    </header>

    <div class="mode-bar">
      <button
        :class="{ active: selectedMode === 'all' }"
        @click="selectedMode = 'all'"
        >
        總表
      </button>


      <button
        :class="{ active: selectedMode === 'favorite' }"
        @click="selectedMode = 'favorite'"
        >
        收藏
      </button>


      <button
        :class="{ active: selectedMode === 'learned' }"
        @click="selectedMode = 'learned'"
        >
        學過
      </button>

      <button
        :class="{ active: selectedMode === 'finish' }"
        @click="selectedMode = 'finish'"
        >
        完成
      </button>
    </div>


    <div class="tab-bar">
    <button
      :class="{ active: selectedTab === 'all' }"
      @click="selectedTab = 'all'"
      >
      All
    </button>

      <button
        :class="{ active: selectedTab === 'N5' }"
        @click="selectedTab = 'N5'"
        >
        N5
      </button>

      <button
        :class="{ active: selectedTab === 'N4' }"
        @click="selectedTab = 'N4'"
        >
        N4
      </button>
  </div>


    <section class="word-scroll">
      <article
        v-for="(word, index) in filteredWords"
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

        <div class="row-actions">
          <button
            class="heart-btn"
            :class="{ active: appStore.isFavorite(word) }"
            @click="appStore.toggleFavorite(word)"
            >
            {{ appStore.isFavorite(word) ? '♥' : '♡' }}
          </button>

          <button
            class="detail-btn"
            @click="appStore.openWordDetail(filteredWords, index)"
            >
            查看
          </button>
        </div>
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


/* 頁首 */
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


/* 上排：總表 / 收藏 / 學過 / 完成，小按鈕 */
.mode-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-bottom: 8px;
  flex-shrink: 0;
}


.mode-bar button {
  border: none;
  border-radius: 999px;
  padding: 7px 0;
  background: #eee8df;
  color: #5f554d;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}


.mode-bar button.active {
  background: #f7d95d;
  color: white;
}


/* 下排：All / N5 / N4，大按鈕 */
.tab-bar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
  flex-shrink: 0;
}


.tab-bar button {
  border: none;
  border-radius: 999px;
  padding: 12px 0;
  background: #eee8df;
  color: #5f554d;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
}


.tab-bar button.active {
  background: #2d9fb0;
  color: white;
}



/* 單字列表滾動區 */
.word-scroll {
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;
  padding-bottom: 16px;
}


/* 單字卡片 */
.word-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  align-items: center;
  background: #fff;
  border: 1px solid #e6e0d8;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}


.word-content {
  min-width: 0;
}


.jp {
  font-size: 28px;
  color: #2d9fb0;
  margin-bottom: 10px;
  line-height: 1.2;
  word-break: keep-all;
}


.meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}


.pos {
  font-size: 13px;
  color: #776f67;
  background: #f2eee8;
  border-radius: 999px;
  padding: 4px 10px;
  flex-shrink: 0;
}


.zh {
  font-size: 17px;
  color: #3d352f;
  line-height: 1.45;
  word-break: keep-all;
}


/* 右側按鈕 */
.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}


.heart-btn {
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


.detail-btn {
  border: none;
  border-radius: 999px;
  background: #2d9fb0;
  color: white;
  padding: 7px 12px;
  font-size: 13px;
  cursor: pointer;
  flex-shrink: 0;
}


/* 之後可能會用到，先留著不礙事 */
.sound-btn,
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
</style>
