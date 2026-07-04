<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from './stores/appStore'
import VillagePanel from './VillagePanel.vue'//村莊
import SettingsPanel from './SettingsPanel.vue'
import LevelInfoPanel from './LevelInfoPanel.vue'
import RecordPanel from './RecordPanel.vue'
const appStore = useAppStore()
const showLevelInfoPanel = ref(false)
const infoLevel = ref(null)
const showRecordPanel = ref(false)

const showVillagePanel = ref(false)//村莊選取頁面開關
const showSettingsPanel = ref(false)

const villageStats = computed(() => {//抓取總破關數等資料
  const levels = appStore.levels
  const totalLevels = levels.length
  const maxClearCount = totalLevels * 7


  let startedCount = 0
  let completedCount = 0
  let totalClearCount = 0


  for (const level of levels) {
    const record = appStore.getLevelRecord(level)
    const clearCount = Math.min(record.clearCount, 7)


    if (clearCount >= 1) {
      startedCount++
    }


    if (clearCount >= 7) {
      completedCount++
    }


    totalClearCount += clearCount
  }


  return {
    totalLevels,
    startedCount,
    completedCount,
    totalClearCount,
    maxClearCount
  }
})

const levelIcons = [
  '', // 0 次：空地
  '🌱', // 1 次：發芽
  '🧱', // 2 次：木材
  '⛺', // 3 次：帳篷
  '🏗️', // 4 次：小屋
  '🏠', // 5 次：房子
  '🏡', // 6 次：大房子
  '🏰'  // 7 次：完成
]

function openRecordPanel() {
  showRecordPanel.value = true
  playSound("/sounds/button.mp3")
}

function getLevelIcon(level) {//看過關地幾次對應顯示的圖案
  const record = appStore.getLevelRecord(level)
  const clearCount = Math.min(record.clearCount, 7)


  return levelIcons[clearCount]
}

function isLevelCompleted(level) {//過完7次回傳true
  const record = appStore.getLevelRecord(level)
  return record.completed
}


function getLevelClearText(level) {//顯示過關幾次
  const record = appStore.getLevelRecord(level)
  return `${record.clearCount} / 7`
}

function openLevelInfo(level) {//打開關卡面板
  infoLevel.value = level//關卡
  showLevelInfoPanel.value = true//面板開關
  playSound("/sounds/button.mp3");
}

function closeLevelInfo() {//關閉關卡資訊面板
  showLevelInfoPanel.value = false
  infoLevel.value = null
}

function startSelectedLevel() {
  appStore.startLevel(infoLevel.value)//開始關卡
  closeLevelInfo()//關閉關卡資訊面板
}

function playSound(src) {//播放音效
  const audio = new Audio(src);
  audio.volume = 0.2;
  audio.play();
}

function showVillagePanelButtun(){//卡起村莊選擇面板
  showVillagePanel.value = true;
  playSound("/sounds/button.mp3");
}

function showSettingsPanelButtun(){//開啟設定面板
  showSettingsPanel.value = true;
  playSound("/sounds/button.mp3");
}

function wordList(){//開啟字庫
  playSound("/sounds/button.mp3");
  appStore.page = "wordList"
}

function getLevelClearCount(level) {//抓過關次數
  const record = appStore.getLevelRecord(level)
  return Math.min(record.clearCount, 7)
}

</script>

<template>
  <div class="village-page">
    <header class="top-bar">
      <div class="title-block">
        <h1>{{appStore.selectedJlpt}}日文村莊</h1>
        <p>一起建造你的單字村莊吧！🌸</p>
      </div>
    </header>

    <section class="status-card">
      <div class="status-item">
        <span>拓荒地塊</span>
        <strong>
          {{ villageStats.startedCount }}/{{ villageStats.totalLevels }}
        </strong>
      </div>

      <div class="status-item">
        <span>完成建造</span>
        <strong>
          {{ villageStats.completedCount }}/{{ villageStats.totalLevels }}
        </strong>
      </div>

      <div class="status-item">
        <span>建造進度</span>
        <strong>
          {{ villageStats.totalClearCount }}/{{ villageStats.maxClearCount }}
        </strong>
      </div>
    </section>

    <main class="map-card">
      <div class="map-title">
        <div class="house-icon">🏰</div>
        <h2>選擇地塊</h2>
        <p>建設你的村莊，開始學習單字吧！</p>
      </div>

      <div class="tile-grid">
        <button
          v-for="level in appStore.levels"
          :key="level.id"
          class="level-node"
          :class="{ completed: isLevelCompleted(level) }"
          @click="openLevelInfo(level)"
          >
          <div class="level-icon">
            <div class="level-icon">
            <span
              v-if="getLevelClearCount(level) === 0"
              class="empty-land"
            ></span>
            <span v-else>
              {{ getLevelIcon(level) }}
            </span>
          </div>

          </div>

          <div class="level-number">
            {{ level.id }}
          </div>

          <div class="level-clear">
            {{ getLevelClearText(level) }}
          </div>
        </button>
      </div>
    </main>

    <div class="tanuki-talk">
      <div class="tanuki">🦝</div>
      <div class="bubble">選擇一塊地塊開始拓荒吧!</div>
    </div>

    <nav class="bottom-nav">
      <button @click="showVillagePanelButtun()" class="active">
        <span class="nav-icon">⛩</span>
        <span>村莊</span>
      </button>

      <button @click = wordList>
        <span class="nav-icon">📖</span>
        <span>字庫</span>
      </button>

      <button @click = "openRecordPanel">
        <span class="nav-icon">📊</span>
        <span>記錄</span>
      </button>

      <button  @click="showSettingsPanelButtun()">
        <span class="nav-icon">⚙</span>
        <span>設定</span>
      </button>
    </nav>

    <VillagePanel
      v-if="showVillagePanel"
      @close="showVillagePanel = false"
    />
    <RecordPanel
      v-if="showRecordPanel"
      @close="showRecordPanel = false"
    />
    <SettingsPanel
      v-if="showSettingsPanel"
      @close="showSettingsPanel = false"
    />
    <LevelInfoPanel
      v-if="showLevelInfoPanel && infoLevel"
      :level="infoLevel"
      @close="closeLevelInfo"
      @start="startSelectedLevel"
    />

  </div>
  
</template>

<style scoped>
.village-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: Arial, "Noto Sans TC", sans-serif;
  background:
    radial-gradient(circle at 12% 8%, rgba(244, 190, 198, 0.35), transparent 25%),
    radial-gradient(circle at 95% 18%, rgba(169, 194, 153, 0.28), transparent 28%),
    linear-gradient(180deg, #fffaf3 0%, #fbfaf6 55%, #f7f2e8 100%);
  padding: 18px 16px 78px;
  box-sizing: border-box;
}

.village-page::before {
  content: "";
  position: absolute;
  left: -8px;
  top: 40px;
  width: 112px;
  height: 90px;
  background: rgba(192, 115, 72, 0.14);
  border-radius: 0 0 40px 0;
  transform: skewX(-8deg);
}

.village-page::after {
  content: "🎋";
  position: absolute;
  right: 18px;
  top: 74px;
  font-size: 52px;
  opacity: 0.28;
}

.top-bar {
  position: relative;
  z-index: 1;
  justify-content: space-between;
  align-items: flex-start;
}

.title-block {
  text-align: center;
}

.title-block h1 {
  margin: 4px 0 4px;
  font-size: 28px;
  letter-spacing: 3px;
  color: #3f352b;
}

.title-block p {
  margin: 0;
  font-size: 13px;
  color: #6f665c;
}

.status-card {
  position: relative;
  z-index: 1;
  margin: 18px auto 14px;
  height: 66px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  text-align: center;
}

.status-item span {
  display: block;
  font-size: 11px;
  color: #8a8178;
}

.status-item strong {
  font-size: 18px;
  color: #3f352b;
}

.map-card {
  position: relative;
  z-index: 1;
  height: 470px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(210, 205, 195, 0.75);
  border-radius: 28px;
  padding: 15px 13px;
  box-sizing: border-box;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.08);


  overflow: hidden;
  display: flex;
  flex-direction: column;
}


.map-title {
  text-align: center;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.house-icon {
  font-size: 20px;
}

.map-title h2 {
  margin: 2px 0 3px;
  font-size: 22px;
  color: #3f352b;
}

.map-title p {
  margin: 0;
  font-size: 12px;
  color: #777;
}

.tile-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;


  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-content: start;
  gap: 6px;


  width: 100%;
  box-sizing: border-box;
  padding: 0 4px 18px 0;
}


.tile {
  height: 70px;
  border-radius: 14px;
  border: 1px solid #ded8cd;
  background: rgba(255, 255, 255, 0.84);
  position: relative;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  padding: 5px;
}

.tile-number {
  font-size: 16px;
  color: #3f352b;
}

.tile-body {
  margin-top: 0;
}

.house {
  font-size: 23px;
  line-height: 1;
}

.sign {
  display: inline-block;
  margin-top: 6px;
  padding: 3px 5px;
  border-radius: 6px;
  background: #b9854f;
  color: white;
  font-size: 10px;
}

.grass {
  font-size: 20px;
  opacity: 0.8;
}

.stars {
  position: absolute;
  bottom: 4px;
  left: 0;
  right: 0;
  color: #f3b62d;
  font-size: 10px;
}

.tile.locked {
  opacity: 0.52;
  background: rgba(245, 245, 242, 0.9);
  cursor: not-allowed;
}

.lock {
  margin-top: 6px;
  font-size: 20px;
}

.tile.current {
  border-color: #f2ca5c;
  box-shadow: 0 0 0 4px rgba(242, 202, 92, 0.24);
  background: rgba(255, 250, 224, 0.95);
}

.tanuki-talk {
  position: absolute;
  z-index: 2;
  left: 18px;
  bottom: 78px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tanuki {
  font-size: 46px;
}

.bubble {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  padding: 10px 14px;
  font-size: 13px;
  color: #5d534a;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.bottom-nav {
  position: absolute;
  z-index: 3;
  left: 16px;
  right: 16px;
  bottom: 14px;
  height: 58px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 22px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  align-items: center;
}

.bottom-nav button {
  border: none;
  background: transparent;
  color: #8a8178;
  font-size: 19px;
}

.bottom-nav .nav-icon {
  display: block;
  font-size: 20px;
  line-height: 1;
}

.bottom-nav button span:last-child {
  display: block;
  font-size: 11px;
  margin-top: 3px;
}

.bottom-nav button.active {
  color: #b9854f;
}

.level-node {
  width: 100%;
  height: 66px;
  min-width: 0;
  border: none;
  border-radius: 13px;
  background: #fff8ec;
  border: 1px solid #eadfcd;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.055);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  padding: 4px 2px;
  box-sizing: border-box;
}

.level-icon {
  font-size: 25px;
  line-height: 1;
}


.level-number {
  font-size: 12px;
  font-weight: 800;
  color: #4b4036;
  line-height: 1.1;
}


.level-clear {
  font-size: 10px;
  color: #8b7d6f;
  line-height: 1.1;
}


.level-node.completed {
  background: #fff3bf;
  border-color: #f7d95d;
  box-shadow: 0 4px 12px rgba(247, 217, 93, 0.32);
}


.level-node.completed .level-clear {
  color: #b88900;
  font-weight: 800;
}

.tile-grid::-webkit-scrollbar {
  width: 4px;
}


.tile-grid::-webkit-scrollbar-thumb {
  background: rgba(120, 100, 80, 0.25);
  border-radius: 999px;
}


.tile-grid::-webkit-scrollbar-track {
  background: transparent;
}

.empty-land {
  display: block;
  width: 28px;
  height: 22px;
  border-radius: 7px;
  background:
    linear-gradient(135deg, rgba(255,255,255,0.25) 0 25%, transparent 25% 50%, rgba(255,255,255,0.18) 50% 75%, transparent 75%),
    #c89462;
  background-size: 8px 8px;
  border: 2px solid #8f6848;
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.25),
    0 2px 4px rgba(0, 0, 0, 0.12);
}

</style>