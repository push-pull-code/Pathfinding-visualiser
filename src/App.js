import React, { useState } from 'react';
import PathfindingVisualizer from './PathfindingVisualizer/PathfindingVisualizer';
import './App.css';

/**
 * ALGORITHM DESCRIPTIONS
 * ======================
 * Short descriptions displayed in the info bar below the navbar.
 * Helps users understand what each algorithm does at a glance.
 */
const ALGO_INFO = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    desc: 'Guarantees the shortest path. Explores nodes by increasing distance from the start. Weighted, uninformed search.',
  },
  bfs: {
    name: 'Breadth-First Search (BFS)',
    desc: 'Guarantees the shortest path in unweighted graphs. Explores all neighbors at the current depth before going deeper.',
  },
  astar: {
    name: 'A* Search Algorithm',
    desc: 'Uses a heuristic (Manhattan Distance) to guide the search towards the goal. Faster than Dijkstra, still guarantees the shortest path.',
  },
};

/**
 * App Component
 * ==============
 * The root component that provides the premium UI shell:
 *   - Glassmorphism navbar with algorithm/speed selectors
 *   - Action buttons (Visualize, Generate Maze, Clear)
 *   - Real-time stats panel (nodes visited, path length, time)
 *   - Color legend
 *   - Algorithm info banner
 *   - The PathfindingVisualizer grid
 *
 * State Management:
 *   - algorithm: currently selected algorithm ('dijkstra', 'bfs', 'astar')
 *   - speed: animation speed ('slow', 'medium', 'fast')
 *   - stats: { visitedCount, pathLength, timeTaken }
 *   - trigger*: increment-based signals to child component
 *     (incrementing a counter tells the child "do this action now")
 */
function App() {
  // ---- State ----
  const [algorithm, setAlgorithm] = useState('dijkstra');
  const [speed, setSpeed] = useState('medium');
  const [stats, setStats] = useState({
    visitedCount: 0,
    pathLength: 0,
    timeTaken: '0',
  });

  // Trigger signals — each increment triggers an action in the child component
  const [triggerVisualize, setTriggerVisualize] = useState(0);
  const [triggerMaze, setTriggerMaze] = useState(0);
  const [triggerClearWalls, setTriggerClearWalls] = useState(0);
  const [triggerClearPath, setTriggerClearPath] = useState(0);
  const [triggerClearBoard, setTriggerClearBoard] = useState(0);

  // Get info about the currently selected algorithm
  const currentAlgoInfo = ALGO_INFO[algorithm] || ALGO_INFO.dijkstra;

  return (
    <div className="app">

      {/* ===== NAVBAR ===== */}
      <nav className="navbar" id="main-navbar">

        {/* Brand / Logo */}
        <div className="navbar-brand">
          <span className="logo-icon">🔬</span>
          <h1>Path<span>finder</span></h1>
        </div>

        {/* Controls */}
        <div className="navbar-controls">

          {/* Algorithm Selector */}
          <div className="control-group">
            <label htmlFor="algorithm-select">Algorithm</label>
            <select
              id="algorithm-select"
              className="control-select"
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
            >
              <option value="dijkstra">Dijkstra's</option>
              <option value="bfs">BFS</option>
              <option value="astar">A* Search</option>
            </select>
          </div>

          {/* Speed Selector */}
          <div className="control-group">
            <label htmlFor="speed-select">Speed</label>
            <select
              id="speed-select"
              className="control-select"
              value={speed}
              onChange={(e) => setSpeed(e.target.value)}
            >
              <option value="slow">Slow</option>
              <option value="medium">Medium</option>
              <option value="fast">Fast</option>
            </select>
          </div>

          {/* Divider */}
          <span style={{ width: '1px', height: '28px', background: 'rgba(255,255,255,0.1)' }} />

          {/* Action Buttons */}
          <button
            id="visualize-btn"
            className="btn btn-primary"
            onClick={() => setTriggerVisualize((prev) => prev + 1)}
          >
            <span className="btn-icon">▶</span>
            Visualize {currentAlgoInfo.name.split(' ')[0]}
          </button>

          <button
            id="maze-btn"
            className="btn btn-secondary"
            onClick={() => setTriggerMaze((prev) => prev + 1)}
          >
            <span className="btn-icon">🌀</span>
            Generate Maze
          </button>

          <button
            id="clear-path-btn"
            className="btn btn-secondary"
            onClick={() => setTriggerClearPath((prev) => prev + 1)}
          >
            <span className="btn-icon">🧹</span>
            Clear Path
          </button>

          <button
            id="clear-walls-btn"
            className="btn btn-secondary"
            onClick={() => setTriggerClearWalls((prev) => prev + 1)}
          >
            <span className="btn-icon">🧱</span>
            Clear Walls
          </button>

          <button
            id="clear-board-btn"
            className="btn btn-danger"
            onClick={() => setTriggerClearBoard((prev) => prev + 1)}
          >
            <span className="btn-icon">🗑️</span>
            Reset All
          </button>
        </div>
      </nav>

      {/* ===== INFO BAR (Stats + Legend) ===== */}
      <div className="info-bar" id="info-bar">

        {/* Stats Panel */}
        <div className="stats-panel">
          <div className="stat-item">
            <span className="stat-icon">📊</span>
            <span className="stat-label">Visited:</span>
            <span className="stat-value">{stats.visitedCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon">📏</span>
            <span className="stat-label">Path Length:</span>
            <span className="stat-value">{stats.pathLength || '—'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-icon">⚡</span>
            <span className="stat-label">Time:</span>
            <span className="stat-value">{stats.timeTaken}ms</span>
          </div>
        </div>

        {/* Legend */}
        <div className="legend">
          <div className="legend-item">
            <div className="legend-color start" />
            <span>Start (🚀)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color end" />
            <span>End (🎯)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color wall" />
            <span>Wall</span>
          </div>
          <div className="legend-item">
            <div className="legend-color unvisited" />
            <span>Unvisited</span>
          </div>
          <div className="legend-item">
            <div className="legend-color visited" />
            <span>Visited</span>
          </div>
          <div className="legend-item">
            <div className="legend-color path" />
            <span>Shortest Path</span>
          </div>
        </div>
      </div>

      {/* ===== ALGORITHM INFO BANNER ===== */}
      <div className="algo-info" id="algo-info">
        <strong>{currentAlgoInfo.name}</strong> — {currentAlgoInfo.desc}
      </div>

      {/* ===== INSTRUCTIONS ===== */}
      <div className="instructions">
        Click & drag to draw walls <span>|</span>
        Drag 🚀 or 🎯 to move start/end <span>|</span>
        Choose an algorithm and hit Visualize!
      </div>

      {/* ===== GRID ===== */}
      <div className="grid-container">
        <PathfindingVisualizer
          algorithm={algorithm}
          speed={speed}
          onStatsUpdate={setStats}
          triggerVisualize={triggerVisualize}
          triggerMaze={triggerMaze}
          triggerClearWalls={triggerClearWalls}
          triggerClearPath={triggerClearPath}
          triggerClearBoard={triggerClearBoard}
        />
      </div>
    </div>
  );
}

export default App;
