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
    N4: [],
    N3: [],
    N2: [],
    N1: [],
  });

  let gameResult = ref(null)


  function setGameResult(result) {
  gameResult.value = result
}


function goResultPage() {
  page.value = 'result'
}

  
  const FAVORITE_WORDS_KEY = 'favoriteWordIds'
  let favoriteWordIds = ref([]);//加入愛心收藏的單字會顯示在個陣列裡

  const LEVEL_RECORDS_KEY = 'levelRecords'
  let levelRecords = ref({})
  //關卡記錄
  
  const CLEAR_COOLDOWNS = [
  12 * 60 * 60 * 1000,      // 第 1 次後：12 小時
  1 * 24 * 60 * 60 * 1000,  // 第 2 次後：1 天
  3 * 24 * 60 * 60 * 1000,  // 第 3 次後：3 天
  7 * 24 * 60 * 60 * 1000,  // 第 4 次後：7 天
  10 * 24 * 60 * 60 * 1000,  // 第 5 次後：10 天
  14 * 24 * 60 * 60 * 1000, // 第 6 次後：14 天
]

  function getLevelId(level) {//給ID
    return `${level.jlpt}-${level.id}`//XE : N5-3
  }

  function loadLevelRecords() {//讀取瀏覽器關卡記錄資料
    const saved = localStorage.getItem(LEVEL_RECORDS_KEY)

    if (saved) {
      levelRecords.value = JSON.parse(saved)
    }
}

  function saveLevelRecords() {//資料存到關卡記錄
    localStorage.setItem(
      LEVEL_RECORDS_KEY,
      JSON.stringify(levelRecords.value)
    )
  }

  function getLevelRecord(level) {//拿取關卡本身記錄
    const levelId = getLevelId(level)

    return levelRecords.value[levelId] || {
      clearCount: 0,
      lastClearedAt: null,
      nextAvailableAt: null,
      completed: false
    }
}

  function recordLevelClear(level) {
    const levelId = getLevelId(level)//拿ID

    const oldRecord = getLevelRecord(level)//讀取舊記錄

    const newClearCount = 
    Math.min(oldRecord.clearCount + 1, 7)//過關次數+1

    const now = Date.now()//拿此刻的時間

    const completed = newClearCount >= 7//看破關次數是不是最後一關

    let nextAvailableAt = null//宣告下次CD後時間，預設null

    if (!completed) {//破關次數7次以內的話
      const cooldown = CLEAR_COOLDOWNS[newClearCount - 1]//破關次數的冷卻時間
      nextAvailableAt = now + cooldown//現在時間+CD時間
    }

    

    levelRecords.value[levelId] = {
      clearCount: newClearCount,
      lastClearedAt: now,
      nextAvailableAt,
      completed
    }

    saveLevelRecords()
}





  async function loadJlptLevels(jlpt) {
    if (levelsByJlpt.value[jlpt].length > 0) {
      return levelsByJlpt.value[jlpt]
    }

    const response = await fetch(`/data/${jlpt}.json`)
    const data = await response.json()

    const normalizedLevels = data.levels.map(level => {
      return {
        ...level,
        jlpt,
        words: level.words.map(word => {
          return {
            ...word,
            jlpt,
            levelId: level.id,
            levelTitle: level.title
          }
        })
      }
    })

  levelsByJlpt.value[jlpt] = normalizedLevels

  return normalizedLevels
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

  function getWordId(word) {
    return `${word.jlpt}-${word.levelId}-${word.jp}`
}//每個單字給他一個標籤給他管理，會像是 N5-2-立つ

  function isFavorite(word) {
    const wordId = getWordId(word)//給標籤
    return favoriteWordIds.value.includes(wordId)
    //wordId接收到的單字有在favoriteWordId陣列裡面的話就是true，反之false
    //就可以用來表示true等於有加入收藏會是true，按鈕顯示紅色愛心
    //反之沒加入蒐藏會是false就顯示透明愛心
}

  function toggleFavorite(word) {
    const wordId = getWordId(word)

    if (favoriteWordIds.value.includes(wordId)) {
      favoriteWordIds.value = favoriteWordIds.value.filter(id => id !== wordId)
    } else {
      favoriteWordIds.value.push(wordId)
    }

    saveFavoriteWords()
  }

  //讀取收藏單字資料
  function loadFavoriteWords() {
    const saved = localStorage.getItem(FAVORITE_WORDS_KEY)
    //讀取瀏覽器中叫FAVORITE_WORDS_KEY的字串，並放到saved裡面
    if (saved) {//如果saved有資料
      favoriteWordIds.value = JSON.parse(saved)
    }//就把它用JSON.parse轉成JS放到JSON.parse裡
  }

  //存取收藏單字資料
  function saveFavoriteWords() {
    localStorage.setItem(//()內的內容忖到瀏覽器上，內容只能是字串(名稱，字串資料)
      FAVORITE_WORDS_KEY,//名稱
      JSON.stringify(favoriteWordIds.value)//字串資料
    )
  }

  function clearFavoriteWords() {
  favoriteWordIds.value = []
  saveFavoriteWords()
  playSound("/sounds/button.mp3")
  }

  function clearLevelRecords() {
  levelRecords.value = {}
  saveLevelRecords()
  playSound("/sounds/button.mp3")
  }


  function debugAdvanceCooldown(level, days = 1) {
    const levelId = getLevelId(level)
    const oldRecord = getLevelRecord(level)

    if (!oldRecord.nextAvailableAt) return

    levelRecords.value[levelId] = {
      ...oldRecord,
      nextAvailableAt: oldRecord.nextAvailableAt - days * 24 * 60 * 60 * 1000
    }
    saveLevelRecords()
}

  loadFavoriteWords();
  loadLevelRecords();


  return { 
    page, levels, selectedLevel, mode, reviewWord, gameState,
    lastWord, wordDetailList, wordDetailIndex, selectedJlpt, 
    levelsByJlpt, favoriteWordIds, FAVORITE_WORDS_KEY,
    LEVEL_RECORDS_KEY, levelRecords, CLEAR_COOLDOWNS,
    gameResult,
    startLevel, startGame, backMenu, backCard, 
    wordList,openWordDetail, changeJlpt, loadJlptLevels,
    getWordId, isFavorite, toggleFavorite, loadFavoriteWords,
    loadFavoriteWords, clearFavoriteWords, getLevelId,
    saveLevelRecords, getLevelRecord, recordLevelClear,
    loadLevelRecords, debugAdvanceCooldown, setGameResult,
    goResultPage, clearLevelRecords}
})
