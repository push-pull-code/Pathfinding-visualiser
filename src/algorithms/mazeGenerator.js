/**
 * Maze Generation — Recursive Division Algorithm
 * =================================================
 * This algorithm generates a maze by recursively dividing the grid
 * into smaller chambers using walls with single passages.
 *
 * How it works:
 * 1. Start with an empty grid (no walls)
 * 2. Pick a random orientation (horizontal or vertical)
 * 3. Draw a wall across the chamber in that orientation
 * 4. Punch a single random hole in that wall (the passage)
 * 5. Recursively repeat for the two sub-chambers created
 *
 * This produces a "perfect maze" — every cell is reachable and
 * there is exactly one path between any two cells.
 *
 * Time Complexity:  O(rows * cols) — visits each cell at most once
 * Space Complexity: O(rows * cols) — stores wall positions
 */

/**
 * Generates a list of wall positions using recursive division.
 * Returns an array of {row, col} objects representing where walls should go.
 * The walls are returned in order so they can be animated sequentially.
 *
 * @param {Array<Array<Object>>} grid - The 2D grid of nodes
 * @param {number} startRow - Start node row (walls won't be placed here)
 * @param {number} startCol - Start node col (walls won't be placed here)
 * @param {number} endRow - End node row (walls won't be placed here)
 * @param {number} endCol - End node col (walls won't be placed here)
 * @returns {Array<Object>} Array of {row, col} wall positions in animation order
 */
export function generateMaze(grid, startRow, startCol, endRow, endCol) {
  const walls = [];
  const rows = grid.length;
  const cols = grid[0].length;

  // Step 1: Add border walls around the entire grid
  addBorderWalls(walls, rows, cols, startRow, startCol, endRow, endCol);

  // Step 2: Recursively divide the interior area
  // The interior starts at (1,1) and ends at (rows-2, cols-2)
  recursiveDivision(
    walls,
    1, cols - 2,  // column range (left to right)
    1, rows - 2,  // row range (top to bottom)
    chooseOrientation(cols - 2, rows - 2), // initial orientation
    startRow, startCol, endRow, endCol
  );

  return walls;
}

/**
 * Adds walls around the border of the grid.
 * Skips the start and end node positions.
 */
function addBorderWalls(walls, rows, cols, startRow, startCol, endRow, endCol) {
  for (let col = 0; col < cols; col++) {
    if (!isSpecialNode(0, col, startRow, startCol, endRow, endCol)) {
      walls.push({ row: 0, col });
    }
    if (!isSpecialNode(rows - 1, col, startRow, startCol, endRow, endCol)) {
      walls.push({ row: rows - 1, col });
    }
  }
  for (let row = 1; row < rows - 1; row++) {
    if (!isSpecialNode(row, 0, startRow, startCol, endRow, endCol)) {
      walls.push({ row, col: 0 });
    }
    if (!isSpecialNode(row, cols - 1, startRow, startCol, endRow, endCol)) {
      walls.push({ row, col: cols - 1 });
    }
  }
}

/**
 * Checks if a position is the start or end node.
 * We never place walls on these special nodes.
 */
function isSpecialNode(row, col, startRow, startCol, endRow, endCol) {
  return (row === startRow && col === startCol) || (row === endRow && col === endCol);
}

/**
 * Core recursive function that divides a rectangular region of the grid.
 *
 * @param {Array} walls - Array to push wall positions into
 * @param {number} colStart - Left boundary of the region
 * @param {number} colEnd - Right boundary of the region
 * @param {number} rowStart - Top boundary of the region
 * @param {number} rowEnd - Bottom boundary of the region
 * @param {string} orientation - 'horizontal' or 'vertical'
 * @param {number} startRow/startCol/endRow/endCol - Special node positions
 */
function recursiveDivision(
  walls, colStart, colEnd, rowStart, rowEnd, orientation,
  startRow, startCol, endRow, endCol
) {
  // Base case: region is too small to divide further
  if (colEnd - colStart < 2 || rowEnd - rowStart < 2) return;

  // Determine if we're drawing a horizontal or vertical wall
  const isHorizontal = orientation === 'horizontal';

  // Pick a random position for the wall (must be on an even coordinate
  // to leave room for passages on odd coordinates)
  let wallPosition;
  if (isHorizontal) {
    // Random even row within the region (not on the boundary)
    wallPosition = randomEven(rowStart + 1, rowEnd - 1);
  } else {
    // Random even column within the region (not on the boundary)
    wallPosition = randomEven(colStart + 1, colEnd - 1);
  }

  // Pick a random passage (hole) in the wall (must be on an odd coordinate)
  let passagePosition;
  if (isHorizontal) {
    passagePosition = randomOdd(colStart, colEnd);
  } else {
    passagePosition = randomOdd(rowStart, rowEnd);
  }

  // Draw the wall with the passage
  if (isHorizontal) {
    // Draw a horizontal wall at row = wallPosition
    for (let col = colStart; col <= colEnd; col++) {
      if (col === passagePosition) continue; // Leave the passage open
      if (isSpecialNode(wallPosition, col, startRow, startCol, endRow, endCol)) continue;
      walls.push({ row: wallPosition, col });
    }
    // Recurse on the two sub-regions (above and below the wall)
    recursiveDivision(walls, colStart, colEnd, rowStart, wallPosition - 1,
      chooseOrientation(colEnd - colStart, wallPosition - 1 - rowStart),
      startRow, startCol, endRow, endCol);
    recursiveDivision(walls, colStart, colEnd, wallPosition + 1, rowEnd,
      chooseOrientation(colEnd - colStart, rowEnd - wallPosition - 1),
      startRow, startCol, endRow, endCol);
  } else {
    // Draw a vertical wall at col = wallPosition
    for (let row = rowStart; row <= rowEnd; row++) {
      if (row === passagePosition) continue; // Leave the passage open
      if (isSpecialNode(row, wallPosition, startRow, startCol, endRow, endCol)) continue;
      walls.push({ row, col: wallPosition });
    }
    // Recurse on the two sub-regions (left and right of the wall)
    recursiveDivision(walls, colStart, wallPosition - 1, rowStart, rowEnd,
      chooseOrientation(wallPosition - 1 - colStart, rowEnd - rowStart),
      startRow, startCol, endRow, endCol);
    recursiveDivision(walls, wallPosition + 1, colEnd, rowStart, rowEnd,
      chooseOrientation(colEnd - wallPosition - 1, rowEnd - rowStart),
      startRow, startCol, endRow, endCol);
  }
}

/**
 * Chooses whether to divide horizontally or vertically based on
 * the aspect ratio of the region. Wider regions get vertical walls,
 * taller regions get horizontal walls. Square regions are random.
 */
function chooseOrientation(width, height) {
  if (width < height) return 'horizontal';
  if (height < width) return 'vertical';
  return Math.random() < 0.5 ? 'horizontal' : 'vertical';
}

/**
 * Returns a random even number in the range [min, max].
 * Even positions are used for walls to maintain the maze structure.
 */
function randomEven(min, max) {
  const range = Math.floor((max - min) / 2);
  if (range <= 0) return min % 2 === 0 ? min : min + 1;
  const result = min + Math.floor(Math.random() * (range + 1)) * 2;
  // Ensure the result is even
  return result % 2 === 0 ? result : result - 1;
}

/**
 * Returns a random odd number in the range [min, max].
 * Odd positions are used for passages to maintain the maze structure.
 */
function randomOdd(min, max) {
  const range = Math.floor((max - min) / 2);
  if (range <= 0) return min % 2 === 1 ? min : min + 1;
  const result = min + Math.floor(Math.random() * (range + 1)) * 2;
  // Ensure the result is odd
  return result % 2 === 1 ? result : result + 1;
}
