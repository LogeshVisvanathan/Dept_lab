"""
MCA Lab Tracker — Windows Agent v2.1.4
Run as Administrator:
    pip install pywin32 requests
    python mca_agent.py install
    python mca_agent.py start
"""
import sys, os, time, json, socket, logging, requests

try:
    import win32evtlog, win32security, servicemanager
    import win32service, win32serviceutil, win32event
    WINDOWS = True
except ImportError:
    WINDOWS = False

# Config — reads from root .env or env vars
API_BASE  = os.getenv('MCA_API_URL', 'http://192.168.0.100:5000/api')
API_TOKEN = os.getenv('MCA_TOKEN',   'REPLACE_WITH_JWT_TOKEN')
LAB_ID    = os.getenv('MCA_LAB_ID',  'cc1')   # cc1 | cts | cc2
AGENT_VER = '2.1.4'
POLL_SEC  = 5
HB_SEC    = 60

os.makedirs(r'C:\MCAAgent' if WINDOWS else '/tmp/mcaagent', exist_ok=True)
logging.basicConfig(
    filename=(r'C:\MCAAgent\mca_agent.log' if WINDOWS else '/tmp/mcaagent/agent.log'),
    level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s',
)
log = logging.getLogger('MCAAgent')

def machine_label():
    h = socket.gethostname().upper()
    p = h.split('-')
    if len(p) >= 2 and p[0] in ('CC1','CTS','CC2'):
        return f"{p[0]}-M{p[-1].zfill(2)}"
    return f"{LAB_ID.upper()}-M{h[-2:].zfill(2)}"

def get_ip():
    try: return socket.gethostbyname(socket.gethostname())
    except: return 'unknown'

def post(endpoint, data):
    try:
        r = requests.post(f'{API_BASE}/{endpoint}', data=json.dumps(data),
            headers={'Content-Type':'application/json','Authorization':f'Bearer {API_TOKEN}'}, timeout=5)
        log.info(f'POST /{endpoint} → {r.status_code}')
        return r.ok
    except Exception as e:
        log.error(f'POST /{endpoint} failed: {e}'); return False

def send_login(user):
    log.info(f'LOGIN  → {user}')
    post('sessions/start', {'lab_id':LAB_ID,'machine_label':machine_label(),
                             'username':user,'agent_version':AGENT_VER,'ip_address':get_ip()})

def send_logout(user):
    log.info(f'LOGOUT → {user}')
    post('sessions/end', {'machine_label':machine_label(),'username':user,
                           'agent_version':AGENT_VER,'ip_address':get_ip()})
def heartbeat():
    post('agents/heartbeat', {
        'lab_id': LAB_ID,
        'machine_label': machine_label(),
        'agent_version': AGENT_VER,
        'ip_address': get_ip(),
        'status': 'online'
    })


SKIP = {'system','local service','network service',''}

def _username(ev):
    try:
        sid = ev.StringInserts[5]
        n,_,_ = win32security.LookupAccountSid(None, win32security.ConvertStringSidToSid(sid))
        return n
    except:
        try: return ev.StringInserts[1]
        except: return 'unknown'

def poll(last_id):
    if not WINDOWS: return last_id
    h = win32evtlog.OpenEventLog(None, 'Security')
    flags = win32evtlog.EVENTLOG_BACKWARDS_READ | win32evtlog.EVENTLOG_SEQUENTIAL_READ
    new_id = last_id
    try:
        for ev in win32evtlog.ReadEventLog(h, flags, 0):
            if ev.RecordNumber <= last_id: break
            new_id = max(new_id, ev.RecordNumber)
            user = _username(ev)
            if user.lower() in SKIP: continue
            if ev.EventID == 4624:
                lt = ev.StringInserts[8] if ev.StringInserts and len(ev.StringInserts)>8 else '0'
                if lt in ('2','10'): send_login(user)
            elif ev.EventID == 4634:
                send_logout(user)
    except Exception as e: log.error(f'Poll error: {e}')
    finally: win32evtlog.CloseEventLog(h)
    return new_id

if WINDOWS:
    class MCALabTrackerService(win32serviceutil.ServiceFramework):
        _svc_name_         = 'MCALabTracker'
        _svc_display_name_ = 'MCA Lab Tracker Agent'
        _svc_description_  = 'Tracks lab session data for MCA Department dashboard.'

        def __init__(self, args):
            win32serviceutil.ServiceFramework.__init__(self, args)
            self.stop_event  = win32event.CreateEvent(None,0,0,None)
            self.running     = True
            self.last_record = 0
            self.last_hb     = 0

        def SvcStop(self):
            self.ReportServiceStatus(win32service.SERVICE_STOP_PENDING)
            win32event.SetEvent(self.stop_event)
            self.running = False

        def SvcDoRun(self):
            servicemanager.LogMsg(servicemanager.EVENTLOG_INFORMATION_TYPE,
                                  servicemanager.PYS_SERVICE_STARTED,(self._svc_name_,''))
            log.info(f'Agent v{AGENT_VER} started. Lab={LAB_ID} Machine={machine_label()}')
            heartbeat()
            while self.running:
                self.last_record = poll(self.last_record)
                now = time.time()
                if now - self.last_hb >= HB_SEC:
                    heartbeat(); self.last_hb = now
                time.sleep(POLL_SEC)

def run_dev():
    import random
    students = ['arjun.k','priya.n','ravi.s','deepa.m','karthik.s']
    print(f'[DEV] Agent — Lab={LAB_ID}  Machine={machine_label()}')
    while True:
        action = random.choice(['login','logout','hb'])
        user   = random.choice(students)
        if action=='login':    send_login(user)
        elif action=='logout': send_logout(user)
        else:                  heartbeat()
        time.sleep(random.randint(8,25))

if __name__ == '__main__':
    if not WINDOWS:       run_dev()
    elif len(sys.argv)==1:
        servicemanager.Initialize()
        servicemanager.PrepareToHostSingle(MCALabTrackerService)
        servicemanager.StartServiceCtrlDispatcher()
    else:
        win32serviceutil.HandleCommandLine(MCALabTrackerService)
