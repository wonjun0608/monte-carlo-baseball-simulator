import { useEffect, useState } from "react";
import "./App.css";
import { Bar, Line, Scatter, Radar } from "react-chartjs-2";
import { Chart as ChartJS } from "chart.js/auto";

function App() {
  const bannerStyle = { backgroundImage: "url(/stadium_banner.png)" };

  // List of all players from MySQL
  const [players, setPlayers] = useState([]);

  const [selectedPlayer, setSelectedPlayer] = useState(null);

  // The most recent 500-PA season simulation 
  const [latestSeason, setLatestSeason] = useState(null);

  // SLG values from every simulation run so far
  const [seasons, setSeasons] = useState([]);

  // EV, standard deviation, and Sharpe ratio from all runs.
  const [overallStats, setOverallStats] = useState({
    ev: 0,
    std: 0,
    sharpe: 0,
  });
  


  // Controls loading animation and the simulation queue
  const [loading, setLoading] = useState(false);
  const [queue, setQueue] = useState(0);

  const [showScatter, setShowScatter] = useState(false); // added for scatter toggle
  const [showRadar, setShowRadar] = useState(false); // added for radar toggle

  const [compareMode, setCompareMode] = useState(false);   
  const [secondPlayer, setSecondPlayer] = useState(null);    

  const [secondSeasons, setSecondSeasons] = useState([]);    
  const [secondStats, setSecondStats] = useState({         
    ev: 0,
    std: 0,
    sharpe: 0,
  });
   
  const [loadingSecond, setLoadingSecond] = useState(false);

  const [queueSecond, setQueueSecond] = useState(0);
  // Load player list when the page opens
  useEffect(() => {
    fetch("http://127.0.0.1:5000/players")
      .then((res) => res.json())
      .then((data) => setPlayers(data));
  }, []);

  {secondPlayer && (
    <button
      className="compare-run-btn"
      onClick={() => setQueueSecond(q => q + 1)}   
    >
      Run Simulation (P2)
    </button>
  )}
  
  // Updates EV, σ, and Sharpe whenever new data arrives
  const updateStats = (values) => {
    if (values.length === 0) {
      setOverallStats({ ev: 0, std: 0, sharpe: 0 });
      return;
    }

    const ev = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((acc, v) => acc + (v - ev) ** 2, 0) / values.length;

    const std = Math.sqrt(variance);
    const sharpe = std > 0 ? ev / std : 0;

    setOverallStats({ ev, std, sharpe });
  };

  const updateSecondStats = (values) => {          
    if (values.length === 0) {
      setSecondStats({ ev: 0, std: 0, sharpe: 0 });
      return;
    }
    const ev = values.reduce((a, b) => a + b, 0) / values.length;
    const variance =
      values.reduce((acc, v) => acc + (v - ev) ** 2, 0) / values.length;
    const std = Math.sqrt(variance);
    const sharpe = std > 0 ? ev / std : 0; //sharpe = EV/σ
    setSecondStats({ ev, std, sharpe });
  };

  // When a player is clicked, reset all simulation results
  const handlePlayerClick = (player) => {
    if (!compareMode) {                              
      setSelectedPlayer(player);
      setLatestSeason(null);
      setSeasons([]);
      setOverallStats({ ev: 0, std: 0, sharpe: 0 });
      setQueue(0);
      setShowScatter(false);
      setShowRadar(false);
    } else {
      setSecondPlayer(player);                          
      setSecondSeasons([]);                            
      setSecondStats({ ev: 0, std: 0, sharpe: 0 });    
    }
  };

  // Runs one simulated 500-PA season 
  const runSeason = async () => {
    if (!selectedPlayer) return;

    setLoading(true);

    // Ask Flask to simulate a new season
    const res = await fetch(
      `http://127.0.0.1:5000/simulate/${selectedPlayer.id}`
    );
    const data = await res.json();

    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Save full log for the latest season
    setLatestSeason(data);

    // Save only SLG for Monte Carlo statistics
    const updated = [...seasons, data.season_slg];
    setSeasons(updated);
    updateStats(updated);

    setLoading(false);
  };

  const runSeasonSecond = async () => {              
    if (!secondPlayer) return;

    setLoadingSecond(true);

    const res = await fetch(
      `http://127.0.0.1:5000/simulate/${secondPlayer.id}`
    );
    const data = await res.json();
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const updated = [...secondSeasons, data.season_slg];
    setSecondSeasons(updated);
    updateSecondStats(updated);

    setLoadingSecond(false);
  };

  // If multiple runs are queued, automatically run them one at a time
  useEffect(() => {
    if (queue > 0 && !loading) {
      runSeason().then(() => setQueue((q) => q - 1));
    }
  }, [queue, loading]);

  // Player 2 queue: automatically run next simulation when ready
  useEffect(() => {
    if (queueSecond > 0 && !loadingSecond) {
      runSeasonSecond().then(() => setQueueSecond(q => q - 1));
  }
}, [queueSecond, loadingSecond]);


  // EV convergence data (average SLG up to each point)
  const convergenceData = seasons.map((_, i) => {
    const slice = seasons.slice(0, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });

 
  const secondConvergenceData = secondSeasons.map((_, i) => {  
    const slice = secondSeasons.slice(0, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });

  
  //normalize function (0~1)
  const normalize = (value, min, max) => {
    if (max - min === 0) return 0.0; 
    return (value - min) / (max - min);
  };
  
  // Radar chart normalized values for Player 1
 // I convert all stats into a 0–1 scale so the radar chart can compare them fairly.
  const radarData = selectedPlayer
    ? {
        AVG: normalize(selectedPlayer.avg, 0.200, 0.320),
        OBP: normalize(selectedPlayer.obp, 0.280, 0.380),
        SLG: normalize(selectedPlayer.slg, 0.300, 0.500),
        EV: normalize(overallStats.ev, 0.250, 0.450),
        STD: normalize(overallStats.std, 0.020, 0.060),
        Sharpe: normalize(overallStats.sharpe, 4.0, 14.0),
      }
    : null;
  
    // Radar chart normalized values for Player 2
  const radarDataSecond = secondPlayer
    ? {                                              
        AVG: normalize(secondPlayer.avg, 0.200, 0.320),
        OBP: normalize(secondPlayer.obp, 0.280, 0.380),
        SLG: normalize(secondPlayer.slg, 0.300, 0.500),
        EV: normalize(secondStats.ev, 0.250, 0.450),
        STD: normalize(secondStats.std, 0.020, 0.060),
        Sharpe: normalize(secondStats.sharpe, 4.0, 14.0),
      }
    : null;


  return (
    <>
      {/* Stadium banner image */}
      <div className="stadium-banner" style={bannerStyle}></div>

      <div className="container">
        

        <div className="left-panel">
          <h1 className="title">Cardinals Player Stats</h1>

          <div className="player-list">
          {players.map((p) => (
              <div
                key={p.id}
                //  "selected" -> when this player is Player 1
               //  "selected-second" -> when in compare mode and this player is chosen as Player 2
                className={
                  "player-item" +
                  (selectedPlayer?.id === p.id ? " selected" : "") +
                  (compareMode && secondPlayer?.id === p.id && selectedPlayer?.id !== p.id
                    ? " selected-second"
                    : "")
                }
                onClick={() => handlePlayerClick(p)}
              >
                <strong>{p.name}</strong> — {p.position}
                <br />
                AVG: {p.avg} | OBP: {p.obp} | SLG: {p.slg} | OPS: {p.ops}
              </div>
            ))}
          </div>
        </div>


    <div className="right-panel">
      <h2 className="subtitle">Monte-Carlo Season Simulation</h2>

      {!selectedPlayer && <p>Select a player to begin.</p>}

      {selectedPlayer && (
            <>
              {/* Compare */}
              {compareMode && !secondPlayer && (
                <div className="compare-hint">
                  Select Player 2 from the left list.  
                </div>
              )}

              {/* Button row */}
              <div className="run-header">
                <button
                  className="simulate-btn"
                  onClick={() => setQueue((q) => q + 1)}
                >
                  Run Season Simulation
                </button>

                <span className="run-count">
                  Total Runs: {seasons.length + queue}
                </span>

                {/* Compare button */}
                <button
                  className="compare-btn"              
                  onClick={() => {
                    setCompareMode(true);
                    setSecondPlayer(null);
                    setSecondSeasons([]);
                    setSecondStats({ ev: 0, std: 0, sharpe: 0 });
                  }}
                >
                  {secondPlayer ? "Change Player 2" : "Compare With Player"}
                </button>

  
                {secondPlayer && (
                  <button
                    className="compare-run-btn"         
                    onClick={() => setQueueSecond(q => q + 1)}
                  >
                    Run Simulation (P2)
                  </button>
                )}
              </div>

        {/* Spinning animation while simulating */}
              {loading && (
                <div className="loading-wrapper">
                  <div className="spinner"></div>
                  <p className="loading-text">Simulating...</p>
                </div>
              )}

              {loadingSecond && (
                <div className="loading-wrapper">
                  <div className="spinner"></div>
                  <p className="loading-text">
                    Simulating {secondPlayer?.name}...
                  </p>
                </div>
              )}

       {/* Monte Carlo Metrics */}
       {seasons.length > 0 && (
       <div className="stats-card">
        <div className="stats-title">Monte-Carlo Statistics</div>

        <div className="stats-main-row">

        <div className="stats-left">


        <p className="compare-player-name">{selectedPlayer.name}</p>


        <p><b>Total Runs:</b> {seasons.length}</p>
        <p><b>EV:</b> {overallStats.ev.toFixed(3)}</p>
        <p><b>σ:</b> {overallStats.std.toFixed(4)}</p>
        <p><b>Sharpe:</b> {overallStats.sharpe.toFixed(3)}</p>

  
       {secondPlayer && <hr className="compare-divider" />}
   

      {secondPlayer && (
      <>
        <p className="compare-player-name second">{secondPlayer.name}</p>

        <p><b>Total Runs:</b> {secondSeasons.length}</p>
        <p><b>EV:</b> {secondStats.ev.toFixed(3)}</p>
        <p><b>σ:</b> {secondStats.std.toFixed(4)}</p>
        <p><b>Sharpe:</b> {secondStats.sharpe.toFixed(3)}</p>
      </>
    )}

 
      <button
      className="scatter-toggle-btn"
      onClick={() => setShowScatter(prev => !prev)}
      >
      {showScatter ? "▲ Hide Risk-Return Plot" : "▼ Show Risk-Return Plot"}
     </button>

    <button
      className="radar-toggle-btn"
      onClick={() => setShowRadar(prev => !prev)}
    >
      {showRadar ? "▲ Hide Radar Chart" : "▼ Show Radar Chart"}
    </button>

  </div>
                    
   {/* player photo */}
  <img
  src={`/players/${selectedPlayer.photo}`}
  alt="player"
  className="stats-player-photo"
  />

  <img
  src="/Cardinals.png"
  alt="logo"
  className="stats-logo-right"
  />
  </div>

  {/* Radar Chart Section*/}
  {showRadar && radarData && (
  <div className="radar-wrapper">
                      
  {/* Legend on the LEFT */}
  <div className="radar-legend-left">

  {/* Player 1 Legend */}
  <div className="legend-row">
    <span className="legend-color-box primary"></span>
    <span className="legend-label">{selectedPlayer.name} Profile</span>
  </div>

  {/* Player 2 Legend */}
  {secondPlayer && (
    <div className="legend-row">
      <span className="legend-color-box second"></span>
      <span className="legend-label">{secondPlayer.name} Profile</span>
    </div>
  )}

  <p className="radar-note">
    * Sharpe, EV, STD, SLG, OBP, AVG are normalized for visualization.
  </p>
  </div>

    {/* Radar Chart on the RIGHT */}
    <div className="radar-chart-area">
         <Radar
       data={{
       labels: ["AVG", "OBP", "SLG", "EV", "STD", "Sharpe"],
       datasets: [
       {
       label: selectedPlayer.name,
        data: [
        radarData.AVG,
        radarData.OBP,
        radarData.SLG,
        radarData.EV,
        radarData.STD,
        radarData.Sharpe,
      ],
      backgroundColor: "rgba(186, 160, 255, 0.25)",
      borderColor: "rgba(150, 120, 255, 1)",
      pointBackgroundColor: "rgba(150, 120, 255, 1)",
      pointBorderColor: "white",
      borderWidth: 2,
      },
      ...(secondPlayer && radarDataSecond
        ? [
       {
        label: secondPlayer.name,   
        data: [
        radarDataSecond.AVG,
        radarDataSecond.OBP,
        radarDataSecond.SLG,
        radarDataSecond.EV,
        radarDataSecond.STD,
        radarDataSecond.Sharpe,
      ],
        backgroundColor: "rgba(0, 255, 200, 0.20)",
        borderColor: "rgba(0, 255, 200, 1)",
        pointBackgroundColor: "rgba(0, 255, 200, 1)",
        pointBorderColor: "white",
        borderWidth: 2,
      },
       ]
        : []),
      ],
      }}
     options={{
      scales: {r: { suggestedMin: 0, suggestedMax: 1 },}, plugins: { legend: { display: false } } }}/> </div></div>)}

         {/* Risk return scatter plot */}
        {showScatter && seasons.length > 0 && (
          <div className="scatter-card">

          <div className="scatter-title">Risk-Return Scatter Plot (σ vs SLG)
           </div>

          <div className="chart-section scatter-section">
          <Scatter
          data={{
          datasets: [
           {
            label: `${selectedPlayer.name} Seasons`,
            data: seasons.map((slg) => ({x: Math.abs(slg - overallStats.ev), y: slg,})), pointRadius: 3.3, backgroundColor: "black",},
              ...(secondPlayer && secondSeasons.length > 0
            ? [
           {
            label: `${secondPlayer.name} Seasons`, data: secondSeasons.map((slg) => ({x: Math.abs(slg - secondStats.ev), y: slg,})),pointRadius: 3,backgroundColor: "rgba(0,255,200,0.9)",},]
          : []),
                              
         ],
         }}
         options={{
         maintainAspectRatio: false,
         plugins: { legend: { display: true } },
         scales: {
         x: { title: { display: true, text: "Risk (σ)" } },
         y: { title: { display: true, text: "SLG" } },
        },
         }}
         />
          </div>
          </div>
        )}
         {/* Histogram */}
         <div className="chart-section">
          <Bar
          data={{
            labels: seasons.map((_, i) => `Run ${i + 1}`),
            datasets: [
              {
               label: `${selectedPlayer.name} SLG`,
               data: seasons,
               backgroundColor: "rgba(255,99,132,0.45)",
               borderColor: "rgba(255,99,132,1)",
               borderWidth: 1,},
               ...(secondPlayer && secondSeasons.length > 0
                ? [
                   {
                     label: `${secondPlayer.name} SLG`, 
                     data: secondSeasons,
                     backgroundColor: "rgba(0,255,200,0.35)",
                     borderColor: "rgba(0,255,200,1)",
                     borderWidth: 1,
                  },
                 ]
                  : []), ],}}
                      options={{ maintainAspectRatio: false }}
                    />
                  </div>

                  {/* EV Convergence */}
                  <div className="chart-section">
                    <Line
                      data={{
                        labels: convergenceData.map((_, i) => i + 1),
                        datasets: [
                          {
                            label: `${selectedPlayer.name} EV`,
                            data: convergenceData,
                            borderColor: "rgba(54,162,235,1)",
                            backgroundColor: "rgba(54,162,235,0.3)",
                            borderWidth: 2,
                            tension: 0.25,
                          },
                          ...(secondPlayer && secondSeasons.length > 0
                            ? [
                                {
                                  label: `${secondPlayer.name} EV`, 
                                  data: secondConvergenceData,
                                  borderColor: "rgba(0,255,200,1)",
                                  backgroundColor: "rgba(0,255,200,0.25)",
                                  borderWidth: 2,
                                  tension: 0.25,
                                },
                              ]
                            : []),
                        ],
                      }}
                      options={{
                        maintainAspectRatio: false,
                        scales: {
                          x: {
                            title: { display: true, text: "Simulation Count" },
                          },
                          y: {
                            title: { display: true, text: "EV (SLG)" },
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Full 500 PA log (only Player 1) */}
              {latestSeason && (
                <div className="stats-card">
                  <div className="stats-title">Latest Season — 500 PA</div>
                  <p>
                    <b>SLG:</b> {latestSeason.season_slg.toFixed(3)} &nbsp;
                    <b>Total Bases:</b> {latestSeason.total_bases}
                  </p>
                  <table className="log-table">
                    <thead>
                      <tr>
                        <th>PA</th>
                        <th>Result</th>
                        <th>Bases</th>
                        <th>Cumulative</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestSeason.pa_log.map((log) => (
                        <tr key={log.pa}>
                          <td>{log.pa}</td>
                          <td>{log.result}</td>
                          <td>{log.bases}</td>
                          <td>{log.cumulative_bases}</td>
                        </tr> ))} </tbody> </table>
                </div> 
                )}
               </> 
           )} </div> </div> </> )}
       export default App;