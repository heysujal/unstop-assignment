import { useState, useCallback, useEffect } from 'react'
import {
  getAllRooms,
  getFloor,
  getRoomsOnFloor,
  findOptimalRooms,
  generateRandomOccupancy,
  totalTravelTime,
} from './utils/bookingEngine'
import './App.css'

function App() {
  const [occupiedRooms, setOccupiedRooms] = useState(new Set())
  const [bookedRooms, setBookedRooms] = useState([])
  const [roomCount, setRoomCount] = useState('')
  const [toast, setToast] = useState(null)
  const [lastTravelTime, setLastTravelTime] = useState(null)

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type })
  }, [])

  const totalRooms = 97
  const occupiedCount = occupiedRooms.size
  const bookedCount = bookedRooms.length
  const availableCount = totalRooms - occupiedCount - bookedCount

  // Handle booking
  const handleBook = useCallback(() => {
    const count = parseInt(roomCount)
    
    if (isNaN(count) || count < 1) {
      showToast('Please enter a valid number of rooms (1-5)', 'error')
      return
    }
    if (count > 5) {
      showToast('Maximum 5 rooms can be booked at a time', 'error')
      return
    }

    // Combine occupied and currently booked rooms
    const unavailable = new Set([...occupiedRooms, ...bookedRooms])
    const result = findOptimalRooms(unavailable, count)

    if (!result) {
      showToast('Not enough rooms available for this booking', 'error')
      return
    }

    setBookedRooms(prev => [...prev, ...result.rooms])
    setLastTravelTime(result.travelTime)
    setRoomCount('')
    showToast(
      `Booked ${count} room${count > 1 ? 's' : ''}: ${result.rooms.join(', ')} — Travel time: ${result.travelTime} min`,
      'success'
    )
  }, [roomCount, occupiedRooms, bookedRooms, showToast])

  // Handle random occupancy
  const handleRandom = useCallback(() => {
    const newOccupied = generateRandomOccupancy()
    setOccupiedRooms(newOccupied)
    setBookedRooms([])
    setLastTravelTime(null)
    showToast(`Random occupancy generated — ${newOccupied.size} rooms occupied`, 'info')
  }, [showToast])

  // Handle reset
  const handleReset = useCallback(() => {
    setOccupiedRooms(new Set())
    setBookedRooms([])
    setRoomCount('')
    setLastTravelTime(null)
    showToast('All bookings and occupancy cleared', 'info')
  }, [showToast])

  // Get room status
  const getRoomStatus = useCallback((roomNumber) => {
    if (bookedRooms.includes(roomNumber)) return 'booked'
    if (occupiedRooms.has(roomNumber)) return 'occupied'
    return 'available'
  }, [occupiedRooms, bookedRooms])

  // Handle key press for booking input
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter') handleBook()
  }, [handleBook])

  // Build floors array (10 down to 1 for display, top floor first)
  const floors = []
  for (let f = 10; f >= 1; f--) {
    floors.push({
      number: f,
      rooms: getRoomsOnFloor(f),
    })
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="header-icon">🏨</div>
            <div>
              <h1 className="header-title">Hotel Room Reservation</h1>
              <p className="header-subtitle">97 Rooms · 10 Floors · Smart Booking</p>
            </div>
          </div>

          <div className="controls-panel">
            <div className="input-group">
              <label className="input-label" htmlFor="room-count-input">Rooms</label>
              <input
                id="room-count-input"
                className="room-input"
                type="number"
                min="1"
                max="5"
                value={roomCount}
                onChange={(e) => setRoomCount(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="1-5"
              />
            </div>

            <button
              id="book-btn"
              className="btn btn-primary"
              onClick={handleBook}
              disabled={!roomCount}
            >
              <span className="btn-icon">📋</span>
              Book
            </button>

            <button
              id="random-btn"
              className="btn btn-secondary"
              onClick={handleRandom}
            >
              <span className="btn-icon">🎲</span>
              Random
            </button>

            <button
              id="reset-btn"
              className="btn btn-danger"
              onClick={handleReset}
            >
              <span className="btn-icon">↺</span>
              Reset
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Stats Bar */}
        <div className="stats-bar">
          <div className="stat-card">
            <span className="stat-label">Available</span>
            <span className="stat-value available">{availableCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Occupied</span>
            <span className="stat-value occupied">{occupiedCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Booked</span>
            <span className="stat-value booked">{bookedCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Travel Time</span>
            <span className="stat-value time">
              {lastTravelTime !== null ? `${lastTravelTime} min` : '—'}
            </span>
          </div>
        </div>

        {/* Booking Details */}
        {bookedRooms.length > 0 && (
          <div className="booking-details">
            <div className="booking-details-title">
              <span>★</span> Current Booking
            </div>
            <div className="booking-rooms-list">
              {bookedRooms.map(room => (
                <span key={room} className="booking-room-tag">
                  Room {room}
                </span>
              ))}
            </div>
            <div className="booking-travel-info">
              Total travel time between first and last room:
              <span className="travel-time-badge">
                🕐 {totalTravelTime(bookedRooms)} min
              </span>
            </div>
          </div>
        )}

        {/* Building Visualization */}
        <section className="building-section">
          <div className="section-title">Building Layout</div>
          <div className="building-wrapper">
            {/* Elevator / Stairs Shaft */}
            <div className="elevator-shaft">
              <span className="elevator-icon">🛗</span>
              <span className="stairs-label">Stairs & Lift</span>
            </div>

            {/* Floors */}
            <div className="floors-container">
              {floors.map(floor => (
                <div key={floor.number} className="floor-row">
                  <div className="floor-label">F{floor.number}</div>
                  <div className="rooms-row">
                    {floor.rooms.map(room => {
                      const status = getRoomStatus(room)
                      return (
                        <div
                          key={room}
                          className={`room-cell ${status}`}
                          title={`Room ${room} — ${status}`}
                        >
                          {room}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Legend */}
        <div className="legend">
          <div className="legend-item">
            <div className="legend-dot available"></div>
            Available
          </div>
          <div className="legend-item">
            <div className="legend-dot occupied"></div>
            Occupied
          </div>
          <div className="legend-item">
            <div className="legend-dot booked"></div>
            Just Booked
          </div>
          <div className="legend-item" style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
            Horizontal: 1 min/room · Vertical: 2 min/floor
          </div>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <span>
            {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
