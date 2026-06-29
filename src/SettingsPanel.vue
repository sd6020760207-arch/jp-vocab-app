<script setup>
import { useAppStore } from './stores/appStore'

const appStore = useAppStore()
const emit = defineEmits(['close'])

</script>

<template>
  <div class="panel-mask" @click="emit('close')">
    <div class="settings-panel" @click.stop>
      <div class="panel-header">
        <h2>設定</h2>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>

      <section class="setting-section">
        <div>
          <h3>重製資料</h3>
          <p>清除收藏單字與本機保存資料。</p>
        </div>

        <button class="danger-btn" 
        @click="appStore.clearFavoriteWords(),emit('close')">
          重製資料
        </button>
      </section>
    </div>
  </div>
</template>

<style scoped>
.panel-mask {
  position: absolute;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.28);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.settings-panel {
  width: 100%;
  background: #fffdf8;
  border-radius: 24px 24px 0 0;
  padding: 20px;
  box-sizing: border-box;
  box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.16);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.panel-header h2 {
  margin: 0;
  font-size: 22px;
  color: #3d352f;
}

.close-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: #f0ece5;
  color: #555;
  font-size: 26px;
  cursor: pointer;
}

.setting-section {
  border: 1px solid #e6e0d8;
  border-radius: 16px;
  background: #fff;
  padding: 16px;
}

.setting-section h3 {
  margin: 0 0 6px;
  font-size: 18px;
  color: #3d352f;
}

.setting-section p {
  margin: 0 0 14px;
  font-size: 14px;
  color: #777;
  line-height: 1.5;
}

.danger-btn {
  width: 100%;
  height: 42px;
  border: none;
  border-radius: 999px;
  background: #e85d75;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
</style>
