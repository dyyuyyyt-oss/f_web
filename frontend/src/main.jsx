import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import WakeBanner from './components/WakeBanner.jsx'
import './index.css'
import './pages/interior.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <WakeBanner />
  </React.StrictMode>,
)
