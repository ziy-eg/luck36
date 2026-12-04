# 📱 LUCK36 Frontend Game Testing Guide

Test the fully connected game on your phone!

---

## 🚀 Setup

### 1. Install new packages

```powershell
cd d:\IDEAS\LUCK36\frontend
npm install
```

This adds `axios` and `@react-native-async-storage/async-storage`.

### 2. Make sure backend is running

**In one terminal:**
```powershell
cd d:\IDEAS\LUCK36\backend
npm run dev
```

Verify: `curl http://localhost:3000/api/health` returns OK

### 3. Start frontend

**In another terminal:**
```powershell
cd d:\IDEAS\LUCK36\frontend
npm start
```

You should see:
```
Starting Expo Dev server...
Waiting on exponent to be ready...
› Expo QR Code
```

---

## 📱 Test on Phone

### 1. Download Expo Go

- **iPhone:** App Store → Search "Expo Go"
- **Android:** Google Play → Search "Expo Go"

### 2. Scan QR Code

1. Open **Expo Go** app
2. Tap **Scan QR code**
3. Point camera at terminal showing QR code
4. App loads in Expo Go!

---

## 🎮 Test the Game

### On Your Phone:

1. **App loads** → You see "LUCK36 Game" title ✅
2. **Balance displays** → Shows "Balance: 10000 LUCK" ✅
3. **Number grid** → Shows 1-36 numbers ✅

### Select Numbers:

1. **Tap 5 numbers** (they highlight gold)
2. **Selected numbers appear** at the bottom ✅

### Place Wager:

1. **Scroll down** to see wager input
2. **Type amount:** 100
3. **See ratio** (1:1 at start)

### Play:

1. **Tap 🎲 DRAW button**
2. **Wait 1-2 seconds** for backend
3. **See result:**
   - ✅ WIN: Green box shows payout
   - ✅ LOSS: Red box shows loss
   - ✅ TIE: Yellow box shows break-even

### Check Results:

Result shows:
- Winning numbers
- Your numbers
- Matched count
- Balance updated

---

## ✅ Success Checklist

- [ ] App loads without errors
- [ ] Balance shows 10000 LUCK
- [ ] Can select numbers (1-5)
- [ ] Wager input works
- [ ] Draw button responsive
- [ ] Game result displays correctly
- [ ] Balance updates after play
- [ ] Can play multiple rounds
- [ ] Win/Loss calculations correct
- [ ] No network errors

---

## 🐛 Troubleshooting

### App won't load

```
1. Check backend is running (npm run dev in backend terminal)
2. Check API URL: http://localhost:3000/api (not HTTPS)
3. Check firewall allows localhost:3000
```

### "Network Error" when tapping DRAW

```
1. Verify backend is running
2. Check phone is on same WiFi as computer
3. Or use 127.0.0.1 instead of localhost
```

### Balance doesn't update

```
1. Check backend console for errors
2. Verify x-user-id header is being sent
3. Check database user exists
```

### Numbers won't select

```
1. Make sure not in loading state (no spinner)
2. Check 1-5 limit (can't select 6+)
3. Try tapping a different number
```

---

## 🎯 Test Cases

### Test 1: Play 5 Rounds

1. Play 5 games in a row
2. Check balance decreases/increases correctly
3. Verify results make sense (win/loss odds)

**Expected:** Win rate ~25% (1/4 games)

### Test 2: Balance Consistency

1. Note starting balance: 10000
2. Play with 100 LUCK wager
3. Check balance after:
   - If lose: 10000 - 100 = 9900
   - If win (2 matches): 10000 + 400 = 10400
   - If tie (1 match): 10000 + 0 = 10000

### Test 3: Maximum Selections

1. Try selecting 6 numbers
2. Alert should appear: "You can select maximum 5 numbers"

### Test 4: Invalid Wager

1. Try wagering 5 LUCK
2. Alert: "Minimum wager is 10 LUCK"

### Test 5: Insufficient Balance

1. Play until balance is low (< 10 LUCK)
2. Try wagering 100
3. Alert: "Insufficient balance"

---

## 🔄 Real-Time Flow

```
1. Load app
   ↓
2. Auto-create test user (10000 LUCK)
   ↓
3. Select 5 numbers from grid
   ↓
4. Enter wager (100 LUCK)
   ↓
5. Tap DRAW
   ↓
6. Frontend calls: POST /api/game/play
   ↓
7. Backend generates RNG
   ↓
8. Backend calculates payout
   ↓
9. Backend updates database
   ↓
10. Response returns result
   ↓
11. Frontend updates balance
   ↓
12. Result box shows win/loss
   ↓
13. Can play again!
```

---

## 📊 Expected Odds

| Matches | Probability | Multiplier | Win? |
|---------|------------|-----------|------|
| 0 | ~50% | 0x | ❌ Loss |
| 1 | ~30% | 2x | ➖ Tie |
| 2 | ~15% | 5x | ✅ Win |
| 3 | ~4% | 20x | ✅ Win |
| 4 | ~0.5% | 100x | ✅ Win |
| 5 | ~0.03% | 500x | ✅ Win |

---

## 🎉 You're Done!

If all tests pass, you have:

✅ **Full game flow working end-to-end**
✅ **Frontend connected to backend**
✅ **Game logic calculating correctly**
✅ **Balance updating in real-time**
✅ **Transactions recorded in database**

---

## 🚀 Next Steps

1. **Deploy to cloud** - Push to Render + Supabase
2. **Add more features** - Store, VIP, leaderboards
3. **Submit to app stores** - iOS App Store, Google Play

---

**All tests passing? Congratulations! 🎊 The game is fully playable!**
