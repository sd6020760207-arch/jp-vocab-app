import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  let page = ref("menu");//控制頁面一打開來就是menu
  let levels = ref([]);//存API抓來的單字資料
  let selectedLevel = ref(null);//選關卡之後的單字
  let mode = ref(null);//單字卡狀態
  let reviewWord = ref(null);//儲存上一個關卡的單字
  let gameState = ref(null);//遊戲暫停後狀態
  let lastWord = ref(null);
  let wordDetailList = ref([]);//單字總表的單字資料
  let wordDetailIndex = ref(0);//單字總表的單字卡位置
  let selectedJlpt = ref("N5");//村莊關卡
  let levelsByJlpt = ref({//字庫完整資料
    N5: [],
    N4: []
  })


  async function loadJlptLevels(jlpt) {
    if (levelsByJlpt.value[jlpt].length > 0) {
      return levelsByJlpt.value[jlpt]
    }//API抓過資的話就直接回傳資料就好


    const response = await fetch(`/dist/${jlpt}.json`)//沒抓過的話就去抓
    const data = await response.json()//取出json


    levelsByJlpt.value[jlpt] = data.levels//存到字庫資料


    return data.levels
}



  async function changeJlpt(jlpt) {
    selectedJlpt.value = jlpt//選擇的村莊等級


    const loadedLevels = await loadJlptLevels(jlpt)
    
    levels.value = loadedLevels//抓到的API資料丟給levels渲染畫面

    page.value = 'menu'//版面切到主選單
}


  let backCard = function(payload){
    page.value = "card"
    reviewWord.value = payload.lastWord;
    mode.value = "review"
    gameState.value = payload;
}

  let backMenu = function(){
    page.value = 'menu'
    reviewWord.value = null;
    mode.value = null;
    gameState.value = null;
    lastWord.value = null;
} 

  let startGame = function(){
    playSound("/sounds/button.mp3");
    page.value='game';
}
  function playSound(src) {
    const audio = new Audio(src);
    audio.volume = 0.3;
    audio.play();
}//播放音效
  //Menu選了關卡後會回傳關卡物件進去跑這個涵式
  
  let startLevel = function(level){
    selectedLevel.value = level;//選擇的關卡資料傳到selectedLevel.value
    page.value = "card";//頁面ID切斷成page
    mode.value = "study"//選擇關卡後的單字卡要能上下切換
    playSound("/sounds/button.mp3");
};

  function wordList(){
    page.value = "wordList"
  }

  let openWordDetail = function(list, index) {
    wordDetailList.value = list
    //這裡會接收到allWords的陣列資料
    //格式是陣列裡面包了所有單字
    wordDetailIndex.value = index
    //這裡會接收到是第幾個單子抓出位置
    page.value = 'wordDetail'
    //切換到單字總表的單字卡
}


  return { 
    page, levels, selectedLevel, mode, reviewWord, gameState,
    lastWord, wordDetailList, wordDetailIndex, selectedJlpt, levelsByJlpt,
    startLevel, startGame, backMenu, backCard, 
    wordList,openWordDetail, changeJlpt, loadJlptLevels}
})
