# Catch Duck H5 技术方案与前端目录设计

## 1. 技术定位

本项目改为 `H5` 实现后，建议采用：

- 渲染框架：`Phaser 3`
- 开发语言：`TypeScript`
- 构建工具：`Vite`
- 配置格式：`JSON`
- UI 方案：`Phaser UI + 少量 DOM Overlay`

目标不是做真实 3D，而是做“看起来像 3D 堆叠”的 `2.5D/伪 3D` 方案。这样能保留“翻找杂物 + 底部槽位三消”的核心体验，同时把开发复杂度、包体和适配成本降下来。

## 2. 为什么 H5 适合这个项目

- 适合快速试错，改玩法和调关卡快
- 更容易做分享传播和小游戏投放
- 包体更轻，首开压力更小
- 前端工程化、埋点、活动页、广告接入都更顺手
- 后续如需接微信小游戏、支付宝小游戏，也比 Unity 方案轻

## 3. 推荐工程目录

```text
catch-duck-h5/
  public/
    assets/
      audio/
      images/
      atlases/
      levels/
  src/
    main.ts
    app/
      config/
        gameConfig.ts
        viewConfig.ts
      boot/
        preloadAssets.ts
      router/
        sceneKeys.ts
    scenes/
      BootScene.ts
      HomeScene.ts
      GameScene.ts
      ResultScene.ts
    gameplay/
      board/
        BoardManager.ts
        BoardLayout.ts
        OcclusionResolver.ts
      items/
        ItemEntity.ts
        ItemFactory.ts
        ItemTypes.ts
      tray/
        TrayManager.ts
        TraySlot.ts
      boosters/
        BoosterManager.ts
      level/
        LevelLoader.ts
        LevelGenerator.ts
      flow/
        GameFlowController.ts
        WinLoseChecker.ts
    ui/
      hud/
        HudView.ts
        TrayView.ts
        BoosterBar.ts
      panels/
        PausePanel.ts
        ResultPanel.ts
    data/
      models/
        LevelConfig.ts
        ItemConfig.ts
        BoosterConfig.ts
      repositories/
        LevelRepository.ts
    systems/
      audio/
        AudioManager.ts
      save/
        SaveManager.ts
      analytics/
        AnalyticsManager.ts
      animation/
        TweenPresets.ts
    utils/
      random.ts
      array.ts
      depth.ts
```

## 4. 场景设计

### 4.1 BootScene

职责：

- 初始化 Phaser 游戏配置
- 预加载基础资源
- 初始化本地存档
- 跳转到首页

### 4.2 HomeScene

职责：

- 显示开始按钮
- 显示当前最高关卡
- 进入游戏主场景

首版可以极简，只保留：

- 游戏标题
- 开始按钮
- 当前解锁关卡

### 4.3 GameScene

职责：

- 加载关卡配置
- 生成物体堆
- 处理点击、入槽、匹配、失败、胜利
- 驱动 HUD 和道具逻辑

这是整个项目的主战场。

### 4.4 ResultScene

职责：

- 展示胜利或失败结果
- 提供重开 / 下一关

首版也可以不单独做场景，而是在 `GameScene` 中用弹层处理。

## 5. 核心玩法实现思路

## 5.1 伪 3D 堆叠

不要做真 3D 模型堆叠，改成以下实现：

- 每个物体是一张 2D sprite
- 每个物体拥有：
  - `x`
  - `y`
  - `stackLayer`
  - `depth`
  - `itemType`
  - `isCollected`
- 渲染时根据 `y + stackLayer` 计算深度
- 屏幕上看起来是上层压住下层

这样可以模拟出“堆在盆里”的效果。

## 5.2 遮挡判定

核心不是物理碰撞，而是“哪个物体当前可点”。

建议规则：

- 每个物体配置一个简化包围盒
- 如果存在另一个更高层物体与它的顶部投影区域重叠，则该物体不可点
- 只允许最上层暴露物体响应点击

简化实现：

1. 按 `stackLayer` 从高到低排序
2. 逐个计算遮挡关系
3. 给每个物体打上 `isBlocked` 标记
4. 被挡住的物体降低透明度或加灰

## 5.3 点击入槽

点击一个可选物体后：

1. 锁定交互，避免连点重复触发
2. 物体执行 tween 飞入底部槽位
3. 到达后加入 `TrayManager`
4. `TrayManager` 检查是否凑齐 3 个同类
5. 若满足则执行消除动画
6. 若槽位已满则失败

## 5.4 三消规则

首版规则：

- 底部槽位数：`7`
- 匹配数量：`3`
- 匹配成功后移除该组物体
- 清空场景则胜利

## 6. 数据结构设计

### 6.1 ItemConfig

```ts
export interface ItemConfig {
  id: string;
  name: string;
  spriteKey: string;
  width: number;
  height: number;
  hitRadius?: number;
  category?: string;
}
```

### 6.2 LevelConfig

```ts
export interface LevelConfig {
  id: number;
  trayCapacity: number;
  matchCount: number;
  boardRadius: number;
  items: Array<{
    itemId: string;
    count: number;
  }>;
  layoutSeed?: number;
  boosters?: string[];
}
```

### 6.3 RuntimeItemState

```ts
export interface RuntimeItemState {
  uid: string;
  itemId: string;
  x: number;
  y: number;
  stackLayer: number;
  depth: number;
  isBlocked: boolean;
  isCollected: boolean;
}
```

## 7. 核心类设计稿

### 7.1 GameFlowController

职责：

- 管理一局游戏状态
- 驱动开始、暂停、胜利、失败、重开
- 协调 Board、Tray、UI、Boosters

建议方法：

```ts
class GameFlowController {
  startLevel(levelId: number): void;
  restartLevel(): void;
  handleItemSelected(itemId: string): void;
  handleWin(): void;
  handleLose(): void;
}
```

### 7.2 BoardManager

职责：

- 管理场景中的所有物体
- 生成布局
- 更新物体可点击状态
- 处理单个物体被拿走后的布局刷新

建议方法：

```ts
class BoardManager {
  build(level: LevelConfig): void;
  getSelectableItems(): ItemEntity[];
  removeItem(item: ItemEntity): void;
  refreshBlockedState(): void;
  getRemainingCount(): number;
}
```

### 7.3 OcclusionResolver

职责：

- 计算物体间的遮挡关系
- 输出每个物体当前是否被挡住

建议方法：

```ts
class OcclusionResolver {
  resolve(items: RuntimeItemState[]): Map<string, boolean>;
}
```

### 7.4 ItemEntity

职责：

- 单个物体的显示和交互
- 响应点击
- 播放入槽动画
- 切换 blocked / selectable / collected 状态

建议方法：

```ts
class ItemEntity extends Phaser.GameObjects.Container {
  bind(data: RuntimeItemState): void;
  setBlocked(blocked: boolean): void;
  playCollectTo(targetX: number, targetY: number): Promise<void>;
}
```

### 7.5 TrayManager

职责：

- 管理底部槽位数据
- 处理插入、消除、容量判定
- 向 UI 输出当前槽位状态

建议方法：

```ts
class TrayManager {
  addItem(item: RuntimeItemState): TrayResult;
  removeLast(): RuntimeItemState | null;
  getItems(): RuntimeItemState[];
  isFull(): boolean;
}
```

`TrayResult` 可以包含：

- 是否匹配成功
- 匹配到的物体列表
- 当前是否失败

### 7.6 BoosterManager

职责：

- 统一管理撤回、移除、打乱、磁吸
- 校验使用条件
- 消耗次数或货币

建议方法：

```ts
class BoosterManager {
  useUndo(): boolean;
  useShuffle(): boolean;
  useMagnet(): boolean;
  useRemoveOne(): boolean;
}
```

### 7.7 HudView

职责：

- 显示关卡、剩余数量、槽位、按钮
- 将用户点击转成事件

建议方法：

```ts
class HudView {
  updateTray(items: RuntimeItemState[]): void;
  updateRemaining(count: number): void;
  showWin(): void;
  showLose(): void;
}
```

## 8. 首版目录设计建议

如果你要尽快做 MVP，第一版其实不用把结构铺得过深，可以先收成这样：

```text
src/
  main.ts
  scenes/
    BootScene.ts
    HomeScene.ts
    GameScene.ts
  gameplay/
    GameFlowController.ts
    BoardManager.ts
    OcclusionResolver.ts
    TrayManager.ts
    BoosterManager.ts
    ItemEntity.ts
    LevelLoader.ts
  ui/
    HudView.ts
  data/
    levels/
      level-1.json
      level-2.json
```

这个结构更适合 1 人先快速做起来。

## 9. 美术与表现建议

H5 首版建议不要追求高精度 3D 感，而是采用：

- 俯视角或轻斜视角
- 物体带投影
- 统一高光和描边
- 底盘容器做固定背景图
- 物体用 PNG 图集

为了做出“像抓大鹅”的感觉，重点不是建模，而是：

- 物体种类要生活化
- 物体摆放要杂乱
- 遮挡关系要明显
- 点击飞入槽位要顺滑

## 10. 性能建议

H5 首版建议控制：

- 单关总物体数：`40 到 90`
- 同屏可见复杂物体种类：`8 到 12`
- 单张 sprite 尺寸尽量收敛
- 使用图集，减少 draw call
- 动画尽量用 Phaser tween，不要大量自定义逐帧运算

遮挡计算建议：

- 不要每帧全量重算
- 只在这些时机刷新：
  - 开局生成后
  - 拿走一个物体后
  - 打乱后

## 11. 存档与配置

本地存档先用：

- `localStorage`

保存内容：

- 最高解锁关卡
- 是否完成新手引导
- 道具库存
- 音效设置

关卡配置建议放：

- `public/assets/levels/*.json`

这样后面更方便扩量和调关。

## 12. 埋点建议

首版建议埋这些：

- 首页进入
- 点击开始
- 关卡开始
- 关卡胜利
- 关卡失败
- 失败时槽位状态
- 道具使用
- 单局时长

## 13. 开发顺序建议

### 第一步：先打通可玩闭环

- 搭 `BootScene / HomeScene / GameScene`
- 生成一关默认物体堆
- 实现点击入槽
- 实现 3 消
- 实现胜负判定

### 第二步：补体验

- 入槽动画
- 被遮挡态视觉
- HUD
- 重开和下一关

### 第三步：补运营能力

- 本地存档
- 简单音效
- 埋点
- 道具系统

## 14. 风险与规避

### 14.1 技术风险

- 伪 3D 堆叠如果层级规则混乱，会出现“视觉上能点但逻辑上不能点”
- 物体太多时，遮挡计算和点击命中会变复杂
- H5 在低端机上的 tween 和透明叠加过多会掉帧

### 14.2 产品风险

- 太像已有爆款会有视觉同质化问题
- 如果没有足够好的物体素材，产品会显得廉价
- 如果关卡随机性过高，可能出现挫败感过强

## 15. 下一步建议

如果这份方案你认可，下一步最合适的是直接开始做：

1. `Phaser 3 + TypeScript` 的 H5 项目骨架
2. 一版可玩的 `GameScene + BoardManager + TrayManager` 原型代码
3. 首批 `level-1 ~ level-10.json` 关卡配置模板
