## 1. 架构设计

```mermaid
flowchart TD
    "浏览器前端 (React + Vite)" --> "Canvas 渲染层"
    "Canvas 渲染层" --> "像素网格状态管理"
    "像素网格状态管理" --> "操作历史栈 (撤销/重做)"
    "像素网格状态管理" --> "LocalStorage 持久化"
    "像素网格状态管理" --> "Canvas Export (PNG导出)"
```

纯前端单页应用，无后端服务。所有数据存储在浏览器 LocalStorage 中。

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **样式方案**：Tailwind CSS@3
- **构建工具**：Vite
- **状态管理**：React useState + useReducer（操作历史）
- **数据持久化**：浏览器 LocalStorage
- **图片导出**：Canvas API toBlob/toDataURL
- **后端**：无
- **数据库**：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 像素画创作板主页（唯一页面） |

## 4. 核心数据结构

### 4.1 像素网格状态

```typescript
type GridSize = 16 | 32 | 64;

interface PixelGrid {
  size: GridSize;
  cells: string[]; // 长度 = size * size，每个值为颜色字符串或空字符串
}

interface HistoryState {
  past: string[][];   // 历史状态栈
  present: string[];  // 当前状态
  future: string[][]; // 重做状态栈
}

interface SaveData {
  gridSize: GridSize;
  cells: string[];
  timestamp: number;
}
```

### 4.2 工具类型

```typescript
type ToolType = 'brush' | 'eraser' | 'bucket';

interface AppState {
  grid: PixelGrid;
  history: HistoryState;
  currentColor: string;
  currentTool: ToolType;
  showGrid: boolean;
  recentColors: string[];
}
```

## 5. 核心算法

### 5.1 油漆桶填充（Flood Fill）

使用 BFS 广度优先搜索，从点击位置开始，将所有相邻同色像素替换为当前选中颜色。

### 5.2 操作历史

每次绘画操作完成后，将当前 cells 状态推入 past 栈，清空 future 栈。撤销时将 present 推入 future，从 past 弹出作为 present。重做时反向操作。
