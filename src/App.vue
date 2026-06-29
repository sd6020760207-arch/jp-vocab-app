<script setup>
import { onMounted } from 'vue'
import GamePage from './GamePage.vue'
import MenuPage from './MenuPage.vue'
import CardPage from './CardPage.vue'
import WordListPage from './WordListPage.vue'
import WordDetailPage from './WordDetailPage.vue'
import { useAppStore } from './stores/appStore'
import ResultPage from './ResultPage.vue'

const appStore = useAppStore()

onMounted(async function loadLevels() {
  await appStore.changeJlpt('N5')//畫面一開啟先抓N5資料
})
</script>

<template>
  <div class="browser-stage">
    <div class="phone-frame">
      <div class="app-screen">
        <MenuPage
          v-if="appStore.page === 'menu'"
        />

        <GamePage
          v-else-if="appStore.page === 'game'"
        />

        <CardPage
          v-else-if="appStore.page === 'card'"
        />

        <ResultPage 
          v-else-if="appStore.page === 'result'" 
         />

        <WordListPage
          v-else-if="appStore.page === 'wordList'"
        />

        <WordDetailPage
          v-else-if="appStore.page === 'wordDetail'"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.browser-stage {
  min-height: 100vh;
  background: #e9edf0;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 32px;
  box-sizing: border-box;
  font-family: Arial, "Noto Sans TC", sans-serif;
}

/* 手機外框 */
.phone-frame {
  width: 390px;
  height: 760px;
  background: #111;
  border-radius: 38px;
  padding: 10px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.28);
  box-sizing: border-box;
}

/* 真正 App 畫面 */
.app-screen {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 30px;
  background: #fff;
  position: relative;
}

/* 小螢幕時不要爆版 */
@media (max-width: 480px) {
  .browser-stage {
    align-items: stretch;
    background: #fff;
  }

  .phone-frame {
    width: 100vw;
    height: 100vh;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    background: #fff;
  }

  .app-screen {
    border-radius: 0;
  }
}
</style>