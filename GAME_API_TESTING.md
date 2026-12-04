# 🎮 LUCK36 Game API Testing Guide

Test the fully implemented game endpoints!

---

## 🚀 Setup

### 1. Make sure backend is running

```powershell
cd d:\IDEAS\LUCK36\backend
npm run dev
```

You should see:
```
LUCK36 Backend running on http://localhost:3000
```

### 2. Create a test user

**Get initial user ID and tokens:**

```powershell
# PowerShell
$response = Invoke-WebRequest -Uri "http://localhost:3000/api/init/test-user" -Method Post
$response.Content | ConvertFrom-Json
```

**Or use curl** (if you have it):

```bash
curl -X POST http://localhost:3000/api/init/test-user
```

**You'll get:**
```json
{
  "userId": "a1b2c3d4...",
  "initialBalance": 10000,
  "initialDrawPasses": 10,
  "message": "Test user created..."
}
```

**Save your userId!** (you'll need it for all future requests)

---

## 🎯 Test Endpoints

### 1. Play a Game Round

**Send this to play:**

```powershell
$userId = "YOUR_USER_ID_HERE"
$body = @{
    selectedNumbers = @(5, 15, 25, 32, 7)
    wagerAmount = 100
    gameMode = "classic"
    paymentMethod = "tokens"
} | ConvertTo-Json

$response = Invoke-WebRequest `
  -Uri "http://localhost:3000/api/game/play" `
  -Method Post `
  -Headers @{"x-user-id" = $userId; "Content-Type" = "application/json"} `
  -Body $body

$response.Content | ConvertFrom-Json
```

**You'll get:**
```json
{
  "roundId": "1733317200000-abc123def",
  "winningNumbers": [3, 12, 18, 29, 36],
  "selectedNumbers": [5, 15, 25, 32, 7],
  "matchedNumbers": [],
  "result": "loss",
  "wagerAmount": 100,
  "payout": 0,
  "newBalance": 9900,
  "multiplier": 0,
  "timestamp": 1733317200000,
  "transactionHash": "a1b2c3d4e5f6g7h8..."
}
```

---

## 🎲 Understanding Results

### Payout Multipliers

| Matches | Multiplier | Example (100 LUCK wager) |
|---------|-----------|--------------------------|
| 0 | 0x (Loss) | 0 LUCK |
| 1 | 2x (Tie) | 200 LUCK |
| 2 | 5x (Win) | 500 LUCK |
| 3 | 20x (Win) | 2000 LUCK |
| 4 | 100x (Win) | 10000 LUCK |
| 5 | 500x (Win) | 50000 LUCK |

### Result Types

- **Loss:** 0 matches → You lose your wager
- **Tie:** 1 match → Break even (payout = wager)
- **Win:** 2+ matches → Win money!

---

## 📊 Get Game Stats

**Check your win rate:**

```powershell
$userId = "YOUR_USER_ID_HERE"

$response = Invoke-WebRequest `
  -Uri "http://localhost:3000/api/game/stats" `
  -Method Get `
  -Headers @{"x-user-id" = $userId}

$response.Content | ConvertFrom-Json
```

**You'll get:**
```json
{
  "totalGames": 5,
  "wins": 2,
  "losses": 2,
  "ties": 1,
  "winRate": "40.00%"
}
```

---

## 🔄 Play Multiple Rounds

**Try playing 5 rounds:**

```powershell
$userId = "YOUR_USER_ID_HERE"

for ($i = 1; $i -le 5; $i++) {
    $selectedNumbers = @(1..5) | Get-Random -Count 5
    
    $body = @{
        selectedNumbers = $selectedNumbers
        wagerAmount = 50
        gameMode = "classic"
        paymentMethod = "tokens"
    } | ConvertTo-Json

    $response = Invoke-WebRequest `
      -Uri "http://localhost:3000/api/game/play" `
      -Method Post `
      -Headers @{"x-user-id" = $userId; "Content-Type" = "application/json"} `
      -Body $body

    $result = $response.Content | ConvertFrom-Json
    
    Write-Host "Round $i : $($result.result) | Winning: $($result.winningNumbers -join ',') | Your Balance: $($result.newBalance)"
}
```

---

## 🧪 Test Cases

### Test 1: Verify fairness (RNG works)

Play 100 rounds and check distribution of wins/losses.
Should be roughly:
- ~25% wins (2+ matches)
- ~25% ties (1 match)
- ~50% losses (0 matches)

### Test 2: Balance updates correctly

1. Note starting balance
2. Play round with 100 LUCK wager
3. If lose: balance should be -100
4. If win with 2 matches: balance should be +(500-100) = +400

### Test 3: Transaction hash integrity

Every game should return a unique hash.
If you play the same round twice, hashes should differ.

### Test 4: Maximum/minimum wagers

```powershell
# Test minimum (should work)
$body = @{ selectedNumbers = @(1); wagerAmount = 10 } | ConvertTo-Json

# Test below minimum (should fail)
$body = @{ selectedNumbers = @(1); wagerAmount = 5 } | ConvertTo-Json

# Test maximum (should work)
$body = @{ selectedNumbers = @(1,2,3,4,5); wagerAmount = 1000000 } | ConvertTo-Json

# Test above maximum (should fail)
$body = @{ selectedNumbers = @(1,2,3,4,5); wagerAmount = 2000000 } | ConvertTo-Json
```

---

## 🐛 Debugging

### No matches but got payout?
Check the multiplier logic - should be 0 for 0 matches.

### Balance didn't update?
Make sure you're using the correct userId in the header.

### Getting "insufficient balance" error?
You need to create a new test user or the previous balance was depleted.

### Transaction hash different each time?
Good! That means RNG is working and each round is unique.

---

## ✅ Success Criteria

✅ Create test user with 10,000 LUCK
✅ Play a game round
✅ Get back correct result (win/loss/tie)
✅ Balance updates correctly
✅ Winning numbers are always unique
✅ Payout multipliers are correct
✅ Transaction hashes are unique
✅ Game stats calculate correctly

---

## 🎉 Next: Connect Frontend

Once you've verified the backend works:

1. Update frontend API calls to use the game endpoint
2. Update UI to show game results
3. Play on your phone via Expo
4. See it all working together!

---

**All working? Awesome!** 🚀 The game backend is complete!
