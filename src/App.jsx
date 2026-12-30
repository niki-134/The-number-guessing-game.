
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [playerName, setPlayerName] = useState("");
  const [number, setNumber] = useState(
    Math.floor(Math.random() * 100) + 1
  );
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState(
    "Guess a number between 1 and 100"
  );
  const [won, setWon] = useState(false);
  const [saved, setSaved] = useState(false);

  // Leaderboard state
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch scores from MySQL API
  const fetchScores = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/scores"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Unable to load scores");
      }

      setScores(data);
    } catch (error) {
      console.log("Leaderboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load leaderboard when game opens
  useEffect(() => {
    fetchScores();
  }, []);

  // Check guessed number
  const checkNumber = () => {
    if (!playerName.trim()) {
      setMessage("Please enter your name first!");
      return;
    }

    if (
      !guess ||
      Number(guess) < 1 ||
      Number(guess) > 100
    ) {
      setMessage("Enter a number between 1 and 100!");
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (Number(guess) === number) {
      setMessage(
        `Congratulations! ${number} is the Winner Number!`
      );
      setWon(true);
    } else if (Number(guess) < number) {
      setMessage("Too low! Try a bigger number.");
    } else {
      setMessage("Too high! Try a smaller number.");
    }

    setGuess("");
  };

  // Save score to MySQL
  const saveScore = async () => {
    if (saved) return;

    try {
      const response = await fetch(
        "http://localhost:5000/scores",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            player_name: playerName.trim(),
            attempts: attempts,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Score save failed"
        );
      }

      setSaved(true);
      setMessage("You won! Score saved successfully!");

      // Refresh leaderboard
      await fetchScores();

    } catch (error) {
      setMessage("Score save error: " + error.message);
    }
  };

  // Restart game
  const restartGame = () => {
    setNumber(Math.floor(Math.random() * 100) + 1);
    setGuess("");
    setAttempts(0);
    setWon(false);
    setSaved(false);
    setMessage("Guess a number between 1 and 100");
  };

  return (
    <div className="game-container">

      <h1>🎮 Number Guessing Game</h1>

      <p>Welcome to the game!</p>

      <input
        type="text"
        placeholder="Enter your name"
        value={playerName}
        onChange={(e) =>
          setPlayerName(e.target.value)
        }
        disabled={won}
      />

      <h3>Guess a number between 1 and 100</h3>

      <input
        type="number"
        placeholder="Enter your guess"
        value={guess}
        onChange={(e) =>
          setGuess(e.target.value)
        }
        disabled={won}
      />

      {!won && (
        <button onClick={checkNumber}>
          Submit Guess
        </button>
      )}

      <h2>{message}</h2>

      <h3>Attempts: {attempts}</h3>

      {won && (
        <>
          <button
            onClick={saveScore}
            disabled={saved}
          >
            {saved ? "Score Saved" : "Save Score"}
          </button>

          <button onClick={restartGame}>
            Play Again
          </button>
        </>
      )}

      {/* Leaderboard */}
      <div className="leaderboard">

        <h2>🏆 Leaderboard</h2>

        <button onClick={fetchScores}>
          Refresh Scores
        </button>

        {loading && <p>Loading scores...</p>}

        {!loading && scores.length === 0 && (
          <p>No scores yet!</p>
        )}

        {!loading &&
          scores.map((player, index) => (
            <div
              key={player.id}
              className="score-item"
            >
              <span>
                {index + 1}. {player.player_name}
              </span>

              <span>
                {player.attempts} Attempts
              </span>
            </div>
          ))}

      </div>

    </div>
  );
}

export default App;
