import React, { useState } from "react";
import { Plus, Settings, X } from "lucide-react";

const EdcScoreboard = () => {
  const [eventTitle, setEventTitle] = useState("EDC EVENT");
  const [editingTitle, setEditingTitle] = useState(false);
  
  // Structure: Each round has sub-rounds with individual marks
  const roundsStructure = [
    {
      name: "Milestone 1 - Problem Understanding",
      totalMarks: 15,
      subRounds: [
        { name: "Feasibility", marks: 5 },
        { name: "Innovation", marks: 5 },
        { name: "Impact & Scope", marks: 5 }
      ]
    },
    {
      name: "Milestone 2 - Solution Development", 
      totalMarks: 15,
      subRounds: [
        { name: "Feasibility", marks: 5 },
        { name: "Innovation", marks: 5 },
        { name: "Practicality", marks: 5 }
      ]
    },
    {
      name: "Milestone 3 - Final Output",
      totalMarks: 20,
      subRounds: [
        { name: "Feasibility", marks: 5 },
        { name: "Innovation", marks: 5 },
        { name: "Scalability", marks: 5 },
        { name: "Presentation", marks: 5 }
      ]
    }
  ];

  const [teams, setTeams] = useState([
    { id: 1, name: "Team 1", scores: [[0,0,0], [0,0,0], [0,0,0,0]], roundTotals: [0,0,0], totalScore: 0 },
    { id: 2, name: "Team 2", scores: [[0,0,0], [0,0,0], [0,0,0,0]], roundTotals: [0,0,0], totalScore: 0 },
    { id: 3, name: "Team 3", scores: [[0,0,0], [0,0,0], [0,0,0,0]], roundTotals: [0,0,0], totalScore: 0 },
  ]);
  
  const [editingCell, setEditingCell] = useState({ teamId: null, roundIndex: null, subRoundIndex: null });
  const [editingTeamName, setEditingTeamName] = useState(null);

  // Calculate total possible marks
  const totalPossibleMarks = roundsStructure.reduce((sum, round) => sum + round.totalMarks, 0);

  // 🏆 Improved ranking with proper tie handling
  const updateRanks = (updatedTeams) => {
    const sortedTeams = [...updatedTeams].sort((a, b) => b.totalScore - a.totalScore);

    sortedTeams.forEach((team, index) => {
      if (index === 0) {
        team.rank = 1;
      } else if (team.totalScore === sortedTeams[index - 1].totalScore) {
        team.rank = sortedTeams[index - 1].rank;
      } else {
        team.rank = index + 1;
      }
    });

    sortedTeams.forEach((team) => {
      if (team.rank === 1) team.medal = "🥇";
      else if (team.rank === 2) team.medal = "🥈";
      else if (team.rank === 3) team.medal = "🥉";
      else team.medal = "";
    });

    setTeams(sortedTeams);
  };

  const handleScoreChange = (teamId, roundIndex, subRoundIndex, value) => {
    const updatedTeams = teams.map((team) => {
      if (team.id === teamId) {
        const newScores = team.scores.map(round => [...round]);
        const parsedValue = parseInt(value) || 0;
        const maxMarks = roundsStructure[roundIndex].subRounds[subRoundIndex].marks;
        
        // Ensure score doesn't exceed maximum marks for this sub-round
        newScores[roundIndex][subRoundIndex] = Math.min(Math.max(parsedValue, 0), maxMarks);
        
        // Calculate round totals
        const newRoundTotals = newScores.map(roundScores => 
          roundScores.reduce((sum, score) => sum + score, 0)
        );
        
        // Calculate overall total
        const total = newRoundTotals.reduce((sum, roundTotal) => sum + roundTotal, 0);
        
        return { ...team, scores: newScores, roundTotals: newRoundTotals, totalScore: total };
      }
      return team;
    });
    updateRanks(updatedTeams);
  };

  const handleTeamNameChange = (teamId, value) => {
    const updatedTeams = teams.map((team) =>
      team.id === teamId ? { ...team, name: value } : team
    );
    setTeams(updatedTeams);
  };

  const addTeam = () => {
    const newId = Math.max(...teams.map(t => t.id), 0) + 1;
    const newTeam = {
      id: newId,
      name: `Team ${newId}`,
      scores: roundsStructure.map(round => Array(round.subRounds.length).fill(0)),
      roundTotals: Array(roundsStructure.length).fill(0),
      totalScore: 0,
    };
    const updatedTeams = [...teams, newTeam];
    updateRanks(updatedTeams);
  };

  const removeTeam = (teamId) => {
    if (teams.length <= 1) return;
    const updatedTeams = teams.filter((team) => team.id !== teamId);
    updateRanks(updatedTeams);
  };

  const restartSetup = () => {
    const resetTeams = [
      { id: 1, name: "Team 1", scores: roundsStructure.map(round => Array(round.subRounds.length).fill(0)), roundTotals: Array(roundsStructure.length).fill(0), totalScore: 0 },
      { id: 2, name: "Team 2", scores: roundsStructure.map(round => Array(round.subRounds.length).fill(0)), roundTotals: Array(roundsStructure.length).fill(0), totalScore: 0 },
      { id: 3, name: "Team 3", scores: roundsStructure.map(round => Array(round.subRounds.length).fill(0)), roundTotals: Array(roundsStructure.length).fill(0), totalScore: 0 },
    ];
    updateRanks(resetTeams);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5c6d6] via-[#d87093] to-[#f5c6d6] text-[#ffffff] p-4">

      <div className="max-w-7xl mx-auto">
        {/* Controls */}
        <div className="flex justify-between mb-8">
          <button
            onClick={addTeam}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full flex items-center gap-2 transition-colors"
          >
            <Plus size={18} /> Add Team
          </button>
          <button
            onClick={restartSetup}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full flex items-center gap-2 transition-colors"
          >
            <Settings size={18} /> Restart Setup
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          {editingTitle ? (
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setEditingTitle(false);
                if (e.key === "Escape") setEditingTitle(false);
              }}
              className="text-4xl font-bold text-center bg-transparent border-b-2 border-white focus:outline-none text-white placeholder-white"
              autoFocus
            />
          ) : (
            <h1
              onClick={() => setEditingTitle(true)}
              className="text-4xl font-bold cursor-pointer hover:text-yellow-200 transition-colors"
            >
              {eventTitle}
            </h1>
          )}
        </div>

        {/* Scoreboard Container */}
        <div className="bg-white bg-opacity-10 rounded-lg overflow-hidden shadow-2xl overflow-x-auto">
          <table className="w-full min-w-max">
            {/* Header */}
            <thead>
              <tr className="bg-[#6a0572] bg-opacity-90 text-[#f5c6d6]">
                <th className="p-3 text-center w-16">#</th>
                <th className="p-3 text-left w-48">TEAM</th>
                {roundsStructure.map((round, roundIndex) => (
                  <th key={roundIndex} className="p-3 text-center border-l border-white border-opacity-30">
                    <div className="font-bold text-sm mb-1">{round.name}</div>
                    <div className="text-xs opacity-75">({round.totalMarks} marks)</div>
                    <div className="flex justify-center mt-2 gap-1">
                      {round.subRounds.map((subRound, subIndex) => (
                        <div key={subIndex} className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">
                          <div className="font-semibold">{subRound.name}</div>
                          <div>({subRound.marks})</div>
                        </div>
                      ))}
                    </div>
                  </th>
                ))}
                <th className="p-3 text-center border-l border-white border-opacity-30 w-24">
                  <div className="font-bold">TOTAL</div>
                  <div className="text-xs opacity-75">({totalPossibleMarks} marks)</div>
                </th>
                <th className="p-3 w-16"></th>
              </tr>
            </thead>

            {/* Teams */}
            <tbody>
              {teams.map((team) => (
                <tr
                  key={team.id}
                  className={`border-b border-[#ffffff] border-opacity-20 transition-colors hover:bg-[#ffffff] hover:bg-opacity-5 ${
                    team.rank === 1 ? 'bg-[#ffdd57] bg-opacity-20' : 
                    team.rank === 2 ? 'bg-[#6a0572] bg-opacity-20' : 
                    team.rank === 3 ? 'bg-[#d87093] bg-opacity-20' : ''
                  }`}
                >
                  {/* Rank + Medal */}
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {team.medal && <span className="text-2xl">{team.medal}</span>}
                      <span className="text-xl font-black">{team.rank || '-'}</span>
                    </div>
                  </td>

                  {/* Team Name */}
                  <td className="p-3">
                    {editingTeamName === team.id ? (
                      <input
                        type="text"
                        value={team.name}
                        onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
                        onBlur={() => setEditingTeamName(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setEditingTeamName(null);
                          if (e.key === "Escape") setEditingTeamName(null);
                        }}
                        className="bg-transparent border-b-2 border-white focus:outline-none text-white w-full"
                        autoFocus
                      />
                    ) : (
                      <span
                        onClick={() => setEditingTeamName(team.id)}
                        className="cursor-pointer hover:text-yellow-200 transition-colors font-semibold"
                      >
                        {team.name}
                      </span>
                    )}
                  </td>

                  {/* Rounds with Sub-rounds */}
                  {roundsStructure.map((round, roundIndex) => (
                    <td key={roundIndex} className="p-3 text-center border-l border-white border-opacity-30">
                      <div className="flex justify-center gap-2 mb-2">
                        {round.subRounds.map((subRound, subIndex) => (
                          <div key={subIndex} className="text-center">
                            {editingCell.teamId === team.id &&
                            editingCell.roundIndex === roundIndex &&
                            editingCell.subRoundIndex === subIndex ? (
                              <input
                                type="number"
                                min="0"
                                max={subRound.marks}
                                value={team.scores[roundIndex][subIndex]}
                                onChange={(e) =>
                                  handleScoreChange(team.id, roundIndex, subIndex, e.target.value)
                                }
                                onBlur={() => setEditingCell({ teamId: null, roundIndex: null, subRoundIndex: null })}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") setEditingCell({ teamId: null, roundIndex: null, subRoundIndex: null });
                                  if (e.key === "Escape") setEditingCell({ teamId: null, roundIndex: null, subRoundIndex: null });
                                }}
                                className="w-12 text-center bg-transparent border-b-2 border-white focus:outline-none text-white"
                                autoFocus
                              />
                            ) : (
                              <div
                                onClick={() =>
                                  setEditingCell({ teamId: team.id, roundIndex, subRoundIndex: subIndex })
                                }
                                className="cursor-pointer hover:text-yellow-200 transition-colors bg-white bg-opacity-20 px-2 py-1 rounded text-sm"
                              >
                                <div className="font-bold">{team.scores[roundIndex][subIndex]}</div>
                                <div className="text-xs opacity-60">/{subRound.marks}</div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="text-lg font-bold text-[#ffdd57] bg-[#ffffff] bg-opacity-20 px-2 py-1 rounded">
                        {team.roundTotals[roundIndex]}/{round.totalMarks}
                      </div>
                    </td>
                  ))}

                  {/* Total */}
                  <td className="p-3 text-center border-l border-white border-opacity-30">
                    <div className="text-2xl font-black text-[#ffdd57]">
                      {team.totalScore}
                    </div>
                    <div className="text-xs opacity-60">/{totalPossibleMarks}</div>
                  </td>

                  {/* Remove */}
                  <td className="p-3 text-center">
                    {teams.length > 1 && (
                      <button 
                        onClick={() => removeTeam(team.id)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1 rounded"
                        title="Remove team"
                      >
                        <X size={20} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-center mt-6 text-sm opacity-75">
          Click on any text or score to edit • Press Enter to save • Press Escape to cancel
        </div>

        {/* Milestone Details */}
        <div className="mt-8 bg-[#ffffff] bg-opacity-10 rounded-lg p-6">
          <h3 className="text-xl font-bold mb-4 text-center text-[#ffffff]">EDC Evaluation Criteria</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            {roundsStructure.map((round, index) => (
              <div key={index}>
                <h4 className="font-bold text-[#ffdd57] mb-2">{round.name} ({round.totalMarks} Marks)</h4>
                <ul className="space-y-1 opacity-90">
                  {round.subRounds.map((subRound, subIndex) => (
                    <li key={subIndex}>• {subRound.name} – {subRound.marks} marks</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EdcScoreboard;