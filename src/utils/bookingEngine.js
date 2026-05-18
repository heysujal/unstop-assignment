/**
 * Hotel Room Reservation - Booking Engine
 * 
 * Hotel layout:
 * - Floors 1-9: 10 rooms each (101-110, 201-210, ..., 901-910)
 * - Floor 10: 7 rooms (1001-1007)
 * - Total: 97 rooms
 * 
 * Travel time:
 * - Horizontal: 1 min per adjacent room
 * - Vertical: 2 min per floor
 */

// Generate all room numbers
export function getAllRooms() {
  const rooms = [];
  for (let floor = 1; floor <= 9; floor++) {
    for (let room = 1; room <= 10; room++) {
      rooms.push(floor * 100 + room);
    }
  }
  for (let room = 1; room <= 7; room++) {
    rooms.push(1000 + room);
  }
  return rooms;
}

// Get floor number from room number
export function getFloor(roomNumber) {
  return Math.floor(roomNumber / 100);
}

// Get room position on floor (0-indexed from left/stairs side)
export function getRoomPosition(roomNumber) {
  return (roomNumber % 100) - 1;
}

// Calculate travel time between two rooms
export function travelTime(room1, room2) {
  const floor1 = getFloor(room1);
  const floor2 = getFloor(room2);
  const pos1 = getRoomPosition(room1);
  const pos2 = getRoomPosition(room2);

  const verticalTime = Math.abs(floor1 - floor2) * 2;
  const horizontalTime = Math.abs(pos1 - pos2);

  return verticalTime + horizontalTime;
}

// Calculate total travel time for a set of rooms
// This is the travel time between the first and last room in the booking
// when considering the optimal path visiting all rooms
export function totalTravelTime(rooms) {
  if (rooms.length <= 1) return 0;

  const sorted = [...rooms].sort((a, b) => a - b);
  
  // Calculate the travel time between the first and last booked room
  // The "first" and "last" are determined by the path that minimizes travel
  // For simplicity and correctness, we calculate min travel from first to last room
  // considering all rooms must be visited
  let minTime = Infinity;
  
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      // Not just first/last - we need the total span
    }
  }

  // The total travel time between first and last room in the booking
  // We find the pair with minimum max-span
  // Actually per the problem: "minimize the total travel time between the first and last room"
  // This means the travel time from the room closest to stairs to the room farthest
  // Let's calculate the max travel from any room to any other room in the set
  
  // Per the problem statement, we want to minimize travel time between the
  // first and last room in the booking. This essentially means the maximum
  // pairwise distance, which represents the span of the booked rooms.
  let maxTime = 0;
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const t = travelTime(sorted[i], sorted[j]);
      if (t > maxTime) maxTime = t;
    }
  }
  
  return maxTime;
}

// Get rooms on a specific floor
export function getRoomsOnFloor(floor) {
  if (floor === 10) {
    return [1001, 1002, 1003, 1004, 1005, 1006, 1007];
  }
  const rooms = [];
  for (let i = 1; i <= 10; i++) {
    rooms.push(floor * 100 + i);
  }
  return rooms;
}

// Find the best combination of `count` rooms from `available` rooms on a single floor
function bestCombinationOnFloor(availableRooms, count) {
  if (availableRooms.length < count) return null;
  if (availableRooms.length === count) return { rooms: [...availableRooms], cost: totalTravelTime(availableRooms) };

  // Generate all combinations of `count` rooms from available
  const combinations = getCombinations(availableRooms, count);
  
  let bestCombo = null;
  let bestCost = Infinity;
  
  for (const combo of combinations) {
    const cost = totalTravelTime(combo);
    if (cost < bestCost) {
      bestCost = cost;
      bestCombo = combo;
    }
  }
  
  return bestCombo ? { rooms: bestCombo, cost: bestCost } : null;
}

// Generate combinations
function getCombinations(arr, k) {
  if (k === 0) return [[]];
  if (arr.length === 0) return [];
  
  const results = [];
  
  function combine(start, current) {
    if (current.length === k) {
      results.push([...current]);
      return;
    }
    for (let i = start; i <= arr.length - (k - current.length); i++) {
      current.push(arr[i]);
      combine(i + 1, current);
      current.pop();
    }
  }
  
  combine(0, []);
  return results;
}

/**
 * Main booking algorithm
 * 
 * Strategy:
 * 1. First try to book all rooms on the same floor (priority)
 * 2. If not possible on one floor, find the combination across floors 
 *    that minimizes total travel time
 * 
 * @param {Set} occupiedRooms - Set of currently occupied room numbers
 * @param {number} count - Number of rooms to book (1-5)
 * @returns {object} - { rooms: number[], travelTime: number } or null if not possible
 */
export function findOptimalRooms(occupiedRooms, count) {
  if (count < 1 || count > 5) return null;

  const allRooms = getAllRooms();
  const availableRooms = allRooms.filter(r => !occupiedRooms.has(r));
  
  if (availableRooms.length < count) return null;

  // Strategy 1: Try same floor first
  let bestSingleFloor = null;
  let bestSingleFloorCost = Infinity;

  for (let floor = 1; floor <= 10; floor++) {
    const floorRooms = getRoomsOnFloor(floor).filter(r => !occupiedRooms.has(r));
    const result = bestCombinationOnFloor(floorRooms, count);
    
    if (result && result.cost < bestSingleFloorCost) {
      bestSingleFloorCost = result.cost;
      bestSingleFloor = result;
    }
  }

  if (bestSingleFloor) {
    return {
      rooms: bestSingleFloor.rooms.sort((a, b) => a - b),
      travelTime: bestSingleFloor.cost
    };
  }

  // Strategy 2: Cross-floor booking - find combination minimizing travel time
  // Since max booking is 5, we can use combinations approach
  // But 97 choose 5 could be large. Let's be smarter.
  
  // Group available rooms by floor
  const availableByFloor = {};
  for (let floor = 1; floor <= 10; floor++) {
    availableByFloor[floor] = getRoomsOnFloor(floor).filter(r => !occupiedRooms.has(r));
  }

  // For cross-floor, we try combinations of floors and pick the best rooms
  // Since we need to minimize travel between first and last room,
  // prefer adjacent floors and rooms close to stairs
  
  let bestCrossFloor = null;
  let bestCrossFloorCost = Infinity;

  // Try all combinations of available rooms (limited to reasonable search)
  // For count <= 5 and 97 rooms, we need a smart approach
  // Group by contiguous floor ranges and try combinations
  
  const floors = [];
  for (let f = 1; f <= 10; f++) {
    if (availableByFloor[f].length > 0) {
      floors.push(f);
    }
  }

  // Try combinations of 2-5 floors (since we need rooms from multiple floors)
  for (let numFloors = 2; numFloors <= Math.min(count, floors.length); numFloors++) {
    const floorCombos = getCombinations(floors, numFloors);
    
    for (const floorCombo of floorCombos) {
      // Distribute count rooms across these floors
      // Try all valid distributions
      const floorAvailable = floorCombo.map(f => availableByFloor[f]);
      const maxPerFloor = floorAvailable.map(rooms => rooms.length);
      
      // Generate distributions of `count` across `numFloors` floors
      const distributions = getDistributions(count, maxPerFloor);
      
      for (const dist of distributions) {
        // For each distribution, find best rooms on each floor
        const selectedRooms = [];
        let valid = true;
        
        for (let i = 0; i < numFloors; i++) {
          if (dist[i] === 0) continue;
          const best = bestCombinationOnFloor(floorAvailable[i], dist[i]);
          if (!best) {
            valid = false;
            break;
          }
          selectedRooms.push(...best.rooms);
        }
        
        if (!valid || selectedRooms.length !== count) continue;
        
        const cost = totalTravelTime(selectedRooms);
        if (cost < bestCrossFloorCost) {
          bestCrossFloorCost = cost;
          bestCrossFloor = selectedRooms;
        }
      }
    }
  }

  if (bestCrossFloor) {
    return {
      rooms: bestCrossFloor.sort((a, b) => a - b),
      travelTime: bestCrossFloorCost
    };
  }

  return null;
}

// Generate all ways to distribute `total` items across `buckets` with max constraints
function getDistributions(total, maxPerBucket) {
  const results = [];
  
  function distribute(index, remaining, current) {
    if (index === maxPerBucket.length) {
      if (remaining === 0) {
        results.push([...current]);
      }
      return;
    }
    
    const maxForThis = Math.min(remaining, maxPerBucket[index]);
    for (let i = 0; i <= maxForThis; i++) {
      // At least some room from each floor if we're including it in the combo
      // But we allow 0 to handle flexibility
      current.push(i);
      distribute(index + 1, remaining - i, current);
      current.pop();
    }
  }
  
  distribute(0, total, []);
  return results;
}

// Generate random occupancy
export function generateRandomOccupancy() {
  const allRooms = getAllRooms();
  const occupied = new Set();
  
  // Randomly occupy 30-70% of rooms
  const occupancyRate = 0.3 + Math.random() * 0.4;
  
  for (const room of allRooms) {
    if (Math.random() < occupancyRate) {
      occupied.add(room);
    }
  }
  
  return occupied;
}
