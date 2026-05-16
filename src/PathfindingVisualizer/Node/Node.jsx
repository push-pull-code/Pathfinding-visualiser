import React from 'react';
import './Node.css';

/**
 * Node Component
 * ===============
 * Represents a single cell in the pathfinding grid.
 * Each node can be in one of these states:
 *   - Default (empty, passable)
 *   - Start node (green, draggable)
 *   - Finish node (red, draggable)
 *   - Wall (dark, impassable)
 *   - Visited (animated cyan, set during algorithm execution)
 *   - Shortest Path (animated gold, set after algorithm finishes)
 *
 * Props:
 *   - row, col: Position in the grid
 *   - isStart, isFinish: Boolean flags for special nodes
 *   - isWall: Whether this node is an impassable wall
 *   - onMouseDown, onMouseEnter, onMouseUp: Event handlers for wall drawing
 */
const Node = ({
  col,
  row,
  isStart,
  isFinish,
  isWall,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}) => {
  // Determine the CSS class based on the node's current state
  // Priority: Finish > Start > Wall > Default
  const extraClassName = isFinish
    ? 'node-finish'
    : isStart
    ? 'node-start'
    : isWall
    ? 'node-wall'
    : '';

  return (
    <div
      id={`node-${row}-${col}`}
      className={`node ${extraClassName}`}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={() => onMouseUp()}
    >
      {/* Show emoji icons for start and finish nodes */}
      {isStart && '🚀'}
      {isFinish && '🎯'}
    </div>
  );
};

export default Node;
