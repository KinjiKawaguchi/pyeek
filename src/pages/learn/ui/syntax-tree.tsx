import "./syntax-tree.css";

// total = 3 + 4 * n の構文木。ast.parse が返す構造と対応させてある。
//   Assign( targets=[total], value=BinOp(3, Add, BinOp(4, Mult, n)) )
// 根の「しまう」が Assign、その下の + と * が BinOp にあたる。
//
// 題材が固定なので座標も固定で置く。汎用のレイアウト計算はプレイグラウンド側
// （pages/playground/model/ast-stage/ast-layout.ts）が担う。
const NODES = [
  { id: "assign", label: "しまう", x: 210, y: 26, kind: "op" },
  { id: "total", label: "total", x: 110, y: 96, kind: "name" },
  { id: "add", label: "+", x: 310, y: 96, kind: "op" },
  { id: "three", label: "3", x: 250, y: 166, kind: "value" },
  { id: "mul", label: "*", x: 370, y: 166, kind: "op" },
  { id: "four", label: "4", x: 320, y: 236, kind: "value" },
  { id: "n", label: "n", x: 420, y: 236, kind: "name" },
] as const;

const EDGES = [
  ["assign", "total"],
  ["assign", "add"],
  ["add", "three"],
  ["add", "mul"],
  ["mul", "four"],
  ["mul", "n"],
] as const;

const NODE_WIDTH = 74;
const NODE_HEIGHT = 38;

const byId = new Map(NODES.map((node) => [node.id, node]));

export function SyntaxTree() {
  return (
    <div className="tree">
      <svg
        className="tree__svg"
        viewBox="0 0 540 290"
        role="img"
        aria-label="total = 3 + 4 * n の構文木。根のしまうの下に total と +、+ の下に 3 と *、* の下に 4 と n がぶら下がっている。"
      >
        <title>total = 3 + 4 * n の構文木</title>
        {EDGES.map(([parentId, childId]) => {
          const parent = byId.get(parentId);
          const child = byId.get(childId);
          if (!parent || !child) {
            return null;
          }
          return (
            <line
              className="tree__edge"
              key={`${parentId}-${childId}`}
              x1={parent.x}
              y1={parent.y + NODE_HEIGHT / 2}
              x2={child.x}
              y2={child.y - NODE_HEIGHT / 2}
            />
          );
        })}
        {NODES.map((node) => (
          <g key={node.id}>
            <rect
              className={`tree__box tree__box--${node.kind}`}
              x={node.x - NODE_WIDTH / 2}
              y={node.y - NODE_HEIGHT / 2}
              width={NODE_WIDTH}
              height={NODE_HEIGHT}
              rx={10}
            />
            <text className="tree__label" x={node.x} y={node.y}>
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
