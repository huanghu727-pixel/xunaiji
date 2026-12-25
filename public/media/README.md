# 片头与片尾视频

- 片头放到 `public/media/intro.mp4`
- 片尾放到 `public/media/outro.mp4`

推荐导出为 MP4（H.264 + AAC），并打开 fast-start。
文件缺失时，游戏会显示占位画面和“继续”按钮，不会卡住流程。
路径、标题与备用视频源在 `src/config/story.ts` 中配置。
