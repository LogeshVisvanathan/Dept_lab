import Card from '../components/Card'
import EventLog from '../components/EventLog'

const AGENTS_META = [
  { lab:'CC1', labId:'cc1', machines:64, color:'#7c3aed', ip:'192.168.1.10', os:'Windows 10 Pro' },
  { lab:'CTS', labId:'cts', machines:60, color:'#0891b2', ip:'192.168.2.10', os:'Windows 10 Pro' },
  { lab:'CC2', labId:'cc2', machines:88, color:'#059669', ip:'192.168.3.10', os:'Windows 11 Pro' },
]

export default function Agents({ agentEvents }) {
  const eventStream = (agentEvents||[]).map(e=>({
    id:      e.id,
    type:    e.event_type,
    user:    e.username,
    machine: `${(e.lab_id||'').toUpperCase()}-M${String(e.machine_id||'??').padStart(2,'0')}`,
    lab:     (e.lab_id||'').toUpperCase(),
    time:    e.timestamp,
  }))

  return (
    <div className="p-7 space-y-6 animate-fadeUp">

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Agent status */}
        <Card title="Windows Agent Status" subtitle="One agent cluster per lab — runs as Windows Service">
          <div className="space-y-3">
            {AGENTS_META.map((a,i)=>(
              <div key={i} className="flex items-center gap-4 bg-page rounded-xl px-5 py-4 border border-border animate-slideIn"
                style={{animationDelay:`${i*0.07}s`}}>
                <div className="w-3 h-3 rounded-full flex-shrink-0 bg-warning animate-blink"/>
                <div className="flex-1 min-w-0">
                  <div className="text-base font-bold text-head">{a.lab} — All {a.machines} machines</div>
                  <div className="text-sm text-muted font-mono mt-0.5">{a.ip} · {a.os}</div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-bold px-3 py-1.5 rounded-lg"
                    style={{background:a.color+'18',color:a.color}}>{a.lab}</span>
                  <span className="text-sm font-semibold px-3 py-1.5 rounded-full bg-warning-light text-warning">
                    ◌ Not Connected
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 bg-primary-light border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-700">
            <b>Note:</b> Status shows "Not Connected" until you install and start the agent on each lab PC.
            Once running, status changes to ● Online.
          </div>
        </Card>

        {/* Architecture */}
        <Card title="Agent → Backend Flow" subtitle="What happens at each step">
          <div className="space-y-2">
            {[
              {icon:'🖥',label:'Windows Event Log',    sub:'Event 4624 = Login  ·  Event 4634 = Logout',c:'#7c3aed'},
              {icon:'🐍',label:'Python Agent Service', sub:'pywin32 catches event, runs silently',      c:'#0891b2'},
              {icon:'🔐',label:'JWT Token Auth',       sub:'Agent authenticates before every POST',     c:'#d97706'},
              {icon:'⚡',label:'Flask REST API',       sub:'POST /api/sessions/start  or  /end',        c:'#059669'},
              {icon:'🐘',label:'PostgreSQL',           sub:'Saves: username, machine, login_time',      c:'#dc2626'},
              {icon:'⚛', label:'React Dashboard',      sub:'Socket.io push — you see it in < 2 sec',   c:'#2563eb'},
            ].map((s,i)=>(
              <div key={i}>
                {i>0&&<div className="flex justify-center"><div className="w-px h-2.5 bg-border"/></div>}
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 border animate-slideIn"
                  style={{background:`${s.c}09`,borderColor:`${s.c}28`,animationDelay:`${i*0.05}s`}}>
                  <span className="text-xl flex-shrink-0">{s.icon}</span>
                  <div>
                    <div className="text-base font-bold" style={{color:s.c}}>{s.label}</div>
                    <div className="text-sm text-muted">{s.sub}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Agent events from DB */}
      <Card title="Agent Event Log"
        subtitle="All LOGIN and LOGOUT events captured from lab machines — direct from PostgreSQL"
        action={
          <span className="flex items-center gap-2 bg-success-light border border-green-200 text-success text-sm font-bold px-3 py-1.5 rounded-lg">
            <span className="live-dot"/>Live
          </span>
        }>
        <EventLog events={eventStream} maxH="max-h-96"/>
      </Card>

      {/* Install steps */}
      <Card title="Install Agent on Each Lab PC" subtitle="Run once as Administrator — takes 2 minutes">
        <div className="space-y-5">
          {[
            { n:'1', title:'Install Python dependencies',         cmd:'pip install pywin32 requests' },
            { n:'2', title:'Set your server address and lab ID',  cmd:'set MCA_API_URL=http://YOUR_SERVER_IP:5000/api\nset MCA_TOKEN=JWT_TOKEN_FROM_LOGIN\nset MCA_LAB_ID=cc1   (use cc1, cts, or cc2)' },
            { n:'3', title:'Install and start the Windows Service',cmd:'python agent/mca_agent.py install\npython agent/mca_agent.py start' },
            { n:'4', title:'Verify it is running',                cmd:'sc query MCALabTracker\n→ Should show: STATE: RUNNING' },
          ].map(s=>(
            <div key={s.n} className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary-light text-primary font-extrabold text-base flex items-center justify-center flex-shrink-0">{s.n}</div>
              <div className="flex-1">
                <div className="text-base font-bold text-head mb-2">{s.title}</div>
                <pre className="bg-page border border-border rounded-xl px-4 py-3 font-mono text-sm text-label overflow-x-auto whitespace-pre leading-relaxed">{s.cmd}</pre>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
