type Replacement = [string, string]

const FILE_REPLACEMENTS: Array<{ match: string; rules: Replacement[] }> = [
  {
    match: '@slidev/client/pages/presenter.vue',
    rules: [
      ['useHead({ title: `Presenter - ${slidesTitle}` })', 'useHead({ title: `簡報者模式 - ${slidesTitle}` })'],
      ['<span op50 px2>Current</span>', '<span op50 px2>目前頁面</span>'],
      ["{ label: 'Slides', value: 'slides' }", "{ label: '簡報畫面', value: 'slides' }"],
      ["{ label: 'Screen Mirror', value: 'mirror' }", "{ label: '螢幕鏡像', value: 'mirror' }"],
      ['End of the presentation', '已到達簡報最後一頁'],
      ['\n          Next\n', '\n          下一頁預覽\n'],
      ['title="Increase font size"', 'title="放大講稿字體"'],
      ['title="Decrease font size"', 'title="縮小講稿字體"'],
      ['title="Edit Notes"', 'title="編輯講稿備忘"'],
    ],
  },
  {
    match: '@slidev/client/pages/overview.vue',
    rules: [
      ['useHead({ title: `Overview - ${slidesTitle}` })', 'useHead({ title: `投影片總覽 - ${slidesTitle}` })'],
      ["'Switch to light mode theme' : 'Switch to dark mode theme'", "'切換淺色模式' : '切換深色模式'"],
      ["'Dark mode' : 'Light mode'", "'深色模式' : '淺色模式'"],
      ['title="Play in new tab"', 'title="在新分頁播放此頁"'],
      ['title="Open in editor"', 'title="在編輯器開啟"'],
      ['title="Edit Note"', 'title="編輯講稿備忘"'],
      ['{{ wordCounts[idx] }} words', '{{ wordCounts[idx] }} 字'],
      ['{{ slides.length }} slides ·', '共 {{ slides.length }} 頁 ·'],
      ['{{ totalClicks + slides.length - 1 }} clicks ·', '{{ totalClicks + slides.length - 1 }} 次切換 ·'],
      ['{{ totalWords }} words', '講稿 {{ totalWords }} 字'],
    ],
  },
  {
    match: '@slidev/client/internals/QuickOverview.vue',
    rules: [
      ['title="Close"', 'title="關閉總覽"'],
      ['title="Slides Overview"', 'title="開啟完整投影片總覽"'],
      ['title="Capture slides as images"', 'title="擷取投影片縮圖"'],
    ],
  },
  {
    match: '@slidev/client/internals/NavControls.vue',
    rules: [
      ["'Close fullscreen' : 'Enter fullscreen'", "'結束全螢幕' : '進入全螢幕'"],
      ['title="Go to previous slide"', 'title="上一頁"'],
      ['title="Go to next slide"', 'title="下一頁"'],
      ['title="Show slide overview"', 'title="投影片快速總覽"'],
      ["'Switch to light mode theme' : 'Switch to dark mode theme'", "'切換淺色模式' : '切換深色模式'"],
      ["'Hide presenter cursor' : 'Show presenter cursor'", "'隱藏講者游標' : '顯示講者游標'"],
      ["'Hide drawing toolbar' : 'Show drawing toolbar'", "'隱藏畫筆工具列' : '顯示畫筆工具列'"],
      ['title="Play Mode"', 'title="返回播放模式"'],
      ['title="Presenter Mode"', 'title="進入簡報者模式"'],
      ["'Hide editor' : 'Show editor'", "'隱藏編輯器' : '顯示編輯器'"],
      ['title="Download as PDF"', 'title="下載 PDF"'],
      ['title="Browser Exporter"', 'title="瀏覽器匯出工具"'],
      ['title="Show info"', 'title="簡報資訊"'],
      ['title="Toggle Presenter Layout"', 'title="切換簡報者版面配置"'],
      ['title="More Options"', 'title="顯示與進階設定"'],
    ],
  },
  {
    match: '@slidev/client/internals/Settings.vue',
    rules: [
      ['title="Invert"', 'title="反轉色彩"'],
      ['title="Brightness"', 'title="畫面亮度"'],
      ['title="Contrast"', 'title="對比度"'],
      ['title="Saturation"', 'title="飽和度"'],
      ['title="Sepia"', 'title="懷舊色調"'],
      ['title="Hue Rotate"', 'title="色相旋轉"'],
      ['title="Slide Scale"', 'title="畫面縮放"'],
      ["{ label: 'Fit', value: 0 }", "{ label: '符合視窗', value: 0 }"],
      ['title="Wake Lock"', 'title="防止螢幕休眠"'],
      ['title="Hide Idle Cursor"', 'title="閒置時隱藏游標"'],
    ],
  },
  {
    match: '@slidev/client/internals/SyncControls.vue',
    rules: [
      ['title="Change sync settings"', 'title="同步控制設定"'],
      ['Slides navigation syncing for ', '投影片換頁同步對象：'],
      ["isPresenter ? 'presenter' : 'viewer'", "isPresenter ? '簡報者端' : '觀眾端'"],
      ['title="Sync Mode"', 'title="同步模式"'],
      ["display: 'Bidirectional Sync'", "display: '雙向同步'"],
      ["display: 'Receive Only'", "display: '僅接收換頁'"],
      ["display: 'Send Only'", "display: '僅發送換頁'"],
      ["display: 'Disable'", "display: '關閉同步'"],
    ],
  },
  {
    match: '@slidev/client/internals/DrawingControls.vue',
    rules: [
      ['title="Draw with stylus"', 'title="畫筆手繪"'],
      ['title="Draw a line"', 'title="繪製直線"'],
      ['title="Draw an arrow"', 'title="繪製箭頭"'],
      ['title="Draw an ellipse"', 'title="繪製圓形／橢圓"'],
      ['title="Draw a rectangle"', 'title="繪製矩形"'],
      ['title="Erase"', 'title="橡皮擦"'],
      ['title="Adjust stroke width"', 'title="調整筆畫粗細"'],
      ['title="Set brush color"', 'title="選擇畫筆顏色"'],
      ['title="Undo"', 'title="復原"'],
      ['title="Redo"', 'title="重做"'],
      ['title="Delete"', 'title="清除全部塗鴉"'],
      ["'Unpin drawing' : 'Pin drawing'", "'取消釘選畫筆列' : '釘選畫筆列'"],
      ["'Drawing pinned' : 'Drawing unpinned'", "'關閉畫筆模式' : '關閉畫筆工具列'"],
    ],
  },
  {
    match: '@slidev/client/internals/Goto.vue',
    rules: [
      ['placeholder="Goto..."', 'placeholder="輸入頁碼或標題跳轉..."'],
    ],
  },
  {
    match: '@slidev/client/internals/ContextMenu.vue',
    rules: [
      [
        'Hold <kbd class="border px1 py0.5 border-main rounded text-primary">Shift</kbd> and right click to open the native context menu',
        '按住 <kbd class="border px1 py0.5 border-main rounded text-primary">Shift</kbd> 再按右鍵可開啟瀏覽器原生選單',
      ],
      ['Disable custom context menu', '停用自訂右鍵選單'],
    ],
  },
  {
    match: '@slidev/client/setup/context-menu.ts',
    rules: [
      ["label: 'Previous Click'", "label: '上一步'"],
      ["label: 'Next Click'", "label: '下一步'"],
      ["label: 'Previous Slide'", "label: '上一頁'"],
      ["label: 'Next Slide'", "label: '下一頁'"],
      ["showEditor.value ? 'Hide editor' : 'Show editor'", "showEditor.value ? '隱藏編輯器' : '顯示編輯器'"],
      ["drawingEnabled.value ? 'Hide drawing toolbar' : 'Show drawing toolbar'", "drawingEnabled.value ? '隱藏畫筆工具列' : '顯示畫筆工具列'"],
      ["label: 'Show slide overview'", "label: '投影片快速總覽'"],
      ["label: 'Exit Presenter Mode'", "label: '離開簡報者模式'"],
      ["label: 'Enter Presenter Mode'", "label: '進入簡報者模式'"],
      ["isFullscreen.value ? 'Close fullscreen' : 'Enter fullscreen'", "isFullscreen.value ? '結束全螢幕' : '進入全螢幕'"],
    ],
  },
  {
    match: '@slidev/client/internals/NoteEditable.vue',
    rules: [
      ["default: 'No notes for this slide'", "default: '此頁尚無講稿備忘'"],
    ],
  },
  {
    match: '@slidev/client/internals/NoteDisplay.vue',
    rules: [
      ["props.placeholder || 'No notes.'", "props.placeholder || '此頁尚無講稿備忘。'"],
    ],
  },
  {
    match: '@slidev/client/internals/ScreenCaptureMirror.vue',
    rules: [
      [
        'Use screen capturing to mirror your main screen back to presenter view.<br>\n        Click the button below and <b>select your other monitor or window</b>.',
        '可使用螢幕擷取功能，將投影主畫面即時鏡像顯示於簡報者視窗。<br>\n        點擊下方按鈕並<b>選擇投影螢幕或視窗</b>。',
      ],
      ['Start Screen Mirroring', '開始螢幕鏡像'],
    ],
  },
]

function slidevZhTwPlugin() {
  return {
    name: 'slidev-zh-tw-i18n',
    enforce: 'pre' as const,
    transformIndexHtml(html: string) {
      return html.replace('<html lang="en">', '<html lang="zh-Hant-TW">')
    },
    transform(code: string, id: string) {
      const normalized = id.replace(/\\/g, '/')
      if (!normalized.includes('@slidev/client/'))
        return null

      let updated = code
      let changed = false

      for (const entry of FILE_REPLACEMENTS) {
        if (!normalized.includes(entry.match))
          continue
        for (const [from, to] of entry.rules) {
          if (updated.includes(from)) {
            updated = updated.replaceAll(from, to)
            changed = true
          }
        }
      }

      return changed ? { code: updated, map: null } : null
    },
  }
}

export default {
  plugins: [slidevZhTwPlugin()],
}
