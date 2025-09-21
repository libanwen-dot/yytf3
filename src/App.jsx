// ✅ 全面升级为底部菜单导航结构 + 多页展示
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from "./components/ui/button"
import { Card, CardContent } from "./components/ui/card"
import { Input } from "./components/ui/input"
import { Textarea } from "./components/ui/textarea"
import { Mic, Volume2, Send, Loader2, AlarmClock, CheckCircle, Download, Globe, Home, FileText, User } from "lucide-react"
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const translations = {
  zh: {
    title: "AI 英语伴读小程序",
    subtitle: "让孩子爱上跟读 · 每日打卡抗遗忘",
    todayTask: "📖 今日跟读",
    play: "播放原音",
    recording: "开始录音",
    recordingNow: "录音中...",
    score: "本次评分",
    feedback: "AI反馈",
    reminder: "抗遗忘提醒：你有一条前日任务待复习！点击“下一条任务”复习它。",
    next: "下一条任务",
    recordTitle: "📊 我的打卡记录",
    noRecord: "还没有任何记录",
    share: "分享我的本周进度",
    export: "导出打卡报告",
    lang: "English",
    nav: ["跟读", "记录", "我的"]
  },
  en: {
    title: "AI English Reader",
    subtitle: "Make reading fun & build daily memory",
    todayTask: "📖 Today's Task",
    play: "Play Audio",
    recording: "Start Recording",
    recordingNow: "Recording...",
    score: "Your Score",
    feedback: "AI Feedback",
    reminder: "Spaced Repetition: You have a task to review from yesterday.",
    next: "Next Task",
    recordTitle: "📊 My Reading Record",
    noRecord: "No records yet",
    share: "Share my weekly progress",
    export: "Export Report",
    lang: "中文",
    nav: ["Reader", "Record", "Profile"]
  }
}

export default function ReaderApp() {
  const [lang, setLang] = useState('zh')
  const t = translations[lang]
  const [tab, setTab] = useState('reader')
  const [text, setText] = useState("Hello, I am an elephant.")
  const [recording, setRecording] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [taskList] = useState([
    "Hello, I am an elephant.",
    "Where is the library?",
    "Let's read a book.",
    "This is your review task.",
    "Repeat what you learned yesterday."
  ])
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0)
  const [recordings, setRecordings] = useState([])
  const [score, setScore] = useState(null)
  const [reminderShown, setReminderShown] = useState(false)

  useEffect(() => {
    setText(taskList[currentTaskIndex])
    const reminderTimer = setTimeout(() => setReminderShown(true), 5000)
    return () => clearTimeout(reminderTimer)
  }, [currentTaskIndex])

  const handleRecord = () => {
    setRecording(true)
    setIsLoading(true)
    setTimeout(() => {
      setRecording(false)
      const simulatedScore = Math.floor(Math.random() * 40) + 60
      setScore(simulatedScore)
      setFeedback(simulatedScore >= 85 ? "🎉 Excellent pronunciation!" : "📝 Try to improve your intonation.")
      setRecordings(prev => [...prev, { sentence: text, score: simulatedScore }])
      setIsLoading(false)
    }, 3000)
  }

  const exportReport = async () => {
    const input = document.getElementById('report')
    const canvas = await html2canvas(input)
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF()
    pdf.addImage(imgData, 'PNG', 10, 10, 190, 0)
    pdf.save("report.pdf")
  }

  const renderTab = () => {
    if (tab === 'reader') return (
      <motion.div className="grid gap-6">
        <Card className="bg-white text-gray-900">
          <CardContent className="grid gap-4 py-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-indigo-700">{t.todayTask}</span>
              <Button variant="ghost" size="sm"><Volume2 className="w-4 h-4 mr-1" /> {t.play}</Button>
            </div>
            <Textarea value={text} onChange={e => setText(e.target.value)} rows={2} className="text-base" />
            <Button onClick={handleRecord} disabled={recording || isLoading} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {recording || isLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />{t.recordingNow}</> : <><Mic className="w-4 h-4 mr-2" />{t.recording}</>}
            </Button>
            {score !== null && (<div className="p-3 bg-indigo-50 border rounded text-sm text-indigo-700">{t.score}：<span className="font-bold">{score}</span></div>)}
            {feedback && (<div className="p-3 bg-green-50 border rounded text-sm text-green-700">{t.feedback}：{feedback}</div>)}
            {reminderShown && (<div className="p-3 bg-yellow-50 border rounded text-sm text-yellow-800 flex items-center gap-2"><AlarmClock className="w-4 h-4" /> {t.reminder}</div>)}
            <Button onClick={() => setCurrentTaskIndex(i => Math.min(i + 1, taskList.length - 1))} variant="secondary" className="w-fit bg-indigo-100 text-indigo-800 hover:bg-indigo-200">{t.next}</Button>
          </CardContent>
        </Card>
      </motion.div>
    )
    if (tab === 'record') return (
      <motion.div className="grid gap-4" id="report">
        <Card className="bg-white text-gray-900">
          <CardContent className="py-4">
            <h2 className="font-semibold mb-2 text-indigo-700">{t.recordTitle}</h2>
            {recordings.length === 0 ? (<p className="text-gray-500 text-sm">{t.noRecord}</p>) : (
              <ul className="text-sm text-gray-700 list-disc pl-4 space-y-1">
                {recordings.map((r, i) => (
                  <li key={i} className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-600" />“{r.sentence}” — 评分：{r.score} 分</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <div className="flex justify-between gap-3">
          <Button variant="outline" className="gap-2 text-indigo-700 border-indigo-500 hover:bg-indigo-100"><Send className="w-4 h-4" /> {t.share}</Button>
          <Button onClick={exportReport} variant="outline" className="gap-2 text-indigo-700 border-indigo-500 hover:bg-indigo-100"><Download className="w-4 h-4" /> {t.export}</Button>
        </div>
      </motion.div>
    )
    if (tab === 'profile') return (
      <motion.div className="grid gap-4">
        <Card className="bg-white text-gray-900">
          <CardContent className="py-4 text-sm">
            <p className="mb-2">📍 用户：未登录（后续支持微信授权）</p>
            <p>🔁 切换语言：</p>
            <Button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className="mt-2 border text-indigo-700">{t.lang}</Button>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div className="min-h-screen bg-gradient-to-b from-indigo-600 to-indigo-300 text-white flex flex-col">
      <header className="bg-indigo-700 py-4 shadow-md flex justify-between items-center px-4">
        <div className="flex items-center gap-3">
          <img src="https://raw.githubusercontent.com/github/explore/38db0f2a3f252a23d0ab10a0e431db0d4348c3f4/topics/react/react.png" alt="logo" className="h-10 w-10 rounded-full bg-white" />
          <div>
            <h1 className="text-2xl font-bold leading-none">{t.title}</h1>
            <p className="text-xs text-indigo-100">{t.subtitle}</p>
          </div>
        </div>
      </header>

      <main className="p-4 flex-1 max-w-xl mx-auto w-full">
        {renderTab()}
      </main>

      <nav className="bg-indigo-100 text-indigo-700 flex justify-around py-2 border-t">
        <button onClick={() => setTab('reader')} className={`flex flex-col items-center text-xs ${tab==='reader'?'font-bold':''}`}><Home className="w-5 h-5 mb-1"/>{t.nav[0]}</button>
        <button onClick={() => setTab('record')} className={`flex flex-col items-center text-xs ${tab==='record'?'font-bold':''}`}><FileText className="w-5 h-5 mb-1"/>{t.nav[1]}</button>
        <button onClick={() => setTab('profile')} className={`flex flex-col items-center text-xs ${tab==='profile'?'font-bold':''}`}><User className="w-5 h-5 mb-1"/>{t.nav[2]}</button>
      </nav>
    </motion.div>
  )
}
