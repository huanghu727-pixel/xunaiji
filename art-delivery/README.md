# 素材交接区

这个文件夹用于接收队友已经设计完成的每关素材。除本说明外，里面的交付内容不提交到 Git；AI 正式接入后会放入对应关卡的 `src/levels/level-xx-name/assets/final/`。

目录格式：

```text
art-delivery/
  level-02-forest/
    DELIVERY.md
    bg-main.png
    player-idle.png
    ...
```

文件名和规格必须以目标关卡 `src/levels/level-xx-name/assets/ASSET_SLOTS.md` 为准。完整规则见 `docs/ASSET_HANDOFF_GUIDE.md`。
