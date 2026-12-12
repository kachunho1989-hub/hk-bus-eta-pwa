# 香港巴士即時 ETA (iPhone PWA)

專為 iPhone 打造的香港巴士實時到站預報 PWA，直接連接香港政府資料一線通（DATA.GOV.HK）官方開放數據 API，毋須後端伺服器，可安裝至 iPhone 主畫面全螢幕使用。

## 支援交通工具及數據源
- **九巴 / 龍運 (KMB / LWB)**：`data.etabus.gov.hk`
- **城巴 (Citybus / CTB)**：`rt.data.gov.hk/v2/transport/citybus`
- **新大嶼山巴士 (NLB / 嶼巴)**：`rt.data.gov.hk/v2/transport/nlb`
- **港鐵全港 10 條路線 (MTR)**：`rt.data.gov.hk/v1/transport/mtr/getSchedule.php`
- **運輸署特別交通消息**：`resource.data.one.gov.hk/td/tc/specialtrafficnews.xml`

## 主要功能
- **港鐵即時延誤監察（新分頁）**：自動掃描全港 10 條港鐵線即時延誤／受阻狀態，有延誤時底部「港鐵」分頁亮起紅點提示並自動將受影響路線置頂；支援查看各站即時下班車時間及月台、收藏常用港鐵站、瀏覽運輸署特別交通消息，以及一按跳轉至替代巴士路線即時 ETA。
- **常用車站收藏**：收藏常用路線及車站，一打開即自動顯示下 3 班實時到站時間及倒數。
- **即時搜尋 + 單手巴士快鍵**：支援路線號碼或目的地搜尋，內建可收合的單手數字／字母快速鍵盤。
- **全路線車站及調轉方向**：九巴路線即時預覽全線各站下班車時間；城巴及嶼巴按站即查；一按調轉往返方向。
- **附近車站定位**：透過 GPS 尋找附近 450 米內九巴／龍運車站及各路線即時班次。
- **iPhone PWA 體驗**：支援 Safe Area、深色／淺色自動主題、繁體中文／English 切換、離線快取及自訂自動更新頻率。

## iPhone 安裝方法
1. 使用 iPhone **Safari** 開啟本網站（GitHub Pages 連結）。
2. 點擊底部工具列的 **分享** 按鈕。
3. 選擇 **「加入主畫面」** → 點擊 **「加入」**。
