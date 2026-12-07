import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Play, Plus, RotateCcw, SkipForward, Trash2 } from 'lucide-react';
import {
  BSTNode,
  GraphEdge,
  GraphTraversalStep,
  GraphVertex,
  insertBST,
  layoutBST,
  runGraphTraversal,
  searchBST,
  traverseBST,
} from '../../algorithms/dataStructures';
import { useProgress } from '../../context/ProgressContext';

export type DataStructureId = 'array' | 'stack' | 'queue' | 'linked_list' | 'bst' | 'graph';

const DS_OPTIONS: { id: DataStructureId; label: string; complexity: string }[] = [
  { id: 'array', label: 'Array', complexity: 'Access O(1) • Insert/Delete O(n)' },
  { id: 'stack', label: 'Stack (LIFO)', complexity: 'Push/Pop/Peek O(1)' },
  { id: 'queue', label: 'Queue (FIFO)', complexity: 'Enqueue/Dequeue/Front O(1)' },
  { id: 'linked_list', label: 'Singly Linked List', complexity: 'Head Insert O(1) • Search O(n)' },
  { id: 'bst', label: 'Binary Search Tree', complexity: 'Avg Insert/Search O(log n)' },
  { id: 'graph', label: 'Graph (BFS & DFS)', complexity: 'Traversal O(V + E)' },
];

const INITIAL_BST_VALUES = [50, 30, 70, 20, 40, 60, 80];
function buildInitialBST(): BSTNode | null {
  let root: BSTNode | null = null;
  for (const v of INITIAL_BST_VALUES) {
    root = insertBST(root, v).root;
  }
  return root;
}

const DEFAULT_GRAPH_VERTICES: GraphVertex[] = [
  { id: 'A', x: 110, y: 70 },
  { id: 'B', x: 260, y: 55 },
  { id: 'C', x: 420, y: 75 },
  { id: 'D', x: 140, y: 205 },
  { id: 'E', x: 300, y: 195 },
  { id: 'F', x: 455, y: 205 },
];

const DEFAULT_GRAPH_EDGES: GraphEdge[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'D' },
  { from: 'B', to: 'C' },
  { from: 'B', to: 'E' },
  { from: 'D', to: 'E' },
  { from: 'C', to: 'F' },
  { from: 'E', to: 'F' },
];

export const DataStructuresVisualizer: React.FC<{ initialDS?: DataStructureId }> = ({
  initialDS = 'array',
}) => {
  const { recordVisualLabVisit } = useProgress();
  const [selectedDS, setSelectedDS] = useState<DataStructureId>(initialDS);

  // Array state
  const [arrData, setArrData] = useState<number[]>([12, 25, 38, 44, 59]);
  const [arrCreateInput, setArrCreateInput] = useState('12, 25, 38, 44, 59');
  const [arrValueInput, setArrValueInput] = useState('30');
  const [arrIndexInput, setArrIndexInput] = useState('2');
  const [arrHighlightIdx, setArrHighlightIdx] = useState<number | null>(null);
  const [arrLog, setArrLog] = useState('Array initialized with 5 elements.');

  // Stack state
  const [stackData, setStackData] = useState<number[]>([10, 24, 36]);
  const [stackInput, setStackInput] = useState('48');
  const [stackPeekHighlight, setStackPeekHighlight] = useState(false);
  const [stackLog, setStackLog] = useState('Stack ready. Top element is 36.');

  // Queue state
  const [queueData, setQueueData] = useState<number[]>([15, 28, 41]);
  const [queueInput, setQueueInput] = useState('55');
  const [queueFrontHighlight, setQueueFrontHighlight] = useState(false);
  const [queueLog, setQueueLog] = useState('Queue ready. Front element is 15.');

  // Linked List state
  const [llData, setLlData] = useState<number[]>([10, 20, 35, 50]);
  const [llInput, setLlInput] = useState('25');
  const [llHighlightIdx, setLlHighlightIdx] = useState<number | null>(null);
  const [llLog, setLlLog] = useState('Singly Linked List: head -> 10 -> 20 -> 35 -> 50 -> NULL.');

  // BST state
  const [bstRoot, setBstRoot] = useState<BSTNode | null>(() => buildInitialBST());
  const [bstInput, setBstInput] = useState('35');
  const [bstHighlightedValues, setBstHighlightedValues] = useState<number[]>([]);
  const [bstLog, setBstLog] = useState('BST initialized with root 50.');

  // Graph state
  const [vertices, setVertices] = useState<GraphVertex[]>(DEFAULT_GRAPH_VERTICES);
  const [edges, setEdges] = useState<GraphEdge[]>(DEFAULT_GRAPH_EDGES);
  const [edgeFrom, setEdgeFrom] = useState('A');
  const [edgeTo, setEdgeTo] = useState('C');
  const [startVertex, setStartVertex] = useState('A');
  const [graphSteps, setGraphSteps] = useState<GraphTraversalStep[]>([]);
  const [graphStepIdx, setGraphStepIdx] = useState(0);
  const [graphMode, setGraphMode] = useState<'bfs' | 'dfs' | null>(null);
  const [graphLog, setGraphLog] = useState('Select a start vertex and run BFS or DFS traversal.');

  useEffect(() => {
    setSelectedDS(initialDS);
  }, [initialDS]);

  useEffect(() => {
    const label = DS_OPTIONS.find((d) => d.id === selectedDS)?.label ?? selectedDS;
    recordVisualLabVisit('dataStructures', selectedDS, label);
  }, [selectedDS, recordVisualLabVisit]);

  const bstLayout = useMemo(() => layoutBST(bstRoot), [bstRoot]);

  const activeGraphStep =
    graphSteps.length > 0 ? graphSteps[Math.min(graphStepIdx, graphSteps.length - 1)] : null;

  // --- Array handlers ---
  const handleArrayCreate = () => {
    const nums = arrCreateInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    if (nums.length === 0 || nums.length > 12 || nums.some((n) => !Number.isFinite(n))) {
      setArrLog('Enter 1 to 12 valid numbers separated by commas.');
      return;
    }
    setArrData(nums);
    setArrHighlightIdx(null);
    setArrLog(`Created new array of length ${nums.length}.`);
  };

  const handleArrayInsert = () => {
    const val = Number(arrValueInput);
    const idx = Number(arrIndexInput);
    if (!Number.isFinite(val) || !Number.isInteger(idx) || idx < 0 || idx > arrData.length) {
      setArrLog(`Index must be an integer between 0 and ${arrData.length}.`);
      return;
    }
    if (arrData.length >= 12) {
      setArrLog('Array max visual capacity (12) reached.');
      return;
    }
    const next = [...arrData];
    next.splice(idx, 0, val);
    setArrData(next);
    setArrHighlightIdx(idx);
    setArrLog(`Inserted ${val} at index ${idx} (shifted elements right in O(n)).`);
  };

  const handleArrayDelete = () => {
    const idx = Number(arrIndexInput);
    if (!Number.isInteger(idx) || idx < 0 || idx >= arrData.length) {
      setArrLog(`Valid delete index is 0 to ${arrData.length - 1}.`);
      return;
    }
    const removed = arrData[idx];
    const next = arrData.filter((_, i) => i !== idx);
    setArrData(next);
    setArrHighlightIdx(null);
    setArrLog(`Deleted element ${removed} from index ${idx}.`);
  };

  const handleArrayUpdate = () => {
    const val = Number(arrValueInput);
    const idx = Number(arrIndexInput);
    if (!Number.isFinite(val) || !Number.isInteger(idx) || idx < 0 || idx >= arrData.length) {
      setArrLog(`Valid update index is 0 to ${arrData.length - 1}.`);
      return;
    }
    const next = [...arrData];
    next[idx] = val;
    setArrData(next);
    setArrHighlightIdx(idx);
    setArrLog(`Updated arr[${idx}] = ${val} in O(1) time.`);
  };

  const handleArrayAccess = () => {
    const idx = Number(arrIndexInput);
    if (!Number.isInteger(idx) || idx < 0 || idx >= arrData.length) {
      setArrLog(`Index ${idx} is out of bounds.`);
      return;
    }
    setArrHighlightIdx(idx);
    setArrLog(`Accessed arr[${idx}] = ${arrData[idx]} directly in O(1) time.`);
  };

  const handleArraySearch = () => {
    const val = Number(arrValueInput);
    if (!Number.isFinite(val)) {
      setArrLog('Enter a valid number to search.');
      return;
    }
    const foundIdx = arrData.indexOf(val);
    setArrHighlightIdx(foundIdx >= 0 ? foundIdx : null);
    setArrLog(
      foundIdx >= 0
        ? `Linear scan found ${val} at index ${foundIdx}.`
        : `Value ${val} not found in array.`
    );
  };

  // --- Stack handlers ---
  const handleStackPush = () => {
    const val = Number(stackInput);
    if (!Number.isFinite(val)) {
      setStackLog('Enter a valid number to PUSH.');
      return;
    }
    if (stackData.length >= 8) {
      setStackLog('Stack overflow guard: max 8 visual items.');
      return;
    }
    setStackData((prev) => [...prev, val]);
    setStackPeekHighlight(true);
    setStackLog(`PUSH(${val}): added ${val} to the top of the stack.`);
  };

  const handleStackPop = () => {
    if (stackData.length === 0) {
      setStackLog('Stack Underflow: cannot POP from an empty stack.');
      return;
    }
    const popped = stackData[stackData.length - 1];
    setStackData((prev) => prev.slice(0, -1));
    setStackPeekHighlight(false);
    setStackLog(`POP(): removed top element ${popped}.`);
  };

  const handleStackPeek = () => {
    if (stackData.length === 0) {
      setStackLog('Stack is empty — nothing to PEEK.');
      return;
    }
    setStackPeekHighlight(true);
    setStackLog(`PEEK(): top element is ${stackData[stackData.length - 1]}.`);
  };

  // --- Queue handlers ---
  const handleEnqueue = () => {
    const val = Number(queueInput);
    if (!Number.isFinite(val)) {
      setQueueLog('Enter a valid number to ENQUEUE.');
      return;
    }
    if (queueData.length >= 9) {
      setQueueLog('Queue visual limit (9) reached.');
      return;
    }
    setQueueData((prev) => [...prev, val]);
    setQueueFrontHighlight(false);
    setQueueLog(`ENQUEUE(${val}): added ${val} at the rear of the queue.`);
  };

  const handleDequeue = () => {
    if (queueData.length === 0) {
      setQueueLog('Queue is empty — cannot DEQUEUE.');
      return;
    }
    const front = queueData[0];
    setQueueData((prev) => prev.slice(1));
    setQueueFrontHighlight(false);
    setQueueLog(`DEQUEUE(): removed front element ${front}.`);
  };

  const handleQueueFront = () => {
    if (queueData.length === 0) {
      setQueueLog('Queue is empty.');
      return;
    }
    setQueueFrontHighlight(true);
    setQueueLog(`FRONT(): front element is ${queueData[0]}.`);
  };

  // --- Linked List handlers ---
  const handleLLInsertHead = () => {
    const val = Number(llInput);
    if (!Number.isFinite(val)) return;
    if (llData.length >= 8) {
      setLlLog('Visual limit (8 nodes) reached.');
      return;
    }
    setLlData((prev) => [val, ...prev]);
    setLlHighlightIdx(0);
    setLlLog(`Inserted ${val} at head in O(1) time (newNode.next = head; head = newNode).`);
  };

  const handleLLInsertTail = () => {
    const val = Number(llInput);
    if (!Number.isFinite(val)) return;
    if (llData.length >= 8) {
      setLlLog('Visual limit (8 nodes) reached.');
      return;
    }
    setLlData((prev) => [...prev, val]);
    setLlHighlightIdx(llData.length);
    setLlLog(`Inserted ${val} at tail after traversing ${llData.length} node(s).`);
  };

  const handleLLDelete = () => {
    const val = Number(llInput);
    const idx = llData.indexOf(val);
    if (idx < 0) {
      setLlHighlightIdx(null);
      setLlLog(`Node with value ${val} not found.`);
      return;
    }
    setLlData((prev) => prev.filter((_, i) => i !== idx));
    setLlHighlightIdx(null);
    setLlLog(`Deleted node ${val} at position ${idx} by relinking pointers.`);
  };

  const handleLLSearch = () => {
    const val = Number(llInput);
    const idx = llData.indexOf(val);
    setLlHighlightIdx(idx >= 0 ? idx : null);
    setLlLog(
      idx >= 0
        ? `Found node ${val} after visiting ${idx + 1} node(s).`
        : `Traversed entire list (${llData.length} nodes): ${val} not found.`
    );
  };

  const handleLLTraverse = () => {
    setLlHighlightIdx(null);
    setLlLog(
      llData.length > 0
        ? `Traversal order: ${llData.join(' -> ')} -> NULL`
        : 'List is empty (head -> NULL).'
    );
  };

  // --- BST handlers ---
  const handleBSTInsert = () => {
    const val = Number(bstInput);
    if (!Number.isFinite(val)) return;
    const res = insertBST(bstRoot, val);
    setBstRoot(res.root);
    setBstHighlightedValues(res.path);
    setBstLog(
      res.inserted
        ? `Inserted ${val}. Comparison path: ${res.path.join(' -> ')}.`
        : `${val} already exists in BST (duplicates skipped). Path: ${res.path.join(' -> ')}.`
    );
  };

  const handleBSTSearch = () => {
    const val = Number(bstInput);
    if (!Number.isFinite(val)) return;
    const res = searchBST(bstRoot, val);
    setBstHighlightedValues(res.path);
    setBstLog(
      res.found
        ? `Found ${val}! Search path: ${res.path.join(' -> ')}.`
        : `${val} not found. Visited path: ${res.path.join(' -> ') || '(empty)'}.`
    );
  };

  const handleBSTTraverse = (order: 'inorder' | 'preorder' | 'postorder') => {
    const values = traverseBST(bstRoot, order);
    setBstHighlightedValues(values);
    setBstLog(`${order.toUpperCase()} traversal: [${values.join(', ')}]`);
  };

  // --- Graph handlers ---
  const handleAddVertex = () => {
    if (vertices.length >= 9) {
      setGraphLog('Maximum 9 vertices supported in visual canvas.');
      return;
    }
    const nextCharCode = 65 + vertices.length;
    const id = String.fromCharCode(nextCharCode);
    if (vertices.some((v) => v.id === id)) return;
    const angle = (vertices.length / 9) * Math.PI * 2;
    const x = Math.round(280 + Math.cos(angle) * 165);
    const y = Math.round(135 + Math.sin(angle) * 85);
    setVertices((prev) => [...prev, { id, x, y }]);
    setGraphLog(`Added vertex ${id}.`);
  };

  const handleAddEdge = () => {
    if (edgeFrom === edgeTo) {
      setGraphLog('Select two distinct vertices to connect.');
      return;
    }
    const exists = edges.some(
      (e) =>
        (e.from === edgeFrom && e.to === edgeTo) ||
        (e.from === edgeTo && e.to === edgeFrom)
    );
    if (exists) {
      setGraphLog(`Edge between ${edgeFrom} and ${edgeTo} already exists.`);
      return;
    }
    setEdges((prev) => [...prev, { from: edgeFrom, to: edgeTo }]);
    setGraphSteps([]);
    setGraphLog(`Added undirected edge ${edgeFrom} — ${edgeTo}.`);
  };

  const handleRunGraph = (mode: 'bfs' | 'dfs') => {
    const steps = runGraphTraversal(vertices, edges, startVertex, mode);
    setGraphMode(mode);
    setGraphSteps(steps);
    setGraphStepIdx(0);
    if (steps.length > 0) {
      setGraphLog(steps[0].description);
    }
  };

  const currentMeta = DS_OPTIONS.find((d) => d.id === selectedDS)!;

  return (
    <div className="space-y-5">
      {/* DS Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {DS_OPTIONS.map((ds) => (
          <button
            key={ds.id}
            type="button"
            onClick={() => setSelectedDS(ds.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium border transition-colors ${
              selectedDS === ds.id
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {ds.label}
          </button>
        ))}
      </div>

      {/* Header Info */}
      <div className="arena-card p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{currentMeta.label}</h3>
          <p className="text-xs font-mono text-[var(--text-tertiary)]">{currentMeta.complexity}</p>
        </div>
      </div>

      {/* 1. ARRAY */}
      {selectedDS === 'array' && (
        <div className="arena-card p-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={arrCreateInput}
                onChange={(e) => setArrCreateInput(e.target.value)}
                aria-label="Create array values"
                className="flex-1 min-w-[180px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono"
              />
              <button type="button" onClick={handleArrayCreate} className="arena-btn-secondary text-xs py-1.5 px-3">
                Create Array
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={arrValueInput}
                onChange={(e) => setArrValueInput(e.target.value)}
                aria-label="Array element value"
                placeholder="Value"
                className="w-20 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-mono"
              />
              <input
                type="number"
                value={arrIndexInput}
                onChange={(e) => setArrIndexInput(e.target.value)}
                aria-label="Array index"
                placeholder="Index"
                className="w-20 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-mono"
              />
              <button type="button" onClick={handleArrayInsert} className="arena-btn-primary text-xs py-1.5 px-2.5">
                Insert
              </button>
              <button type="button" onClick={handleArrayDelete} className="arena-btn-secondary text-xs py-1.5 px-2.5">
                Delete
              </button>
              <button type="button" onClick={handleArrayUpdate} className="arena-btn-secondary text-xs py-1.5 px-2.5">
                Update
              </button>
              <button type="button" onClick={handleArrayAccess} className="arena-btn-secondary text-xs py-1.5 px-2.5">
                Access
              </button>
              <button type="button" onClick={handleArraySearch} className="arena-btn-secondary text-xs py-1.5 px-2.5">
                Search
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 py-6 border-y border-[var(--border-subtle)]">
            {arrData.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  className={`w-14 h-14 rounded-md border flex items-center justify-center font-mono text-sm font-bold transition-all ${
                    arrHighlightIdx === idx
                      ? 'border-sky-600 bg-sky-100 text-sky-900 ring-2 ring-sky-400 dark:bg-sky-950 dark:text-sky-100'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {val}
                </div>
                <span className="text-[11px] font-mono text-[var(--text-tertiary)]">[{idx}]</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-md p-3">
            {arrLog}
          </p>
        </div>
      )}

      {/* 2. STACK */}
      {selectedDS === 'stack' && (
        <div className="arena-card p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              aria-label="Stack value"
              className="w-28 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono"
            />
            <button type="button" onClick={handleStackPush} className="arena-btn-primary text-xs py-1.5 px-3">
              PUSH
            </button>
            <button type="button" onClick={handleStackPop} className="arena-btn-secondary text-xs py-1.5 px-3">
              POP
            </button>
            <button type="button" onClick={handleStackPeek} className="arena-btn-secondary text-xs py-1.5 px-3">
              PEEK
            </button>
            <button
              type="button"
              onClick={() =>
                setStackLog(
                  stackData.length
                    ? `DISPLAY (bottom -> top): [${stackData.join(', ')}]`
                    : 'Stack is empty.'
                )
              }
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              DISPLAY
            </button>
          </div>

          <div className="flex flex-col items-center justify-end min-h-[260px] py-4 border-y border-[var(--border-subtle)]">
            {stackData.length === 0 ? (
              <p className="text-xs text-[var(--text-tertiary)]">Stack is empty</p>
            ) : (
              <div className="w-48 border-x-2 border-b-2 border-[var(--border-strong)] rounded-b-md p-2 flex flex-col-reverse gap-1.5">
                {stackData.map((val, idx) => {
                  const isTop = idx === stackData.length - 1;
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded border text-center font-mono text-sm font-bold flex items-center justify-between ${
                        isTop
                          ? stackPeekHighlight
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                            : 'bg-sky-50 border-sky-400 text-sky-900 dark:bg-sky-950/50 dark:text-sky-200'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{val}</span>
                      {isTop && <span className="text-[10px] uppercase tracking-wider">TOP</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-md p-3">
            {stackLog}
          </p>
        </div>
      )}

      {/* 3. QUEUE */}
      {selectedDS === 'queue' && (
        <div className="arena-card p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={queueInput}
              onChange={(e) => setQueueInput(e.target.value)}
              aria-label="Queue value"
              className="w-28 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono"
            />
            <button type="button" onClick={handleEnqueue} className="arena-btn-primary text-xs py-1.5 px-3">
              ENQUEUE
            </button>
            <button type="button" onClick={handleDequeue} className="arena-btn-secondary text-xs py-1.5 px-3">
              DEQUEUE
            </button>
            <button type="button" onClick={handleQueueFront} className="arena-btn-secondary text-xs py-1.5 px-3">
              FRONT
            </button>
            <button
              type="button"
              onClick={() =>
                setQueueLog(
                  queueData.length
                    ? `DISPLAY (front -> rear): [${queueData.join(', ')}]`
                    : 'Queue is empty.'
                )
              }
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              DISPLAY
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 min-h-[160px] py-4 border-y border-[var(--border-subtle)]">
            {queueData.length === 0 ? (
              <p className="text-xs text-[var(--text-tertiary)]">Queue is empty</p>
            ) : (
              queueData.map((val, idx) => {
                const isFront = idx === 0;
                const isRear = idx === queueData.length - 1;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <span className="h-4 text-[10px] font-mono font-semibold text-sky-600 dark:text-sky-400">
                      {isFront && isRear ? 'FRONT/REAR' : isFront ? 'FRONT' : isRear ? 'REAR' : ''}
                    </span>
                    <div
                      className={`w-14 h-14 rounded-md border flex items-center justify-center font-mono text-sm font-bold ${
                        isFront && queueFrontHighlight
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : isFront
                            ? 'bg-sky-50 border-sky-400 text-sky-900 dark:bg-sky-950/50 dark:text-sky-200'
                            : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      }`}
                    >
                      {val}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <p className="text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-md p-3">
            {queueLog}
          </p>
        </div>
      )}

      {/* 4. SINGLY LINKED LIST */}
      {selectedDS === 'linked_list' && (
        <div className="arena-card p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={llInput}
              onChange={(e) => setLlInput(e.target.value)}
              aria-label="Linked list node value"
              className="w-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono"
            />
            <button type="button" onClick={handleLLInsertHead} className="arena-btn-primary text-xs py-1.5 px-3">
              Insert Beginning
            </button>
            <button type="button" onClick={handleLLInsertTail} className="arena-btn-secondary text-xs py-1.5 px-3">
              Insert End
            </button>
            <button type="button" onClick={handleLLDelete} className="arena-btn-secondary text-xs py-1.5 px-3">
              <Trash2 className="w-3.5 h-3.5" />
              Delete Node
            </button>
            <button type="button" onClick={handleLLSearch} className="arena-btn-secondary text-xs py-1.5 px-3">
              Search
            </button>
            <button type="button" onClick={handleLLTraverse} className="arena-btn-secondary text-xs py-1.5 px-3">
              Traverse
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 min-h-[150px] py-4 border-y border-[var(--border-subtle)]">
            <span className="px-2 py-1 rounded bg-navy-900 text-white text-xs font-mono">HEAD</span>
            <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
            {llData.map((val, idx) => (
              <React.Fragment key={idx}>
                <div
                  className={`inline-flex items-stretch rounded-md border overflow-hidden font-mono text-xs ${
                    llHighlightIdx === idx
                      ? 'border-sky-600 ring-2 ring-sky-400'
                      : 'border-[var(--border-strong)]'
                  }`}
                >
                  <span className="px-3 py-2.5 font-bold bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {val}
                  </span>
                  <span className="px-2 py-2.5 bg-[var(--bg-elevated)] text-[var(--text-tertiary)] border-l border-[var(--border-subtle)]">
                    next
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
              </React.Fragment>
            ))}
            <span className="px-2.5 py-1 rounded border border-dashed border-[var(--border-strong)] text-xs font-mono text-[var(--text-tertiary)]">
              NULL
            </span>
          </div>

          <p className="text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-md p-3">
            {llLog}
          </p>
        </div>
      )}

      {/* 5. BINARY SEARCH TREE */}
      {selectedDS === 'bst' && (
        <div className="arena-card p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              value={bstInput}
              onChange={(e) => setBstInput(e.target.value)}
              aria-label="BST node value"
              className="w-24 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono"
            />
            <button type="button" onClick={handleBSTInsert} className="arena-btn-primary text-xs py-1.5 px-3">
              Insert
            </button>
            <button type="button" onClick={handleBSTSearch} className="arena-btn-secondary text-xs py-1.5 px-3">
              Search
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('inorder')}
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              Inorder
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('preorder')}
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              Preorder
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('postorder')}
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              Postorder
            </button>
            <button
              type="button"
              onClick={() => {
                setBstRoot(buildInitialBST());
                setBstHighlightedValues([]);
                setBstLog('Reset BST to default balanced tree.');
              }}
              className="arena-btn-secondary text-xs py-1.5 px-3"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="overflow-x-auto border-y border-[var(--border-subtle)] py-3">
            <svg viewBox="0 0 600 280" className="w-full max-w-[640px] mx-auto h-64">
              {bstLayout.map((node) =>
                node.parentX !== null && node.parentY !== null ? (
                  <line
                    key={`edge-${node.value}`}
                    x1={node.parentX}
                    y1={node.parentY}
                    x2={node.x}
                    y2={node.y}
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="2"
                  />
                ) : null
              )}
              {bstLayout.map((node) => {
                const isHighlighted = bstHighlightedValues.includes(node.value);
                return (
                  <g key={`node-${node.value}`}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      className={
                        isHighlighted
                          ? 'fill-sky-600 stroke-sky-300'
                          : 'fill-navy-900 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600'
                      }
                      strokeWidth="2"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      className="fill-white text-xs font-mono font-bold"
                    >
                      {node.value}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <p className="text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-md p-3">
            {bstLog}
          </p>
        </div>
      )}

      {/* 6. GRAPH */}
      {selectedDS === 'graph' && (
        <div className="arena-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleAddVertex} className="arena-btn-secondary text-xs py-1.5 px-3">
                <Plus className="w-3.5 h-3.5" />
                Add Vertex
              </button>

              <select
                value={edgeFrom}
                onChange={(e) => setEdgeFrom(e.target.value)}
                aria-label="Edge start vertex"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs font-mono"
              >
                {vertices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id}
                  </option>
                ))}
              </select>
              <span className="text-xs text-[var(--text-tertiary)]">—</span>
              <select
                value={edgeTo}
                onChange={(e) => setEdgeTo(e.target.value)}
                aria-label="Edge end vertex"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs font-mono"
              >
                {vertices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id}
                  </option>
                ))}
              </select>
              <button type="button" onClick={handleAddEdge} className="arena-btn-secondary text-xs py-1.5 px-3">
                Add Edge
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="graph-start" className="text-xs text-[var(--text-secondary)]">
                Start:
              </label>
              <select
                id="graph-start"
                value={startVertex}
                onChange={(e) => setStartVertex(e.target.value)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs font-mono"
              >
                {vertices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => handleRunGraph('bfs')} className="arena-btn-primary text-xs py-1.5 px-3">
                <Play className="w-3.5 h-3.5" />
                Run BFS
              </button>
              <button type="button" onClick={() => handleRunGraph('dfs')} className="arena-btn-primary text-xs py-1.5 px-3">
                <Play className="w-3.5 h-3.5" />
                Run DFS
              </button>
              {graphSteps.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = Math.min(graphStepIdx + 1, graphSteps.length - 1);
                    setGraphStepIdx(nextIdx);
                    setGraphLog(graphSteps[nextIdx].description);
                  }}
                  disabled={graphStepIdx >= graphSteps.length - 1}
                  className="arena-btn-secondary text-xs py-1.5 px-3"
                >
                  Next Step ({graphStepIdx + 1}/{graphSteps.length})
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setVertices(DEFAULT_GRAPH_VERTICES);
                  setEdges(DEFAULT_GRAPH_EDGES);
                  setGraphSteps([]);
                  setGraphMode(null);
                  setGraphLog('Graph reset to default 6-vertex network.');
                }}
                className="arena-btn-secondary text-xs py-1.5 px-2.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border-y border-[var(--border-subtle)] py-3">
            <svg viewBox="0 0 560 265" className="w-full max-w-[620px] mx-auto h-60">
              {edges.map((edge, idx) => {
                const v1 = vertices.find((v) => v.id === edge.from);
                const v2 = vertices.find((v) => v.id === edge.to);
                if (!v1 || !v2) return null;
                return (
                  <line
                    key={idx}
                    x1={v1.x}
                    y1={v1.y}
                    x2={v2.x}
                    y2={v2.y}
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="2.5"
                  />
                );
              })}

              {vertices.map((v) => {
                const isCurrent = activeGraphStep?.current === v.id;
                const isVisited = activeGraphStep?.visited.includes(v.id);
                const inFrontier = activeGraphStep?.frontier.includes(v.id);

                let circleClass =
                  'fill-navy-900 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600';
                if (isCurrent) {
                  circleClass = 'fill-amber-500 stroke-amber-200';
                } else if (isVisited) {
                  circleClass = 'fill-emerald-600 stroke-emerald-300';
                } else if (inFrontier) {
                  circleClass = 'fill-sky-600 stroke-sky-300';
                }

                return (
                  <g key={v.id}>
                    <circle cx={v.x} cy={v.y} r="22" className={circleClass} strokeWidth="2.5" />
                    <text
                      x={v.x}
                      y={v.y + 4}
                      textAnchor="middle"
                      className="fill-white text-xs font-mono font-bold"
                    >
                      {v.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-md bg-[var(--bg-elevated)] p-3">
              <span className="font-semibold text-[var(--text-secondary)] block mb-1">
                Step Description
              </span>
              <span className="text-sm text-[var(--text-primary)]">{graphLog}</span>
            </div>
            <div className="rounded-md bg-[var(--bg-elevated)] p-3 space-y-1 font-mono">
              <div>
                <span className="text-[var(--text-tertiary)]">Visited Order: </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {activeGraphStep?.visited.join(' -> ') || '—'}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-tertiary)]">
                  {graphMode === 'dfs' ? 'Stack' : 'Queue'}:{' '}
                </span>
                <span className="text-sky-600 dark:text-sky-400 font-semibold">
                  [{activeGraphStep?.frontier.join(', ') || ''}]
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
