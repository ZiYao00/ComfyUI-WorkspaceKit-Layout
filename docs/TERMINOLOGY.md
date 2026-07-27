# WorkspaceKit Layout terminology

This table is the single source of truth for all user-facing Layout words.
Visible labels are intentionally short because command surfaces are icon-led;
the matching tooltip states the exact operation. Command IDs remain stable and
are not translated.

| Concept | English label | Chinese label | Semantic rule |
| --- | --- | --- | --- |
| Layout module | Layout | 排版 | The hosted tab is `📐 Layout` / `📐 排版`; the standalone sidebar title remains `WorkspaceKit Layout` / `WorkspaceKit 排版`. |
| Align left / right | Align Left / Align Right | 左对齐 / 右对齐 | Align the visible left or right edges of the complete selection. |
| Align top / bottom | Align Top / Align Bottom | 顶端对齐 / 底端对齐 | Align the visible top or bottom edges of the complete selection. |
| Centre alignment | Align Horizontal Centers / Align Vertical Centers | 水平居中 / 垂直居中 | Align the corresponding visible centres of the complete selection. |
| Distribution | Distribute Horizontal Spacing / Distribute Vertical Spacing | 水平均匀分布 / 垂直均匀分布 | Preserve the visible outer bounds and make the intervening visible gaps equal. |
| Size matching | Match Largest Width, Match Smallest Width, Match Largest Height, Match Smallest Height | 统一为最大宽度、统一为最小宽度、统一为最大高度、统一为最小高度 | The current legacy size commands use saved node size, not collapsed visual size. |
| Floating toolbar modes | Floating Toolbar (Pinned), Floating Toolbar (On Selection), Top Toolbar | 浮动工具条（固定显示）、浮动工具条（随选区显示）、顶部工具栏 | These are presentation modes, not different command behaviours. |
| Global control visibility | Hide Layout Controls / Show Layout Controls | 隐藏排版控件 / 显示排版控件 | This is an explicit user visibility choice, separate from the selected presentation mode. |
| Panel content areas | Title and Status / Controls / Command Content | 标题与状态区 / 控制区 / 命令内容区 | These are user-facing descriptions for the B (Header / Context), C (Controls), and D (Content) slots. The slot names remain implementation terminology. |

## Writing rules

1. Use `Layout` / `排版` for the module; do not mix in `Aligner` or a copied
   plugin name.
2. Use **align** for a common edge or centre, and **distribute** only for equal
   intervening space.
3. Use **largest/smallest** and `最大/最小` whenever the current size command
   chooses an extreme selected size.
4. New user-visible command text needs both a locale key and an entry here
   before it is added to a command surface.
