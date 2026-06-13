<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from './stores/appStore'
import VillagePanel from './VillagePanel.vue'//村莊

const appStore = useAppStore()

const showVillagePanel = ref(false)//村莊選取頁面開關

const tiles = computed(() => {
  const result = []

  for (let i = 1; i <= 20; i++) {
    const level = appStore.levels[i - 1]

    result.push({
      id: i,
      level,
      unlocked: !!level,
      completed: !!level && i < 5,
      current: !!level && i === 5,
    })
  }

  return result
})

function handleTileClick(tile) {
  if (!tile.unlocked) return
  appStore.startLevel(tile.level)
}

function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 0.2;
  audio.play();
}//播放音效

function wordList(){
  playSound("/sounds/button.mp3");
  appStore.page = "wordList"
}
</script>

<template>
  <div class="village-page">
    <header class="top-bar">
      <button class="icon-btn">×</button>

      <div class="title-block">
        <h1>{{appStore.selectedJlpt}}日文村莊</h1>
        <p>一起建造你的單字村莊吧！🌸</p>
      </div>

      <button class="icon-btn">⚙</button>
    </header>

    <section class="status-card">
      <div class="status-item">
        <span>村莊等級</span>
        <strong>Lv.3</strong>
      </div>

      <div class="status-item">
        <span>今日成就</span>
        <strong>12/20</strong>
      </div>

      <div class="status-item">
        <span>小屋進度</span>
        <strong>45%</strong>
      </div>
    </section>

    <main class="map-card">
      <div class="map-title">
        <div class="house-icon">🏠</div>
        <h2>選擇地塊</h2>
        <p>選擇一塊地，開始學習單字吧！</p>
      </div>

      <div class="tile-grid">
        <button
          v-for="tile in tiles"
          :key="tile.id"
          class="tile"
          :class="{
            unlocked: tile.unlocked,
            locked: !tile.unlocked,
            completed: tile.completed,
            current: tile.current
          }"
          @click="handleTileClick(tile)"
        >
          <div class="tile-number">{{ tile.id }}</div>

          <div v-if="tile.unlocked" class="tile-body">
            <div v-if="tile.completed" class="house">🏠</div>
            <div v-else-if="tile.current" class="sign">地塊 {{ tile.id }}</div>
            <div v-else class="grass">🌱</div>
          </div>

          <div v-else class="lock">🔒</div>

          <div v-if="tile.completed" class="stars">★★★</div>
        </button>
      </div>
    </main>

    <div class="tanuki-talk">
      <div class="tanuki">🦝</div>
      <div class="bubble">先從這塊開始吧～</div>
    </div>

    <nav class="bottom-nav">
      <button @click="showVillagePanel = true" class="active">
        <span class="nav-icon">⛩</span>
        <span>村莊</span>
      </button>

      <button @click = wordList>
        <span class="nav-icon">📖</span>
        <span>字庫</span>
      </button>

      <button>
        <span class="nav-icon">♡</span>
        <span>收藏</span>
      </button>

      <button>
        <span class="nav-icon">⚙</span>
        <span>設定</span>
      </button>
    </nav>

    <VillagePanel
  v-if="showVillagePanel"
  @close="showVillagePanel = false"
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
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.icon-btn {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.82);
  font-size: 22px;
  color: #555;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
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
}

.map-title {
  text-align: center;
  margin-bottom: 12px;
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
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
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
</style>