/**
 * Dijkstra's Algorithm
 * =====================
 * Dijkstra's is an uninformed (blind) search algorithm that finds the
 * shortest path from a source node to all other nodes in a weighted graph.
 *
 * How it works:
 * 1. Set the distance of the start node to 0, all others to Infinity
 * 2. Pick the unvisited node with the smallest distance
 * 3. For each unvisited neighbor, calculate tentative distance through current node
 * 4. If the tentative distance is less than the current distance, update it
 * 5. Mark the current node as visited
 * 6. Repeat until we reach the finish node or all reachable nodes are visited
 *
 * In our grid, all edges have weight 1, so Dijkstra's behaves like BFS here.
 * However, the implementation uses a sorted list (simulating a priority queue)
 * which demonstrates the algorithm's general-purpose nature.
 *
 * Time Complexity:  O(V^2) with our array-based approach (O(V log V) with a real heap)
 * Space Complexity: O(V) where V = total nodes in the grid
 *
 * Note: Dijkstra's guarantees the shortest path for non-negative edge weights.
 */

/**
 * Performs Dijkstra's algorithm on the grid.
 * Returns all visited nodes in the order they were explored.
 * Sets each node's `previousNode` pointer for path reconstruction.
 *
 * @param {Array<Array<Object>>} grid - 2D array of node objects
 * @param {Object} startNode - The starting node
 * @param {Object} finishNode - The target/finish node
 * @returns {Array<Object>} Visited nodes in exploration order
 */
export function dijkstra(grid, startNode, finishNode) {
  const visitedNodesInOrder = [];

  // Initialize: start node has distance 0
  startNode.distance = 0;

  // Get all nodes as our "unvisited set"
  const unvisitedNodes = getAllNodes(grid);

  while (unvisitedNodes.length > 0) {
    // Sort to find the node with the smallest distance (priority queue simulation)
    sortNodesByDistance(unvisitedNodes);

    // Take the closest unvisited node
    const closestNode = unvisitedNodes.shift();

    // Skip wall nodes — they are impassable obstacles
    if (closestNode.isWall) continue;

    // If the closest node has distance Infinity, all remaining nodes
    // are unreachable (we're trapped behind walls). Stop here.
    if (closestNode.distance === Infinity) return visitedNodesInOrder;

    // Mark this node as visited and add to our result
    closestNode.isVisited = true;
    visitedNodesInOrder.push(closestNode);

    // If we've reached the finish node, we found the shortest path!
    if (closestNode === finishNode) return visitedNodesInOrder;

    // Update distances for all unvisited neighbors
    updateUnvisitedNeighbors(closestNode, grid);
  }

  return visitedNodesInOrder;
}

/**
 * Sorts nodes by distance (ascending). This simulates extracting
 * the minimum from a priority queue.
 */
function sortNodesByDistance(unvisitedNodes) {
  unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

/**
 * For each unvisited neighbor of the current node, update its distance
 * if going through the current node is shorter. Since all edges have
 * weight 1, the new distance is always currentNode.distance + 1.
 */
function updateUnvisitedNeighbors(node, grid) {
  const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
  for (const neighbor of unvisitedNeighbors) {
    neighbor.distance = node.distance + 1;
    neighbor.previousNode = node;
  }
}

/**
 * Gets all unvisited neighbors (up, down, left, right) of a node.
 * Only 4-directional movement is allowed (no diagonals).
 */
function getUnvisitedNeighbors(node, grid) {
  const neighbors = [];
  const { col, row } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);                // Up
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);  // Down
  if (col > 0) neighbors.push(grid[row][col - 1]);                // Left
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]); // Right
  return neighbors.filter((neighbor) => !neighbor.isVisited);
}

/**
 * Flattens the 2D grid into a 1D array of all node objects.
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
