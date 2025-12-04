const anchor = document.getElementById('anchor')
let isDragging = false
let offsetX, offsetY

anchor.addEventListener('mousedown', (e) => {
  isDragging = true

  // Calculate offset between cursor and element's top-left corner
  const rect = anchor.getBoundingClientRect()
  offsetX = e.clientX - rect.left
  offsetY = e.clientY - rect.top

  anchor.style.cursor = 'grabbing'
})

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return

  anchor.style.left = e.clientX - offsetX + 'px'
  anchor.style.top = e.clientY - offsetY + 'px'
})

document.addEventListener('mouseup', () => {
  isDragging = false
  anchor.style.cursor = 'move'
})

