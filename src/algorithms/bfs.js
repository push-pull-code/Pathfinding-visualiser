/**
 * Breadth-First Search (BFS) Algorithm
 * ======================================
 * BFS is an uninformed search algorithm that explores all nodes at the
 * current depth level before moving on to the next depth level.
 *
 * How it works:
 * 1. Start with the start node in a FIFO queue
 * 2. Dequeue the front node, mark it as visited
 * 3. Enqueue all unvisited, non-wall neighbors
 * 4. Repeat until we find the end node or the queue is empty
 *
 * BFS guarantees the shortest path in an unweighted graph because
 * it explores nodes level by level (closest nodes first).
 *
 * Key data structure: Queue (FIFO — First In, First Out)
 * - This is what makes BFS different from DFS (which uses a Stack)
 *
 * Time Complexity:  O(V + E) where V = vertices, E = edges
 * Space Complexity: O(V) for the queue and visited set
 */

/**
 * Performs BFS on the grid.
 * Returns all visited nodes in the order they were explored.
 * Sets each node's `previousNode` pointer for path reconstruction.
 *
 * @param {Array<Array<Object>>} grid - 2D array of node objects
 * @param {Object} startNode - The starting node
 * @param {Object} endNode - The target/end node
 * @returns {Array<Object>} Visited nodes in exploration order
 */
export function bfs(grid, startNode, endNode) {
  // FIFO queue — nodes are explored in the order they were discovered
  const queue = [startNode];

  // Track visited nodes to avoid revisiting (would cause infinite loops)
  const visited = new Set();
  visited.add(startNode);

  // Record the order in which nodes are visited (for animation)
  const visitedNodesInOrder = [];

  // Initialize start node distance
  startNode.distance = 0;

  while (queue.length > 0) {
    // Dequeue the first node (FIFO order — this is what makes it BFS!)
    const currentNode = queue.shift();

    // Record this node as visited (for the visualization animation)
    visitedNodesInOrder.push(currentNode);

    // If we've found the end node, we're done!
    if (currentNode === endNode) {
      return visitedNodesInOrder;
    }

    // Get all 4-directional neighbors (up, down, left, right)
    const neighbors = getNeighbors(grid, currentNode);

    for (const neighbor of neighbors) {
      // Only explore unvisited, non-wall neighbors
      if (!visited.has(neighbor) && !neighbor.isWall) {
        visited.add(neighbor);               // Mark as visited immediately
        neighbor.previousNode = currentNode;  // Track the path back
        queue.push(neighbor);                 // Enqueue for future exploration
      }
    }
  }

  // If we get here, no path was found (all reachable nodes explored)
  return visitedNodesInOrder;
}

/**
 * Gets all 4-directional neighbors (up, down, left, right) of a node.
 * Boundary checks ensure we don't go outside the grid.
 *
 * @param {Array<Array<Object>>} grid - The 2D grid
 * @param {Object} node - The node to get neighbors for
 * @returns {Array<Object>} Array of neighboring nodes
 */
function getNeighbors(grid, node) {
  const neighbors = [];
  const { row, col } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);                // Up
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);  // Down
  if (col > 0) neighbors.push(grid[row][col - 1]);                // Left
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]); // Right
  return neighbors;
}