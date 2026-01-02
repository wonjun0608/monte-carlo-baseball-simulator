[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/tcXJhemk)
# CSE330
Wonjun Kim - 605200 - wonjun0608


<Creative Portion>

1. Compare with other player

I added a Two-Player Comparison Mode that lets users compare any two Cardinals hitters. After selecting Player 1, the user can click “Compare With Player” to choose Player 2 from the left list. Player 2 is highlighted separately, and a new “Run Simulation (P2)” button appears, making each player to run simulations independently even with different numbers of runs. All visualizations (Radar Chart, Scatter Plot, Histogram, and EV Convergence) automatically display both players together in different colors, and the Monte-Carlo Statistics section  separates their results by name. The user can also click “Change Player 2” to switch to another comparison target. So user can explore differences in performance, risk, and consistency between players.

2. Show-Risk-Return Plot

The “Show Risk-Return Plot” button shows a scatter plot that let users to see how consistent each player is across the simulated seasons. Every dot represents one simulated season, with the x-axis showing the risk (how far the SLG is from the player’s average) and the y-axis showing the actual SLG for that season. When users turn it on, they can quickly compare how steady or unpredictable a player is, and if they are comparing two players, the plot displays points for both players so users can visually compare their variability.

3. Radar Chart

The “Show Radar Chart” button displays a radar chart that summarizes each player’s overall profile using six normalized stats: AVG, OBP, SLG, EV, STD, and Sharpe. When users turn it on, they can see the shape of a player’s performance in one view instead of looking at each number separately. If users compare two players, both shapes appear on the same chart to see strengths, weaknesses, and differences between them.


<br><br>

Grade Rubric


Rubric turned in on time (5 points)

•checked out by a TA

Languages/Frameworks Used (20 points)

•	10 points - Learned and implemented React.js frontend 

•	10 points - Used Flask backend for probabilistic performance modeling and expected value computation.

•	0 points - MySQL database to store and retrieve player statistics

Functionality (55 points)

•	10 points - Load player statistics from the MySQL database into the React frontend.

•	15 points - Perform 500 probabilistic simulations in the backend using each player’s batting data.

•	10 points - Calculate the Expected Value (EV) based on the simulation results.

•	10 points - Compute Volatility (σ) using the standard deviation of the simulation outcomes.

• 10 points - Display the results in a clear, interactive visualization using React.


Best Practices (5 points)

• 3 points - Code is readable and well formatted

•	2 points - All pages pass the html validator


Creative Portion (15 points)

Approved by Lucas
