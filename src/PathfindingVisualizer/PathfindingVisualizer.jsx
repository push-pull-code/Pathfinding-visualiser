import React, { useState, useEffect, useCallback } from 'react';
import { dijkstra } from '../algorithms/dijkstra';
import { bfs } from '../algorithms/bfs';
import { astar } from '../algorithms/astar';
import { generateMaze } from '../algorithms/mazeGenerator';
import Node from './Node/Node';
import './PathfindingVisualizer.css';

/**
 * Grid Configuration
 * ===================
 * TOTAL_ROWS and TOTAL_COLS define the grid size.
 * DEFAULT_START and DEFAULT_END define initial positions of start/end nodes.
 */
const TOTAL_ROWS = 25;
const TOTAL_COLS = 50;
const DEFAULT_START = { row: 12, col: 10 };
const DEFAULT_END = { row: 12, col: 39 };

/**
 * PathfindingVisualizer Component
 * ================================
 * The main component that manages:
 * - Grid state (nodes, walls, start/end positions)
 * - User interactions (wall drawing, node dragging)
 * - Algorithm execution and animation
 * - Maze generation
 * - Statistics tracking
 *
 * Props:
 *   - algorithm: which algorithm to run ('dijkstra', 'bfs', 'astar')
 *   - speed: animation speed ('slow', 'medium', 'fast')
 *   - onStatsUpdate: callback to send stats (visited count, path length, time) to parent
 *   - triggerVisualize: signal from parent to start visualization
 *   - triggerMaze: signal from parent to generate a maze
 *   - triggerClearWalls: signal from parent to clear walls
 *   - triggerClearPath: signal from parent to clear path only
 *   - triggerClearBoard: signal from parent to clear everything
 */
const PathfindingVisualizer = ({
  algorithm,
  speed,
  onStatsUpdate,
  triggerVisualize,
  triggerMaze,
  triggerClearWalls,
  triggerClearPath,
  triggerClearBoard,
}) => {
  // ---- State ----
  const [grid, setGrid] = useState([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [startPos, setStartPos] = useState(DEFAULT_START);
  const [endPos, setEndPos] = useState(DEFAULT_END);
  const [movingNode, setMovingNode] = useState(null); // 'start' or 'end' when dragging

  // ---- Speed Config (milliseconds per frame) ----
  const speedMap = { slow: 30, medium: 10, fast: 3 };
  const pathSpeedMap = { slow: 80, medium: 50, fast: 20 };

  // ---- Initialize the grid on mount ----
  useEffect(() => {
    const initialGrid = createEmptyGrid(startPos, endPos);
    setGrid(initialGrid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =================================================================
  // TRIGGER HANDLERS — respond to parent signals
  // =================================================================

  // Visualize algorithm when parent sends the signal
  useEffect(() => {
    if (triggerVisualize > 0) {
      visualizeAlgorithm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerVisualize]);

  // Generate maze when parent sends the signal
  useEffect(() => {
    if (triggerMaze > 0) {
      handleMazeGeneration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerMaze]);

  // Clear walls
  useEffect(() => {
    if (triggerClearWalls > 0) {
      clearWalls();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerClearWalls]);

  // Clear path visualization only
  useEffect(() => {
    if (triggerClearPath > 0) {
      clearPath();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerClearPath]);

  // Clear entire board
  useEffect(() => {
    if (triggerClearBoard > 0) {
      clearBoard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerClearBoard]);

  // =================================================================
  // MOUSE HANDLERS — wall drawing & node dragging
  // =================================================================

  /**
   * When the user presses down on a node:
   * - If it's the start node → begin dragging the start
   * - If it's the end node → begin dragging the end
   * - Otherwise → toggle wall on/off
   */
  const handleMouseDown = (row, col) => {
    if (isRunning) return; // Don't allow interaction during animation

    if (row === startPos.row && col === startPos.col) {
      setMovingNode('start');
      setMouseIsPressed(true);
      return;
    }
    if (row === endPos.row && col === endPos.col) {
      setMovingNode('end');
      setMouseIsPressed(true);
      return;
    }

    // Toggle wall
    const newGrid = toggleWall(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };

  /**
   * When the mouse enters a node while pressed:
   * - If dragging start/end → move the special node
   * - Otherwise → draw walls
   */
  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || isRunning) return;

    if (movingNode === 'start') {
      // Don't place start on end or on a wall
      if (row === endPos.row && col === endPos.col) return;
      setStartPos({ row, col });
      const newGrid = createEmptyGridPreservingWalls(grid, { row, col }, endPos);
      setGrid(newGrid);
      return;
    }

    if (movingNode === 'end') {
      // Don't place end on start or on a wall
      if (row === startPos.row && col === startPos.col) return;
      setEndPos({ row, col });
      const newGrid = createEmptyGridPreservingWalls(grid, startPos, { row, col });
      setGrid(newGrid);
      return;
    }

    // Draw walls
    const newGrid = toggleWall(grid, row, col);
    setGrid(newGrid);
  };

  /**
   * When the mouse button is released → stop drawing/dragging.
   */
  const handleMouseUp = () => {
    setMouseIsPressed(false);
    setMovingNode(null);
  };

  // =================================================================
  // ALGORITHM VISUALIZATION
  // =================================================================

  /**
   * Main function that runs the selected pathfinding algorithm
   * and triggers the step-by-step animation.
   */
  const visualizeAlgorithm = () => {
    if (isRunning) return;
    setIsRunning(true);

    // Clear any previous visualization first
    clearPathVisuals();

    // Reset the grid node states (distance, visited, etc.) but keep walls
    const freshGrid = resetGridForAlgorithm(grid, startPos, endPos);
    setGrid(freshGrid);

    const startNode = freshGrid[startPos.row][startPos.col];
    const endNode = freshGrid[endPos.row][endPos.col];

    // Start timer for stats
    const startTime = performance.now();

    // Run the selected algorithm
    let visitedNodesInOrder = [];
    switch (algorithm) {
      case 'dijkstra':
        visitedNodesInOrder = dijkstra(freshGrid, startNode, endNode);
        break;
      case 'bfs':
        visitedNodesInOrder = bfs(freshGrid, startNode, endNode);
        break;
      case 'astar':
        visitedNodesInOrder = astar(freshGrid, startNode, endNode);
        break;
      default:
        visitedNodesInOrder = dijkstra(freshGrid, startNode, endNode);
    }

    // Calculate the execution time
    const endTime = performance.now();
    const timeTaken = (endTime - startTime).toFixed(1);

    // Trace back the shortest path from end to start
    const shortestPath = traceShortestPath(endNode);

    // Update stats in the parent component
    onStatsUpdate({
      visitedCount: visitedNodesInOrder.length,
      pathLength: shortestPath.length > 1 ? shortestPath.length : 0,
      timeTaken: timeTaken,
    });

    // Animate the algorithm exploration, then the shortest path
    animateAlgorithm(visitedNodesInOrder, shortestPath);
  };

  /**
   * Animates the visited nodes one by one using setTimeout.
   * After all visited nodes are shown, animates the shortest path.
   *
   * Why setTimeout instead of React state?
   *   - Direct DOM manipulation via className is much faster for
   *     animating 1000+ nodes. React re-renders would be too slow.
   *   - This is a common pattern in grid visualizers.
   */
  const animateAlgorithm = (visitedNodesInOrder, shortestPath) => {
    const animSpeed = speedMap[speed] || 10;
    const pathSpeed = pathSpeedMap[speed] || 50;

    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      // After all visited nodes are animated, start the shortest path animation
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(shortestPath, pathSpeed);
        }, animSpeed * i);
        return;
      }

      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        // Don't overwrite start/end node styles
        if (isStartOrEnd(node.row, node.col)) return;
        document.getElementById(`node-${node.row}-${node.col}`).className =
          'node node-visited';
      }, animSpeed * i);
    }
  };

  /**
   * Animates the shortest path nodes with a golden glow.
   * Called after the visited-nodes animation completes.
   */
  const animateShortestPath = (shortestPath, pathSpeed) => {
    for (let i = 0; i < shortestPath.length; i++) {
      setTimeout(() => {
        const node = shortestPath[i];
        if (!isStartOrEnd(node.row, node.col)) {
          document.getElementById(`node-${node.row}-${node.col}`).className =
            'node node-shortest-path';
        }
        // When the last node is animated, re-enable interactions
        if (i === shortestPath.length - 1) {
          setIsRunning(false);
        }
      }, pathSpeed * i);
    }
    // If no path found, re-enable immediately
    if (shortestPath.length === 0) {
      setIsRunning(false);
    }
  };

  // =================================================================
  // MAZE GENERATION
  // =================================================================

  /**
   * Generates a maze using recursive division and animates the walls.
   */
  const handleMazeGeneration = () => {
    if (isRunning) return;
    setIsRunning(true);

    // Start with a clean board
    const freshGrid = createEmptyGrid(startPos, endPos);
    setGrid(freshGrid);
    clearPathVisuals();

    // Get wall positions from the maze generator
    const walls = generateMaze(
      freshGrid, startPos.row, startPos.col, endPos.row, endPos.col
    );

    // Animate walls appearing one by one
    const animSpeed = Math.max(1, Math.floor(speedMap[speed] / 2));
    for (let i = 0; i < walls.length; i++) {
      setTimeout(() => {
        const { row, col } = walls[i];
        setGrid((prevGrid) => {
          const newGrid = prevGrid.slice();
          const node = newGrid[row][col];
          newGrid[row][col] = { ...node, isWall: true };
          return newGrid;
        });
        if (i === walls.length - 1) {
          setIsRunning(false);
        }
      }, animSpeed * i);
    }

    if (walls.length === 0) setIsRunning(false);
  };

  // =================================================================
  // CLEAR FUNCTIONS
  // =================================================================

  /** Clears only the wall nodes, keeps start/end */
  const clearWalls = () => {
    if (isRunning) return;
    clearPathVisuals();
    const freshGrid = createEmptyGrid(startPos, endPos);
    setGrid(freshGrid);
    onStatsUpdate({ visitedCount: 0, pathLength: 0, timeTaken: '0' });
  };

  /** Clears only the path/visited visualization, keeps walls */
  const clearPath = () => {
    if (isRunning) return;
    clearPathVisuals();
    const freshGrid = resetGridForAlgorithm(grid, startPos, endPos);
    setGrid(freshGrid);
    onStatsUpdate({ visitedCount: 0, pathLength: 0, timeTaken: '0' });
  };

  /** Clears everything — walls, path, resets start/end to defaults */
  const clearBoard = () => {
    if (isRunning) return;
    clearPathVisuals();
    setStartPos(DEFAULT_START);
    setEndPos(DEFAULT_END);
    const freshGrid = createEmptyGrid(DEFAULT_START, DEFAULT_END);
    setGrid(freshGrid);
    onStatsUpdate({ visitedCount: 0, pathLength: 0, timeTaken: '0' });
  };

  /**
   * Removes visited/shortest-path CSS classes from all DOM nodes.
   * This is done via direct DOM manipulation for performance.
   */
  const clearPathVisuals = () => {
    for (let row = 0; row < TOTAL_ROWS; row++) {
      for (let col = 0; col < TOTAL_COLS; col++) {
        const element = document.getElementById(`node-${row}-${col}`);
        if (element) {
          // Remove animation classes, keep only the base 'node' class
          // plus any state class (start/finish/wall)
          const classes = element.className;
          if (classes.includes('node-visited') || classes.includes('node-shortest-path')) {
            element.className = 'node';
          }
        }
      }
    }
  };

  // =================================================================
  // HELPER: Check if a position is start or end
  // =================================================================
  const isStartOrEnd = useCallback((row, col) => {
    return (
      (row === startPos.row && col === startPos.col) ||
      (row === endPos.row && col === endPos.col)
    );
  }, [startPos, endPos]);

  // =================================================================
  // RENDER
  // =================================================================
  return (
    <div className="grid">
      {grid.map((row, rowIdx) => (
        <div key={rowIdx} className="grid-row">
          {row.map((node, nodeIdx) => (
            <Node
              key={nodeIdx}
              col={node.col}
              row={node.row}
              isStart={node.row === startPos.row && node.col === startPos.col}
              isFinish={node.row === endPos.row && node.col === endPos.col}
              isWall={node.isWall}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
              onMouseUp={handleMouseUp}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

// =====================================================================
// GRID UTILITY FUNCTIONS (outside component to avoid re-creation)
// =====================================================================

/**
 * Creates a fresh empty grid with no walls, no visited nodes.
 * Only the start and end positions are marked.
 */
function createEmptyGrid(startPos, endPos) {
  const grid = [];
  for (let row = 0; row < TOTAL_ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < TOTAL_COLS; col++) {
      currentRow.push(createNode(row, col, startPos, endPos));
    }
    grid.push(currentRow);
  }
  return grid;
}

/**
 * Creates a fresh grid but preserves wall positions from the old grid.
 * Used when dragging start/end nodes — walls should stay in place.
 */
function createEmptyGridPreservingWalls(oldGrid, startPos, endPos) {
  const grid = [];
  for (let row = 0; row < TOTAL_ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < TOTAL_COLS; col++) {
      const node = createNode(row, col, startPos, endPos);
      // Preserve walls from the old grid (unless it's the new start/end position)
      if (
        oldGrid[row] && oldGrid[row][col] && oldGrid[row][col].isWall &&
        !(row === startPos.row && col === startPos.col) &&
        !(row === endPos.row && col === endPos.col)
      ) {
        node.isWall = true;
      }
      currentRow.push(node);
    }
    grid.push(currentRow);
  }
  return grid;
}

/**
 * Creates a single node object with default properties.
 */
function createNode(row, col, startPos, endPos) {
  return {
    row,
    col,
    isStart: row === startPos.row && col === startPos.col,
    isFinish: row === endPos.row && col === endPos.col,
    distance: Infinity,      // Used by Dijkstra & A*
    heuristic: 0,            // Used by A* (h(n))
    totalCost: Infinity,     // Used by A* (f(n) = g + h)
    isVisited: false,
    isWall: false,
    previousNode: null,      // For path reconstruction
  };
}

/**
 * Returns a new grid with the wall state toggled for the specified node.
 * Don't toggle walls on start/end nodes.
 */
function toggleWall(grid, row, col) {
  const newGrid = grid.slice();
  const node = newGrid[row][col];
  // Can't place walls on start or end nodes
  if (node.isStart || node.isFinish) return newGrid;
  newGrid[row][col] = { ...node, isWall: !node.isWall };
  return newGrid;
}

/**
 * Resets algorithm-related properties (distance, visited, previousNode)
 * for all nodes while preserving wall positions.
 * Called before running a new algorithm.
 */
function resetGridForAlgorithm(grid, startPos, endPos) {
  const newGrid = [];
  for (let row = 0; row < TOTAL_ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < TOTAL_COLS; col++) {
      const oldNode = grid[row][col];
      currentRow.push({
        ...oldNode,
        distance: Infinity,
        heuristic: 0,
        totalCost: Infinity,
        isVisited: false,
        previousNode: null,
        isStart: row === startPos.row && col === startPos.col,
        isFinish: row === endPos.row && col === endPos.col,
      });
    }
    newGrid.push(currentRow);
  }
  return newGrid;
}

/**
 * Traces back from the finish node to the start node using
 * the previousNode pointers set during algorithm execution.
 * Returns the shortest path as an array of nodes.
 */
function traceShortestPath(finishNode) {
  const path = [];
  let currentNode = finishNode;
  while (currentNode !== null) {
    path.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return path;
}

export default PathfindingVisualizer;
