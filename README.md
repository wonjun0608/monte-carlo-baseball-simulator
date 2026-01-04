# Baseball Monte Carlo Analytics Web App

## Overview
This project is a full-stack baseball analytics web application that models player performance using probabilistic simulation and statistical analysis, rather than relying on single season outcomes. Instead of treating a player’s past statistics as fixed values, the application simulates many possible seasons to capture performance variability, uncertainty, and risk.

The backend runs Monte Carlo simulations of 500 plate-appearance seasons using real batting probabilities stored in a MySQL database. From the simulated outcomes, the system computes expected value (mean performance), volatility (standard deviation), and risk-adjusted metrics. A React frontend visualizes these results interactively, so that users can explore both average performance and statistical dispersion.

---

## Key Features
- Load real MLB player statistics from a MySQL database  
- Run repeated Monte Carlo simulations to generate empirical performance distributions  
- Compute Expected Value (mean slugging percentage) across simulations  
- Measure volatility using standard deviation to quantify performance risk  
- Compare players using distribution-based analysis rather than single-point estimates  
- Fully interactive frontend with real-time updates (no page reloads)

---

## Player Comparison
The application supports side-by-side player comparison using the same statistical framework. After selecting a primary player, users can enable **Compare With Player** mode and select a second player from the list.

Each player’s simulations are tracked independently with meaningful comparison even when the number of simulation runs differs. Users can run simulations for either player separately and observe how differences in mean performance, variance, and convergence behavior affect evaluation. A **Change Player 2** option allows quick comparison with multiple players without resetting Player 1’s data.

---

## Statistical Visualizations
The project includes multiple charts, each designed to highlight a different statistical concept:

### Histogram (Simulation Outcomes)
Displays the empirical distribution of simulated season slugging percentages. Taller bars indicate outcomes that occur more frequently, making it easy to see spread, skew, and concentration.

### Expected Value Convergence Plot
Shows how the running average of simulated outcomes converges toward the expected value as the number of simulations increases, illustrating the law of large numbers.

### Risk–Return Scatter Plot
Plots performance against risk, where risk is defined as deviation from the expected value. This visualization helps compare consistency versus upside, especially when evaluating two players together.

### Radar Chart (Normalized Metrics)
Compares multiple metrics at once, including batting statistics and simulation-based values. All metrics are normalized to a 0–1 scale so that differences in scale do not distort comparisons.

---

## Extended Features

### Risk–Return Scatter Plot
The **Show Risk-Return Plot** button displays a scatter plot that helps users understand how consistent each player is across simulated seasons. Each dot represents one simulated season, where the x-axis shows risk (the absolute difference between that season’s slugging percentage and the player’s expected value) and the y-axis shows the actual slugging percentage for that season.

By turning on this plot, users can visually see whether a player is steady or volatile across simulations. When comparing two players, both players’ points appear on the same chart, making it easy to compare their variability and risk profiles side by side.

### Radar Chart
The **Show Radar Chart** button displays a radar chart that summarizes each player’s overall performance profile using six normalized metrics: batting average, on-base percentage, slugging percentage, expected value, standard deviation, and Sharpe ratio.

Instead of analyzing each statistic separately, users can view the overall shape of a player’s performance in a single visualization. When comparing two players, both radar shapes are shown on the same chart, allowing users to quickly identify relative strengths, weaknesses, and differences across multiple dimensions.

---

## Technical details
- Monte Carlo simulation framework implemented in Flask  
- Statistical computation of mean, variance, and risk-adjusted metrics  
- REST-style API endpoints for data retrieval and simulation execution  
- React state management using `useState` and `useEffect`  
- Interactive data visualization using Chart.js  

---

## Tech Stack
- **Frontend:** React, JavaScript  
- **Backend:** Flask (Python)  
- **Database:** MySQL  
- **Visualization:** Chart.js (Bar, Line, Scatter, Radar)  
- **Deployment:** AWS EC2  

