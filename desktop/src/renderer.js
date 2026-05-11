'use strict';

// ─── Platform ───────────────────────────────────────────────────────────────────────────────
if (window.electronAPI) {
  document.body.dataset.platform = window.electronAPI.platform;
}

// ─── Teams data ──────────────────────────────────────────────────────────────────────────
const TEAMS = {
  NFL: ["Arizona Cardinals","Atlanta Falcons","Baltimore Ravens","Buffalo Bills","Carolina Panthers","Chicago Bears","Cincinnati Bengals","Cleveland Browns","Dallas Cowboys","Denver Broncos","Detroit Lions","Green Bay Packers","Houston Texans","Indianapolis Colts","Jacksonville Jaguars","Kansas City Chiefs","Las Vegas Raiders","Los Angeles Chargers","Los Angeles Rams","Miami Dolphins","Minnesota Vikings","New England Patriots","New Orleans Saints","New York Giants","New York Jets","Philadelphia Eagles","Pittsburgh Steelers","San Francisco 49ers","Seattle Seahawks","Tampa Bay Buccaneers","Tennessee Titans","Washington Commanders"],
  NBA: ["Atlanta Hawks","Boston Celtics","Brooklyn Nets","Charlotte Hornets","Chicago Bulls","Cleveland Cavaliers","Dallas Mavericks","Denver Nuggets","Detroit Pistons","Golden State Warriors","Houston Rockets","Indiana Pacers","Los Angeles Clippers","Los Angeles Lakers","Memphis Grizzlies","Miami Heat","Milwaukee Bucks","Minnesota Timberwolves","New Orleans Pelicans","New York Knicks","Oklahoma City Thunder","Orlando Magic","Philadelphia 76ers","Phoenix Suns","Portland Trail Blazers","Sacramento Kings","San Antonio Spurs","Toronto Raptors","Utah Jazz","Washington Wizards"],
  MLB: ["Arizona Diamondbacks","Atlanta Braves","Baltimore Orioles","Boston Red Sox","Chicago Cubs","Chicago White Sox","Cincinnati Reds","Cleveland Guardians","Colorado Rockies","Detroit Tigers","Houston Astros","Kansas City Royals","Los Angeles Angels","Los Angeles Dodgers","Miami Marlins","Milwaukee Brewers","Minnesota Twins","New York Mets","New York Yankees","Oakland Athletics","Philadelphia Phillies","Pittsburgh Pirates","San Diego Padres","San Francisco Giants","Seattle Mariners","St. Louis Cardinals","Tampa Bay Rays","Texas Rangers","Toronto Blue Jays","Washington Nationals"],
  NHL: ["Anaheim Ducks","Boston Bruins","Buffalo Sabres","Calgary Flames","Carolina Hurricanes","Chicago Blackhawks","Colorado Avalanche","Columbus Blue Jackets","Dallas Stars","Detroit Red Wings","Edmonton Oilers","Florida Panthers","Los Angeles Kings","Minnesota Wild","Montreal Canadiens","Nashville Predators","New Jersey Devils","New York Islanders","New York Rangers","Ottawa Senators","Philadelphia Flyers","Pittsburgh Penguins","San Jose Sharks","Seattle Kraken","St. Louis Blues","Tampa Bay Lightning","Toronto Maple Leafs","Utah Hockey Club","Vancouver Canucks","Vegas Golden Knights","Washington Capitals","Winnipeg Jets"],
  MLS: ["Atlanta United","Austin FC","Charlotte FC","Chicago Fire","Colorado Rapids","Columbus Crew","D.C. United","FC Cincinnati","FC Dallas","Houston Dynamo","Inter Miami CF","LA Galaxy","LAFC","Minnesota United","CF Montréal","Nashville SC","New England Revolution","New York City FC","New York Red Bulls","Orlando City","Philadelphia Union","Portland Timbers","Real Salt Lake","San Jose Earthquakes","Seattle Sounders","Sporting Kansas City","St. Louis City SC","Toronto FC","Vancouver Whitecaps"],
  F1: ["Red Bull Racing","Ferrari","Mercedes","McLaren","Aston Martin","Alpine","Williams","RB (AlphaTauri)","Kick Sauber","Haas"],
  NASCAR: ["Hendrick #5 (Kyle Larson)","Hendrick #9 (Chase Elliott)","Hendrick #24 (William Byron)","Hendrick #48 (Alex Bowman)","JGR #11 (Denny Hamlin)","JGR #18 (Christopher Bell)","JGR #19 (Martin Truex Jr.)","Penske #2 (Austin Cindric)","Penske #12 (Ryan Blaney)","Penske #22 (Joey Logano)","RFK #6 (Brad Keselowski)","RFK #17 (Chris Buescher)","Trackhouse #1 (Ross Chastain)","Trackhouse #99 (Daniel Suárez)","23XI #23 (Bubba Wallace)","23XI #45 (Tyler Reddick)","RCR #3 (Austin Dillon)","RCR #8 (Kyle Busch)"]
};

// ─── API Key persistence ──────────────────────────────────────────────────────────────────────────
const savedKey = localStorage.getItem('anthropicApiKey') || '';
if (savedKey) {
  document.getElementById('apiKeyInput').value = savedKey;
  document.getElementById('apiStatus').textContent = '✓ Saved';
}

document.getElementById('saveKeyBtn').addEventListener('click', () => {
  const key = document.getElementById('apiKeyInput').value.trim();
  if (!key) { showError('Please enter your Anthropic API key.'); return; }
  localStorage.setItem('anthropicApiKey', key);
  const status = document.getElementById('apiStatus');
  status.textContent = '✓ Saved';
  status.style.color = 'var(--accent-g)';
  setTimeout(() => { status.textContent = ''; }, 3000);
});

// Allow Enter key in API field to save
document.getElementById('apiKeyInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('saveKeyBtn').click();
});

// ─── Default dates ───────────────────────────────────────────────────────────────────────────
const todayStr = new Date().toISOString().slice(0, 10);
document.getElementById('weekStartA').value = todayStr;
document.getElementById('weekStartB').value = todayStr;

// ─── Mode switching ────────────────────────────────────────────────────────────────────────────
function switchMode(mode) {
  document.getElementById('modeA').classList.toggle('hidden', mode !== 'A');
  document.getElementById('modeB').classList.toggle('hidden', mode !== 'B');
  document.getElementById('tabA').classList.toggle('active', mode === 'A');
  document.getElementById('tabB').classList.toggle('active', mode === 'B');
  clearResults();
}

// ─── Team dropdowns ─────────────────────────────────────────────────────────────────────────────
function updateTeams(side) {
  const league = document.getElementById('league' + side).value;
  const sel = document.getElementById('team' + side);
  sel.innerHTML = '';
  if (!league) {
    sel.innerHTML = '<option value="">Select league first…</option>';
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  sel.innerHTML = '<option value="">Select team…</option>';
  (TEAMS[league] || []).forEach(t => {
    const o = document.createElement('option');
    o.value = t; o.textContent = t;
    sel.appendChild(o);
  });
}

// ─── Helpers ────────────────────────────────────────────────────────────────────────────────
function fmtDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function getEndDate(startStr) {
  const d = new Date(startStr + 'T00:00:00');
  d.setDate(d.getDate() + 6);
  return d;
}
function showError(msg) {
  const el = document.getElementById('errorBox');
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 8000);
}
function clearResults() {
  document.getElementById('resultsArea').style.display = 'none';
  document.getElementById('resultsBody').innerHTML = '';
  document.getElementById('errorBox').style.display = 'none';
}

function getApiKey() {
  return (document.getElementById('apiKeyInput').value || localStorage.getItem('anthropicApiKey') || '').trim();
}

function setLoading(btnId, textId, loading) {
  const btn = document.getElementById(btnId);
  const txt = document.getElementById(textId);
  btn.disabled = loading;
  txt.innerHTML = loading
    ? '<span class="spinner"></span>Searching schedules…'
    : (btnId === 'searchBtnA' ? 'Find Overlaps →' : 'Find All Games →');
}

// ─── Mode A: Two-team overlap ───────────────────────────────────────────────────────────────────────────
async function runModeA() {
  const apiKey = getApiKey();
  const leagueA = document.getElementById('leagueA').value;
  const teamA = document.getElementById('teamA').value;
  const leagueB = document.getElementById('leagueB').value;
  const teamB = document.getElementById('teamB').value;
  const weekStart = document.getElementById('weekStartA').value;

  if (!apiKey) { showError('Please enter and save your Anthropic API key above.'); return; }
  if (!leagueA || !teamA) { showError('Please select a league and team for Team A.'); return; }
  if (!leagueB || !teamB) { showError('Please select a league and team for Team B.'); return; }
  if (!weekStart) { showError('Please select a week start date.'); return; }

  clearResults();
  setLoading('searchBtnA', 'searchTextA', true);

  const startDate = new Date(weekStart + 'T00:00:00');
  const endDate = getEndDate(weekStart);

  const prompt = `You are a sports schedule expert. Analyze these two teams for the specified week.

Team A: ${teamA} (${leagueA})
Team B: ${teamB} (${leagueB})
Week: ${fmtDate(startDate)} through ${fmtDate(endDate)} (today is ${fmtDate(new Date())})

List every game/event each team has during this 7-day window using your best knowledge of current schedules. Identify if any games occur in the same CITY or same US STATE (or Canadian province).

Respond ONLY with valid JSON, no markdown, no backticks:
{"teamA":{"name":"${teamA}","league":"${leagueA}","games":[{"date":"YYYY-MM-DD","opponent":"...","homeAway":"home or away","city":"...","state":"...","venue":"..."}]},"teamB":{"name":"${teamB}","league":"${leagueB}","games":[{"date":"YYYY-MM-DD","opponent":"...","homeAway":"home or away","city":"...","state":"...","venue":"..."}]},"overlaps":[{"type":"city or state","location":"...","dateNote":"...","teamAGame":"...","teamBGame":"..."}],"summary":"2-3 sentence summary","dataNote":"note on accuracy"}

For F1/NASCAR use race event city/state. Empty arrays if no games.`;

  try {
    const raw = await window.electronAPI.claudeQuery(apiKey, prompt);
    const start = raw.indexOf('{'), end = raw.lastIndexOf('}');
    if (start === -1) throw new Error('No JSON in response');
    const result = JSON.parse(raw.slice(start, end + 1));
    renderModeAResults(result, teamA, leagueA, teamB, leagueB, startDate, endDate);
  } catch (e) {
    showError('Error: ' + e.message);
  } finally {
    setLoading('searchBtnA', 'searchTextA', false);
  }
}

function renderModeAResults(r, tA, lA, tB, lB, startDate, endDate) {
  const area = document.getElementById('resultsArea');
  const body = document.getElementById('resultsBody');
  document.getElementById('resultsHeading').textContent =
    `${tA} (${lA})  vs  ${tB} (${lB})  ·  ${fmtDate(startDate)} – ${fmtDate(endDate)}`;

  const gA = r.teamA?.games || [];
  const gB = r.teamB?.games || [];
  const overlaps = r.overlaps || [];

  let html = '';

  // Stats bar
  html += `<div class="stats-bar">
    <div class="stat-pill"><strong>${gA.length}</strong> ${tA.split(' ').slice(-1)[0]} games</div>
    <div class="stat-pill"><strong>${gB.length}</strong> ${tB.split(' ').slice(-1)[0]} games</div>
    <div class="stat-pill"><strong>${overlaps.length}</strong> overlap${overlaps.length !== 1 ? 's' : ''}</div>
  </div>`;

  // Overlaps
  if (overlaps.length) {
    html += `<div class="section-card">
      <div class="section-title overlap-title">🔥 Overlaps Found</div>`;
    overlaps.forEach(ov => {
      html += `<div class="game-row">
        <div class="game-date">${ov.type === 'city' ? 'Same City' : 'Same State'}</div>
        <div class="game-main">
          <div class="game-matchup">${ov.location}</div>
          <div class="game-sub">${ov.dateNote || ''}</div>
          <div class="game-sub" style="margin-top:4px;">
            <span style="color:var(--accent-a)">▶ ${ov.teamAGame || ''}</span><br>
            <span style="color:var(--accent-b)">▶ ${ov.teamBGame || ''}</span>
          </div>
        </div>
      </div>`;
    });
    html += `</div>`;
  } else {
    html += `<div class="section-card"><div class="no-games">✗ No city or state overlaps found this week.</div></div>`;
  }

  // Team A games
  html += `<div class="section-card">
    <div class="section-title team-a-title">🔵 ${tA} — ${lA}</div>`;
  if (gA.length) {
    gA.forEach(g => {
      const d = g.date ? new Date(g.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
      html += `<div class="game-row">
        <div class="game-date">${d}</div>
        <div class="game-main">
          <div class="game-matchup">${g.homeAway === 'home' ? 'vs' : '@'} ${g.opponent}
            <span class="${g.homeAway === 'home' ? 'badge-home' : 'badge-away'}">${g.homeAway?.toUpperCase()}</span>
          </div>
          <div class="game-sub">${g.venue || ''} · ${g.city || ''}, ${g.state || ''}</div>
        </div>
      </div>`;
    });
  } else {
    html += `<div class="no-games">No games scheduled this week.</div>`;
  }
  html += `</div>`;

  // Team B games
  html += `<div class="section-card">
    <div class="section-title team-b-title">🔴 ${tB} — ${lB}</div>`;
  if (gB.length) {
    gB.forEach(g => {
      const d = g.date ? new Date(g.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
      html += `<div class="game-row">
        <div class="game-date">${d}</div>
        <div class="game-main">
          <div class="game-matchup">${g.homeAway === 'home' ? 'vs' : '@'} ${g.opponent}
            <span class="${g.homeAway === 'home' ? 'badge-home' : 'badge-away'}">${g.homeAway?.toUpperCase()}</span>
          </div>
          <div class="game-sub">${g.venue || ''} · ${g.city || ''}, ${g.state || ''}</div>
        </div>
      </div>`;
    });
  } else {
    html += `<div class="no-games">No games scheduled this week.</div>`;
  }
  html += `</div>`;

  // Summary
  if (r.summary) {
    html += `<div class="section-card">
      <div class="section-title summary-title">📋 Summary</div>
      <div class="summary-text">${r.summary}</div>
    </div>`;
  }
  if (r.dataNote) {
    html += `<div style="font-size:11px;color:var(--text3);margin-top:8px;padding:0 4px;">${r.dataNote}</div>`;
  }

  body.innerHTML = html;
  area.style.display = 'block';
  area.scrollIntoView({ behavior: 'smooth' });
}

// ─── Mode B: State + Date ───────────────────────────────────────────────────────────────────────────
async function runModeB() {
  const apiKey = getApiKey();
  const state = document.getElementById('stateSelect').value;
  const weekStart = document.getElementById('weekStartB').value;

  if (!apiKey) { showError('Please enter and save your Anthropic API key above.'); return; }
  if (!state) { showError('Please select a US state.'); return; }
  if (!weekStart) { showError('Please select a week start date.'); return; }

  clearResults();
  setLoading('searchBtnB', 'searchTextB', true);

  const startDate = new Date(weekStart + 'T00:00:00');
  const endDate = getEndDate(weekStart);

  const prompt = `You are a sports schedule expert. List every professional sports game or event happening in ${state} during the following week.

Week: ${fmtDate(startDate)} through ${fmtDate(endDate)} (today is ${fmtDate(new Date())})
State: ${state}

Search across ALL of these leagues: NFL, NBA, MLB, NHL, MLS, Formula 1, NASCAR.
Include any team that plays a home or away game IN ${state} during this window.

Respond ONLY with valid JSON, no markdown, no backticks:
{"state":"${state}","weekStart":"${weekStart}","weekEnd":"${endDate.toISOString().slice(0,10)}","totalEvents":0,"byLeague":{"NFL":[],"NBA":[],"MLB":[],"NHL":[],"MLS":[],"F1":[],"NASCAR":[]},"summary":"2-3 sentence plain English summary of what's happening in ${state} this week"}

Each event object: {"date":"YYYY-MM-DD","homeTeam":"...","awayTeam":"...","venue":"...","city":"...","time":"..."}

If no events in a league that week, use empty array. Be as accurate as possible with real schedules.`;

  try {
    const raw = await window.electronAPI.claudeQuery(apiKey, prompt);
    const start = raw.indexOf('{'), end = raw.lastIndexOf('}');
    if (start === -1) throw new Error('No JSON in response');
    const result = JSON.parse(raw.slice(start, end + 1));
    renderModeBResults(result, state, startDate, endDate);
  } catch (e) {
    showError('Error: ' + e.message);
  } finally {
    setLoading('searchBtnB', 'searchTextB', false);
  }
}

function renderModeBResults(r, state, startDate, endDate) {
  const area = document.getElementById('resultsArea');
  const body = document.getElementById('resultsBody');
  document.getElementById('resultsHeading').textContent =
    `${state}  ·  ${fmtDate(startDate)} – ${fmtDate(endDate)}`;

  const leagues = r.byLeague || {};
  const leagueColors = {
    NFL: '#f5a623', NBA: '#e05a3a', MLB: '#4f8ef7',
    NHL: '#a8b2d8', MLS: '#3ecf8e', F1: '#e91c24', NASCAR: '#ffd700'
  };
  const leagueIcons = {
    NFL: '🏈', NBA: '🏀', MLB: '⚾', NHL: '🏒', MLS: '⚽', F1: '🏎', NASCAR: '🏁'
  };

  let totalEvents = 0;
  Object.values(leagues).forEach(arr => { totalEvents += (arr || []).length; });

  let html = '';

  // Stats bar
  html += `<div class="stats-bar">
    <div class="stat-pill"><strong>${totalEvents}</strong> total events</div>
    <div class="stat-pill"><strong>${Object.values(leagues).filter(a => a?.length).length}</strong> leagues active</div>
  </div>`;

  if (totalEvents === 0) {
    html += `<div class="section-card"><div class="no-games">No professional sports events found in ${state} this week.</div></div>`;
  } else {
    html += `<div class="section-card">
      <div class="section-title state-title">📍 All Events in ${state}</div>`;

    Object.entries(leagues).forEach(([league, events]) => {
      if (!events || events.length === 0) return;
      html += `<div class="league-section">
        <div class="league-header">${leagueIcons[league] || '🏟'} ${league} — ${events.length} game${events.length !== 1 ? 's' : ''}</div>`;
      events.forEach(ev => {
        const d = ev.date ? new Date(ev.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
        html += `<div class="game-row">
          <div class="game-date">${d}${ev.time ? '<br><span style="color:var(--text3);font-size:11px;">' + ev.time + '</span>' : ''}</div>
          <div class="game-main">
            <div class="game-matchup">${ev.awayTeam || ''} @ ${ev.homeTeam || ''}</div>
            <div class="game-sub">${ev.venue || ''} · ${ev.city || ''}</div>
          </div>
        </div>`;
      });
      html += `</div>`;
    });

    html += `</div>`;
  }

  // Summary
  if (r.summary) {
    html += `<div class="section-card">
      <div class="section-title summary-title">📋 Summary</div>
      <div class="summary-text">${r.summary}</div>
    </div>`;
  }

  body.innerHTML = html;
  area.style.display = 'block';
  area.scrollIntoView({ behavior: 'smooth' });
}
