# 📦 GitHub Pages 部署指南

按照以下步驟將「數學冒險島」部署到 GitHub Pages，讓全世界都能玩到你的遊戲！

## 📋 前置準備

1. **GitHub 帳號**
   - 如果還沒有，請到 [github.com](https://github.com) 註冊
   - 建議使用你的 Google 帳號快速註冊

2. **安裝 Git**（選擇其中一種方法）
   
   **方法 A：使用 GitHub Desktop（推薦給初學者）**
   - 下載：[desktop.github.com](https://desktop.github.com/)
   - 安裝後用你的 GitHub 帳號登入
   
   **方法 B：使用 Git 命令列**
   - 下載：[git-scm.com](https://git-scm.com/)
   - 安裝時保持預設設定即可

## 🚀 部署步驟

### 方法一：使用 GitHub Desktop（最簡單）

#### 步驟 1：創建 Repository
1. 打開 GitHub Desktop
2. 點擊 `File` → `New Repository`
3. 填寫資訊：
   - **Name**: `math-adventure-island`（或你喜歡的名稱）
   - **Local Path**: 選擇 `d:\anti_workspace` 的上層資料夾
   - 勾選 `Initialize this repository with a README`
4. 點擊 `Create Repository`

#### 步驟 2：添加文件
1. 將以下文件複製到新建的 repository 資料夾：
   - `index.html`
   - `styles.css`
   - `game.js`
   - `README.md`
   - `.gitignore`

#### 步驟 3：提交更改
1. 在 GitHub Desktop 中，你會看到所有文件
2. 在左下角的 `Summary` 欄位輸入：`初始版本 - 數學冒險島遊戲`
3. 點擊 `Commit to main`

#### 步驟 4：發布到 GitHub
1. 點擊 `Publish repository`
2. 確認 repository 名稱
3. **取消勾選** `Keep this code private`（讓它成為公開專案）
4. 點擊 `Publish Repository`

#### 步驟 5：啟用 GitHub Pages
1. 訪問 `https://github.com/你的用戶名/math-adventure-island`
2. 點擊 `Settings`（設定）
3. 在左側選單找到 `Pages`
4. 在 `Source` 下拉選單選擇 `main` 分支
5. 點擊 `Save`
6. 等待 1-2 分鐘，頁面會顯示你的網站網址！

---

### 方法二：使用命令列

#### 步驟 1：初始化 Git Repository
打開命令提示字元（PowerShell），執行：

```bash
cd d:\anti_workspace
git init
git add .
git commit -m "初始版本 - 數學冒險島遊戲"
```

#### 步驟 2：在 GitHub 創建 Repository
1. 訪問 [github.com/new](https://github.com/new)
2. Repository name: `math-adventure-island`
3. 選擇 `Public`
4. **不要**勾選任何初始化選項
5. 點擊 `Create repository`

#### 步驟 3：推送到 GitHub
複製 GitHub 顯示的指令，或執行：

```bash
git remote add origin https://github.com/你的用戶名/math-adventure-island.git
git branch -M main
git push -u origin main
```

#### 步驟 4：啟用 GitHub Pages
1. 在 repository 頁面點擊 `Settings`
2. 左側選單選擇 `Pages`
3. Source 選擇 `main` 分支
4. 點擊 `Save`

---

## ✅ 完成！

你的遊戲現在已經上線了！網址是：

```
https://你的用戶名.github.io/math-adventure-island/
```

例如，如果你的 GitHub 用戶名是 `john123`，網址就是：
```
https://john123.github.io/math-adventure-island/
```

## 🔄 更新遊戲

如果你修改了遊戲，想要更新線上版本：

### 使用 GitHub Desktop：
1. 修改文件後，GitHub Desktop 會自動偵測
2. 輸入更新說明
3. 點擊 `Commit to main`
4. 點擊 `Push origin`

### 使用命令列：
```bash
git add .
git commit -m "更新說明"
git push
```

等待 1-2 分鐘，網站就會自動更新！

## 🎉 分享你的遊戲

現在你可以：
- 把網址分享給朋友和家人
- 在社群媒體上分享
- 讓小朋友們在任何地方都能玩

## ❓ 常見問題

**Q: 網站顯示 404 錯誤？**
A: 等待 5-10 分鐘，GitHub Pages 需要一些時間來建置網站。

**Q: 我更新了代碼，但網站沒變？**
A: 清除瀏覽器快取（Ctrl + F5）或等待幾分鐘。

**Q: 可以使用自己的域名嗎？**
A: 可以！在 GitHub Pages 設定中有 `Custom domain` 選項。

**Q: 遊戲是免費託管的嗎？**
A: 是的！GitHub Pages 完全免費，沒有流量限制。

## 📞 需要幫助？

如果遇到問題，可以：
1. 查看 [GitHub Pages 官方文檔](https://docs.github.com/pages)
2. 在 repository 開 Issue 詢問
3. 搜尋相關教學影片

---

**祝你部署順利！🚀**
