<script setup>
import { ref ,onMounted} from 'vue';
import GamePage from './GamePage.vue';
import MenuPage from './MenuPage.vue';
import CardPage from './CardPage.vue';
import { useAppStore } from './stores/appStore'

const appStore = useAppStore();

onMounted(
async function loadLevels() {
  const response = await fetch("/levels.json");//從API那顛取得資料
  const data = await response.json();//等待資料拿到後六架json格式的東西放進變數data
  appStore.levels = data.levels;//把變數data裡面兩個關卡放進變數levels
});

</script>

<template>
  <nav class="app-wrap">
    <!--:levels="levels"
    左邊是連接MenuPage.vue
    裡面的levels: Array的levels
    右邊的是父層資料的levels-->
    <MenuPage
      v-if="appStore.page === 'menu'"
    />

    <GamePage
      v-else-if="appStore.page === 'game'"
    />

    <CardPage
      v-else-if="appStore.page === 'card'"
    />
  </nav>
</template>
<style scoped>
.app-wrap {
  font-family: Arial, "Noto Sans TC", sans-serif;
  max-width: 720px;
  margin: 24px auto;
  padding: 0 16px;
}


</style>