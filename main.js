import './style.css'
import { ReactionTest, MemoryMatch } from './src/utils/assessments'

// State management
let state = {
  view: 'dashboard',
  logs: JSON.parse(localStorage.getItem('logs')) || [],
  assessments: JSON.parse(localStorage.getItem('assessments')) || []
}

function setState(newState) {
  state = { ...state, ...newState }
  render()
}

// Components
const Dashboard = () => {
  const lastLog = state.logs[state.logs.length - 1]
  const fogLevel = lastLog ? lastLog.fog : '?'

  const getLatest = (type) => {
    const filtered = state.assessments.filter(a => a.type === type)
    if (filtered.length === 0) return 'N/A'
    return filtered[filtered.length - 1].score
  }

  const reactionLatest = getLatest('reaction')
  const memoryLatest = getLatest('memory')

  return `
    <div class="glass-card" style="text-align: center; margin-bottom: 2rem;">
      <h2 style="color: var(--text-muted); font-size: 0.9rem; text-transform: uppercase; margin-bottom: 0.5rem;">Current Fog Score</h2>
      <div style="font-size: 4rem; font-weight: 700; background: linear-gradient(135deg, var(--accent-secondary), var(--accent-tertiary)); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
        ${fogLevel}
      </div>
      <p style="margin-top: 1rem; opacity: 0.8;">${lastLog ? 'Last tracked ' + new Date(lastLog.date).toLocaleTimeString() : 'No data yet today'}</p>
    </div>

    <div class="glass-card" style="margin-bottom: 2rem;">
      <h3 style="font-size: 0.9rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 1rem;">Latest Performance</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: center;">
        <div>
          <div style="font-size: 1.2rem; font-weight: 600; color: var(--accent-secondary);">${reactionLatest}${reactionLatest !== 'N/A' ? 'ms' : ''}</div>
          <div style="font-size: 0.7rem; color: var(--text-muted);">Reaction</div>
        </div>
        <div>
          <div style="font-size: 1.2rem; font-weight: 600; color: var(--accent-tertiary);">${memoryLatest}${memoryLatest !== 'N/A' ? '%' : ''}</div>
          <div style="font-size: 0.7rem; color: var(--text-muted);">Memory</div>
        </div>
      </div>
    </div>

    <div class="glass-card" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem;">
      <div style="text-align: center;">
        <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🧠</div>
        <button id="start-reaction" class="btn btn-primary" style="width: 100%; font-size: 0.8rem;">Reaction Test</button>
      </div>
      <div style="text-align: center;">
        <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🧩</div>
        <button id="start-memory" class="btn btn-primary" style="width: 100%; font-size: 0.8rem;">Memory Match</button>
      </div>
    </div>

    <button id="view-insights" class="btn" style="width: 100%; background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-main);">📈 Trends & Insights</button>
  `
}

const LogForm = () => {
  return `
    <div class="glass-card">
      <h2 style="margin-bottom: 1.5rem;">Daily Reflection</h2>
      <div style="margin-bottom: 1.5rem;">
        <label style="display: block; margin-bottom: 0.8rem;">How's your mental clarity? (1-10)</label>
        <input type="range" id="fog-range" min="1" max="10" value="5" style="width: 100%; accent-color: var(--accent-primary);">
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-top: 0.5rem; color: var(--text-muted);">
          <span>Clear 🌈</span>
          <span>Heavy 🌫️</span>
        </div>
      </div>
      <button id="submit-log" class="btn btn-primary" style="width: 100%;">Save Entry</button>
      <button id="cancel-log" class="btn" style="width: 100%; margin-top: 0.5rem; background: transparent; color: var(--text-muted);">Cancel</button>
    </div>
  `
}

const AssessmentView = (title) => {
  return `
    <div class="glass-card">
      <h2 style="margin-bottom: 1.5rem;">${title}</h2>
      <div id="assessment-area" style="min-height: 200px;"></div>
      <button id="exit-assessment" class="btn" style="width: 100%; margin-top: 1.5rem; background: transparent; color: var(--text-muted);">Quit</button>
    </div>
  `
}

const InsightsView = () => {
  const logs = state.logs.slice(-7)
  const reactionData = state.assessments.filter(a => a.type === 'reaction').slice(-7)
  const memoryData = state.assessments.filter(a => a.type === 'memory').slice(-7)

  const renderChart = (title, data, key, unit, color) => {
    const maxValue = Math.max(...data.map(d => d[key]), 1)
    return `
            <h3 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; margin-top: 1.5rem; margin-bottom: 0.8rem;">${title}</h3>
            <div style="display: flex; align-items: flex-end; height: 80px; gap: 0.4rem; margin-bottom: 0.5rem;">
                ${data.map(d => `
                    <div style="flex: 1; background: ${color}; height: ${(d[key] / maxValue) * 100}%; border-radius: 3px; position: relative;" title="${d[key]}${unit}">
                        <span style="position: absolute; top: -15px; left: 50%; translate: -50% 0; font-size: 0.6rem; opacity: 0.8;">${d[key]}</span>
                    </div>
                `).join('')}
                ${data.length === 0 ? '<p style="color: var(--text-muted); width: 100%; text-align: center; font-size: 0.8rem;">No data</p>' : ''}
            </div>
        `
  }

  return `
      <div class="glass-card">
        <h2 style="margin-bottom: 1rem;">Health Trends</h2>
        
        <h3 style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.8rem;">Fog Level (Subjective)</h3>
        <div style="display: flex; align-items: flex-end; height: 100px; gap: 0.5rem; margin-bottom: 1rem;">
          ${logs.map(l => `
            <div style="flex: 1; background: var(--accent-primary); height: ${(l.fog / 10) * 100}%; border-radius: 5px 5px 0 0; position: relative;">
               <span style="position: absolute; top: -20px; left: 50%; translate: -50% 0; font-size: 0.7rem;">${l.fog}</span>
            </div>
          `).join('')}
          ${logs.length === 0 ? '<p style="color: var(--text-muted); width: 100%; text-align: center;">No logs yet</p>' : ''}
        </div>

        ${renderChart('Reaction Time', reactionData, 'score', 'ms', 'var(--accent-secondary)')}
        ${renderChart('Memory Accuracy', memoryData, 'score', '%', 'var(--accent-tertiary)')}

        <p style="font-size: 0.7rem; color: var(--text-muted); margin-top: 1.5rem;">Data shows trends for your most recent entries. Consistency is key!</p>
        <button id="back-to-dash" class="btn" style="width: 100%; margin-top: 1.5rem; background: transparent; color: var(--text-muted);">Back</button>
      </div>
    `
}

// Rendering
function render() {
  const container = document.getElementById('main-content')
  if (state.view === 'dashboard') {
    container.innerHTML = Dashboard()

    document.getElementById('start-reaction')?.addEventListener('click', () => {
      runMultiRound('reaction', 5, (finalScore) => {
        saveAssessment('reaction', finalScore)
      })
    })

    document.getElementById('start-memory')?.addEventListener('click', () => {
      runMultiRound('memory', 5, (finalScore) => {
        saveAssessment('memory', finalScore)
      })
    })

    document.getElementById('view-insights')?.addEventListener('click', () => {
      setState({ view: 'insights' })
    })

  } else if (state.view === 'log') {
    // ... (rest remains same)
    container.innerHTML = LogForm()

    document.getElementById('submit-log')?.addEventListener('click', () => {
      const fog = document.getElementById('fog-range').value
      const newLogs = [...state.logs, { date: new Date().toISOString(), fog: parseInt(fog) }]
      localStorage.setItem('logs', JSON.stringify(newLogs))
      setState({ view: 'dashboard', logs: newLogs })
    })

    document.getElementById('cancel-log')?.addEventListener('click', () => {
      setState({ view: 'dashboard' })
    })

  } else if (state.view === 'assessment') {
    const title = `${state.activeType === 'reaction' ? 'Reaction Test' : 'Memory Match'} (Round ${state.currentRound}/${state.totalRounds})`
    container.innerHTML = AssessmentView(title)

    document.getElementById('exit-assessment')?.addEventListener('click', () => {
      state.cancelAssessment = true
      setState({ view: 'dashboard' })
    })
  } else if (state.view === 'insights') {
    container.innerHTML = InsightsView()
    document.getElementById('back-to-dash')?.addEventListener('click', () => {
      setState({ view: 'dashboard' })
    })
  }
}

function runMultiRound(type, rounds, onSessionComplete) {
  state.totalRounds = rounds
  state.currentRound = 1
  state.cancelAssessment = false
  let sessionScores = []

  const nextRound = () => {
    if (state.cancelAssessment) return

    if (state.currentRound > state.totalRounds) {
      const finalAvg = Math.round(sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length)
      onSessionComplete(finalAvg)
      setState({ view: 'dashboard' })
      return
    }

    setState({ view: 'assessment', activeType: type })

    const assessment = type === 'reaction'
      ? ReactionTest((score) => {
        sessionScores.push(score)
        state.currentRound++
        setTimeout(nextRound, 800)
      })
      : MemoryMatch((success) => {
        sessionScores.push(success ? 100 : 0)
        state.currentRound++
        setTimeout(nextRound, 800)
      })

    assessment.start()
  }

  nextRound()
}

function saveAssessment(type, score) {
  const newAssessments = [...state.assessments, { date: new Date().toISOString(), type, score }]
  localStorage.setItem('assessments', JSON.stringify(newAssessments))
  setState({ assessments: newAssessments })
}

// Global Event Listeners
document.getElementById('quick-log')?.addEventListener('click', () => {
  setState({ view: 'log' })
})

// Initial Render
render()
