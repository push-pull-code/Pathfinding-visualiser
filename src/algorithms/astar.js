/**
 * A* Search Algorithm
 * ====================
 * A* is an informed search algorithm that uses a heuristic function
 * to estimate the cost from any node to the goal. It combines:
 *   - g(n): the actual cost from the start node to node n
 *   - h(n): the estimated cost from node n to the goal (heuristic)
 *   - f(n) = g(n) + h(n): the total estimated cost through node n
 *
 * We use the Manhattan Distance as our heuristic because the grid
 * only allows 4-directional movement (no diagonals).
 *
 * A* guarantees the shortest path when the heuristic is admissible
 * (never overestimates), which Manhattan Distance satisfies here.
 *
 * Time Complexity:  O(E log V) with a proper priority queue
 * Space Complexity: O(V) where V = total nodes in the grid
 */

/**
 * Calculates the Manhattan Distance heuristic between two nodes.
 * Manhattan Distance = |x1 - x2| + |y1 - y2|
 * This is admissible for 4-directional grids (never overestimates).
 *
 * @param {Object} nodeA - First node with row and col properties
 * @param {Object} nodeB - Second node with row and col properties
 * @returns {number} The Manhattan distance between the two nodes
 */
function manhattanDistance(nodeA, nodeB) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

/**
 * Performs A* search on the grid.
 * Returns all visited nodes in the order they were explored.
 * Each node's `previousNode` pointer is set so we can trace
 * the shortest path backwards from the finish node.
 *
 * @param {Array<Array<Object>>} grid - 2D array of node objects
 * @param {Object} startNode - The starting node
 * @param {Object} finishNode - The target/finish node
 * @returns {Array<Object>} Visited nodes in exploration order
 */
export function astar(grid, startNode, finishNode) {
  const visitedNodesInOrder = [];

  // Initialize start node costs
  startNode.distance = 0;                                    // g(n) = 0
  startNode.heuristic = manhattanDistance(startNode, finishNode); // h(n)
  startNode.totalCost = startNode.heuristic;                 // f(n) = g + h

  // Open set: nodes to be evaluated (start with just the start node)
  const openSet = getAllNodes(grid);

  while (openSet.length > 0) {
    // Sort by f(n) = totalCost. Pick the most promising node.
    sortByTotalCost(openSet);
    const currentNode = openSet.shift();

    // Skip wall nodes — they are impassable
    if (currentNode.isWall) continue;

    // If the best node has infinite cost, we're trapped (no path exists)
    if (currentNode.distance === Infinity) return visitedNodesInOrder;

    // Mark this node as visited and record it
    currentNode.isVisited = true;
    visitedNodesInOrder.push(currentNode);

    // If we've reached the finish, we're done!
    if (currentNode === finishNode) return visitedNodesInOrder;

    // Explore all unvisited neighbors and update their costs
    updateNeighbors(currentNode, grid, finishNode);
  }

  return visitedNodesInOrder;
}

/**
 * Sorts nodes by their total estimated cost f(n) = g(n) + h(n).
 * Nodes with lower f(n) are explored first (most promising).
 */
function sortByTotalCost(nodes) {
  nodes.sort((a, b) => {
    // Primary sort: by f(n) = totalCost
    if (a.totalCost !== b.totalCost) return a.totalCost - b.totalCost;
    // Tie-breaker: prefer nodes closer to the goal (higher g, lower h)
    return a.heuristic - b.heuristic;
  });
}

/**
 * For each unvisited neighbor of the current node, calculate whether
 * going through the current node provides a shorter path. If yes,
 * update the neighbor's g(n), h(n), f(n), and previousNode pointer.
 */
function updateNeighbors(node, grid, finishNode) {
  const neighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of neighbors) {
    // New g(n) = current node's g + 1 (each step costs 1)
    const newDistance = node.distance + 1;
    if (newDistance < neighbor.distance) {
      neighbor.distance = newDistance;
      neighbor.heuristic = manhattanDistance(neighbor, finishNode);
      neighbor.totalCost = neighbor.distance + neighbor.heuristic;
      neighbor.previousNode = node;
    }
  }
}

/**
 * Gets all unvisited neighbors (up, down, left, right) of a node.
 * Diagonal movement is not allowed.
 */
function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);       // Up
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]); // Down
  if (col > 0) neighbors.push(grid[row][col - 1]);       // Left
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]); // Right
  return neighbors.filter((neighbor) => !neighbor.isVisited);
}

/**
 * Flattens the 2D grid into a 1D array of all nodes.
 */
function getAllNodes(grid) {
  const nodes = [];
  for (const row of grid) {
    for (const node of row) {
      nodes.push(node);
    }
  }
  return nodes;
}
