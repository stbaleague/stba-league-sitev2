import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select";

// -----------------------------
// LEAGUE BRANDING
// -----------------------------
// Replace LOGO_URL with your league logo image URL
const LOGO_URL = "" + "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZgAAAGCCAIAAABSF...aSzT6szcwiooVrNiV2FCxl1ixEY0dBcUCChJQEem9LbtsnfvB+Wb+3CYaEkVEz/" + "";
          return obj;
        });

        setPlayers(records);
      } catch (err) {
        console.error("Error loading Google Sheet", err);
      } finally {
        setLoading(false);
      }
    }

    fetchSheetData();
  }, []);

  // -----------------------------
  // TEAM DATA
  // -----------------------------
  const teamMap = {};
  players.forEach((p) => {
    if (!teamMap[p.team]) {
      teamMap[p.team] = { team: p.team, wins: 0, losses: 0, points: 0 };
    }
    teamMap[p.team].wins += p.wins;
    teamMap[p.team].losses += p.losses;
    teamMap[p.team].points += p.points;
  });

  const teams = Object.values(teamMap).map((t, i) => {
    const total = t.wins + t.losses;
    return {
      id: i + 1,
      ...t,
      winpct: total > 0 ? ((t.wins / total) * 100).toFixed(1) : "0.0",
    };
  });

  const sortedTeams = [...teams].sort((a, b) => b.points - a.points);

  // -----------------------------
  // PLAYER FILTER + SORT
  // -----------------------------
  const teamsList = ["all", ...new Set(players.map((p) => p.team))];

  const filteredPlayers = teamFilter === "all"
    ? players
    : players.filter((p) => p.team === teamFilter);

  const sortedPlayers = [...filteredPlayers].sort((a, b) => b[sortKey] - a[sortKey]);

  // -----------------------------
  // ADMIN LOGIN
  // -----------------------------
  function handleAdminLogin() {
    if (passwordInput === ADMIN_PASSWORD) {
      setAdminLoggedIn(true);
    } else {
      alert("Incorrect password");
    }
  }

  // -----------------------------
  // WRITE TO GOOGLE SHEET
  // -----------------------------
  async function handleAddPlayer(e) {
    e.preventDefault();

    const payload = {
      name: newPlayer.name,
      team: newPlayer.team,
      wins: newPlayer.wins,
      losses: newPlayer.losses,
      points: newPlayer.points,
    };

    try {
      await fetch(SHEET_WRITE_ENDPOINT, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      alert("Saved to Google Sheet! Refresh page to see updates.");
    } catch (err) {
      alert("Error writing to Google Sheet. Check Apps Script URL.");
    }

    setNewPlayer({ name: "", team: "", wins: 0, losses: 0, points: 0 });
  }

  // -----------------------------
  // TOP HEADER WITH LOGO
  // -----------------------------
  function Header({ title, backAction }) {
    return (
      <div className={`w-full ${THEME.primary} text-white p-4 rounded-2xl mb-4 flex items-center gap-4`}>
        <img src={LOGO_URL} alt="League Logo" className="w-14 h-14 rounded-full bg-white p-1" />
        <div className="flex-1">
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-xs opacity-80">Official League Standings</p>
        </div>
        {backAction && (
          <Button variant="secondary" onClick={backAction}>Back</Button>
        )}
      </div>
    );
  }

  // -----------------------------
  // LANDING PAGE
  // -----------------------------
  if (view === "landing") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
        <img src={LOGO_URL} alt="League Logo" className="w-28 h-28 mb-4 rounded-full shadow" />
        <h1 className="text-4xl font-bold mb-2">Billiards League</h1>
        <p className="mb-6 text-gray-600">Live Standings and Player Stats</p>
        <div className="flex gap-3">
          <Button className={THEME.button} onClick={() => setView("standings")}>Player Standings</Button>
          <Button className={THEME.button} onClick={() => setView("teams")}>Team Standings</Button>
          <Button variant="outline" onClick={() => setView("admin")}>Admin Login</Button>
        </div>
      </div>
    );
  }

  // -----------------------------
  // PLAYER PROFILE PAGE
  // -----------------------------
  if (view === "profile" && selectedPlayer) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <Header title="Player Profile" backAction={() => setView("standings")} />
        <Card className="rounded-2xl shadow">
          <CardContent className="p-6">
            <h2 className={`text-2xl font-bold mb-2 ${THEME.primaryText}`}>{selectedPlayer.name}</h2>
            <p className="mb-2">Team: {selectedPlayer.team}</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>Wins: {selectedPlayer.wins}</div>
              <div>Losses: {selectedPlayer.losses}</div>
              <div>Win %: {selectedPlayer.winpct}%</div>
              <div>Points: {selectedPlayer.points}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // -----------------------------
  // ADMIN PAGE
  // -----------------------------
  if (view === "admin") {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <Header title="Admin Area" backAction={() => setView("landing")} />

        {!adminLoggedIn ? (
          <Card>
            <CardContent className="p-6">
              <h2 className="font-bold mb-3">Admin Login</h2>
              <Input
                type="password"
                placeholder="Enter password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
              <Button className={`mt-3 ${THEME.button}`} onClick={handleAdminLogin}>Login</Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-6">
              <h2 className="font-bold mb-3">Add Player Record</h2>
              <form onSubmit={handleAddPlayer} className="grid grid-cols-2 gap-2">
                <Input placeholder="Name" value={newPlayer.name} onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })} />
                <Input placeholder="Team" value={newPlayer.team} onChange={(e) => setNewPlayer({ ...newPlayer, team: e.target.value })} />
                <Input type="number" placeholder="Wins" value={newPlayer.wins} onChange={(e) => setNewPlayer({ ...newPlayer, wins: e.target.value })} />
                <Input type="number" placeholder="Losses" value={newPlayer.losses} onChange={(e) => setNewPlayer({ ...newPlayer, losses: e.target.value })} />
                <Input type="number" placeholder="Points" value={newPlayer.points} onChange={(e) => setNewPlayer({ ...newPlayer, points: e.target.value })} />
                <Button className={THEME.button} type="submit">Save to Sheet</Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // -----------------------------
  // TEAM STANDINGS PAGE
  // -----------------------------
  if (view === "teams") {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Header title="Team Standings" backAction={() => setView("landing")} />
        <Card>
          <CardContent>
            {loading ? (
              <p className="p-4">Loading...</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">Rank</th>
                    <th className="p-2">Team</th>
                    <th className="p-2">Wins</th>
                    <th className="p-2">Losses</th>
                    <th className="p-2">Win %</th>
                    <th className="p-2">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTeams.map((team, index) => (
                    <tr key={team.id} className="border-b">
                      <td className="p-2">{index + 1}</td>
                      <td className="p-2 font-medium">{team.team}</td>
                      <td className="p-2">{team.wins}</td>
                      <td className="p-2">{team.losses}</td>
                      <td className="p-2">{team.winpct}%</td>
                      <td className="p-2">{team.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // -----------------------------
  // PLAYER STANDINGS PAGE
  // -----------------------------
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Header title="Player Standings" backAction={() => setView("landing")} />

      <div className="flex flex-wrap gap-2 mb-4">
        <Select onValueChange={(v) => setTeamFilter(v)} defaultValue="all">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by Team" />
          </SelectTrigger>
          <SelectContent>
            {teamsList.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button className={THEME.button} onClick={() => setSortKey("points")}>Sort by Points</Button>
        <Button className={THEME.button} onClick={() => setSortKey("wins")}>Sort by Wins</Button>
        <Button className={THEME.button} onClick={() => setSortKey("winpct")}>Sort by Win %</Button>
      </div>

      <Card>
        <CardContent>
          {loading ? (
            <p className="p-4">Loading...</p>
          ) : (
            <div className="grid gap-3">
              {sortedPlayers.map((player, index) => (
                <Card key={player.id} className="rounded-2xl shadow cursor-pointer hover:scale-[1.02] transition" onClick={() => { setSelectedPlayer(player); setView("profile"); }}>
                  <CardContent className="p-4">
                    <div className="flex justify-between mb-1">
                      <span className="font-bold">#{index + 1} {player.name}</span>
                      <span className={`text-sm font-semibold ${THEME.primaryText}`}>{player.team}</span>
                    </div>
                    <div className="grid grid-cols-2 text-sm">
                      <div>W: {player.wins}</div>
                      <div>L: {player.losses}</div>
                      <div>Win %: {player.winpct}%</div>
                      <div>Pts: {player.points}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
