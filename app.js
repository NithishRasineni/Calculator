// Simple web calculator logic with basic sanitization
const display = document.getElementById('display')
const keys = document.querySelectorAll('.key')
const equals = document.getElementById('equals')
const themeToggle = document.getElementById('theme-toggle')

let expr = ''

function updateDisplay(txt){
  display.textContent = txt || '0'
}

function safeEval(input){
  // allow digits, operators, parentheses, percent, spaces, dot
  if(!/^[0-9+\-*/().%\s]*$/.test(input)) throw new Error('Invalid characters')
  // Replace multiple leading zeros or accidental sequences handled by JS evaluation
  // Evaluate using Function to avoid direct eval()
  // Note: we validated characters above but avoid exposing host objects
  // Support percent: keep as % (JS supports % as remainder)
  const fn = new Function('return (' + input + ')')
  const value = fn()
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    throw new Error('Invalid result')
  }
  return value
}

keys.forEach(k => k.addEventListener('click', () => {
  const v = k.dataset.value
  const action = k.dataset.action
  if(action === 'clear'){
    expr = ''
    updateDisplay('')
    return
  }
  if(action === 'back'){
    expr = expr.slice(0, -1)
    updateDisplay(expr)
    return
  }
  if(v !== undefined){
    expr += v
    updateDisplay(expr)
  }
}))

equals.addEventListener('click', ()=>{
  try{
    const val = safeEval(expr)
    expr = Number.isInteger(val) ? String(val) : String(+val.toFixed(10)).replace(/\.0+$/, '')
    updateDisplay(expr)
  } catch(e){
    updateDisplay('Error')
    expr = ''
  }
})

// keyboard support
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter') { equals.click(); e.preventDefault(); return }
  if(e.key === 'Backspace') { document.querySelector('[data-action="back"]').click(); e.preventDefault(); return }
  if(e.key === 'Escape') { document.querySelector('[data-action="clear"]').click(); e.preventDefault(); return }
  if(/^[0-9+\-*/().%]$/.test(e.key)){
    expr += e.key
    updateDisplay(expr)
    e.preventDefault()
  }
})

// Theme toggle
function applyTheme(name){
  if(name === 'dark') document.documentElement.classList.add('dark')
  else document.documentElement.classList.remove('dark')
  localStorage.setItem('theme', name)
  themeToggle.textContent = name === 'light' ? '☼' : '☾'
}

themeToggle.addEventListener('click', ()=>{
  const current = localStorage.getItem('theme') || 'light'
  applyTheme(current === 'light' ? 'dark' : 'light')
})

// init
applyTheme(localStorage.getItem('theme') || 'light')
updateDisplay('')
