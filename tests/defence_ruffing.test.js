// Defenders' card choice when a trick has been ruffed: no honours wasted on a trick that is
// already lost, overruffs still found, no underruffs.
//
// Run from the smallCards folder:  node --test tests/
//
// smallCards' computer plays only East and West (holders 3 and 1); North and South are played by
// the user. So each situation is set up with the defender to play, and dfplay() - the function
// the page calls for every defender's card - is asked what it would play.

const { test, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const ROOT = path.join(__dirname, "..")
const SOUTH = 0, WEST = 1, NORTH = 2, EAST = 3

function fakeElement() {
	return {
		style: {}, classList: { add() {}, remove() {}, contains: () => false }, addEventListener() {},
		removeEventListener() {}, appendChild() {}, remove() {}, setAttribute() {}, getAttribute: () => null,
		replaceWith() {}, cloneNode: () => fakeElement(), querySelectorAll: () => [], querySelector: () => null,
		getBoundingClientRect: () => ({ width: 1000, height: 800, top: 0, left: 0 }),
	}
}

let ctx
const run = code => vm.runInContext(code, ctx)

beforeEach(() => {
	ctx = {
		console: { log() {}, warn() {}, error: console.error },
		document: { getElementById: () => fakeElement(), querySelector: () => null, querySelectorAll: () => [],
			createElement: () => fakeElement(), addEventListener() {} },
		window: { innerWidth: 1000, innerHeight: 800, addEventListener() {} },
		requestAnimationFrame: fn => { fn(); return 0 }, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {},
		flag: false, noClicking: false, autoPlay: false, trickCollected: false, restoringTrick: false,
		zIndexCounter: 0, timeoutIDs: [], rafIDs: [], Tricks: [], Scores: [], Deals: [], Players: [],
		suitNames: ["Spades", "Hearts", "Diamonds", "Clubs"],
	}
	ctx.globalThis = ctx
	vm.createContext(ctx)
	for (const f of ["Card.js", "Player.js", "Trick.js", "Defence.js", "Routines.js"]) {
		vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f })
	}
	run(`
		var South = new Player("South", 0), West = new Player("West", 1)
		var North = new Player("North", 2), East = new Player("East", 3)
		Players.push(South, West, North, East)
	`)
})

// "♥A" -> 25. Card numbers: suit * 13 + rank, suits ♠ ♥ ♦ ♣, ranks 2..A.
const SUITS = "♠♥♦♣", RANKS = "23456789TJQKA"
const num = card => SUITS.indexOf(card[0]) * 13 + RANKS.indexOf(card.slice(1))
const name = n => SUITS[Math.floor(n / 13)] + RANKS[n % 13]

// trump: "S", "H", "D", "C" or "N". hands: {holder: "♥A ♥K ♥8 ♠4"}.
// played: [[holder, "♥2"], ...] in order, the first being the lead.
// Returns the card dfplay chooses for the player next to play.
function defenderPlays(trump, hands, played) {
	run(`Deals.push({ bidSuit: "${trump}", bidSuitNumber: "SHDCN".indexOf("${trump}"), checkpoints: [] })`)
	for (const [holder, cards] of Object.entries(hands)) {
		for (const c of cards.split(" ")) run(`Players[${holder}].addCard(${num(c)})`)
	}
	run(`Tricks.push(new Trick(${played[0][0]}))`)
	for (const [holder, card] of played) {
		assert.equal(run(`Tricks[0].addCard(new Card(${num(card)}, ${holder}))`), true, `could not table ${card}`)
	}
	const choice = run("dfplay()")
	const holder = run("Tricks[0].toPlay")
	assert.ok(run(`Players[${holder}].Suits.flat().includes(${choice})`), `chose ${choice}, which is not in the hand`)
	return name(choice)
}

// ----- a trump is winning, so the led suit cannot win: play low ---------------------------

test("second hand ruffs, third hand follows: low, not the ace (example 1)", () => {
	// West ♥2, North (dummy) ruffs ♠3, East holds ♥A ♥K ♥8.
	assert.equal(defenderPlays("S", { [EAST]: "♥A ♥K ♥8 ♣4" }, [[WEST, "♥2"], [NORTH, "♠3"]]), "♥8")
})

test("third hand ruffs, fourth hand follows: the trick is lost, play low (example 2)", () => {
	// North ♦4, East ♦Q, South ruffs ♠7, West holds ♦A ♦T ♦3.
	assert.equal(defenderPlays("S", { [WEST]: "♦A ♦T ♦3 ♣4" }, [[NORTH, "♦4"], [EAST, "♦Q"], [SOUTH, "♠7"]]), "♦3")
})

test("second hand ruffs, fourth hand follows: partner's ruff wins, play low", () => {
	// North ♥4, East ruffs ♠3, South ♥5, West holds ♥A ♥K ♥8.
	assert.equal(defenderPlays("S", { [WEST]: "♥A ♥K ♥8" }, [[NORTH, "♥4"], [EAST, "♠3"], [SOUTH, "♥5"]]), "♥8")
})

test("several honours in the led suit after a ruff: none is wasted", () => {
	// West leads the ♥Q, North ruffs, East holds ♥A ♥K ♥J ♥2.
	assert.equal(defenderPlays("S", { [EAST]: "♥A ♥K ♥J ♥2" }, [[WEST, "♥Q"], [NORTH, "♠2"]]), "♥2")
})

test("after a ruff and the declarer's ace, fourth hand still keeps its honours", () => {
	// North ♥4, East ♥K, South ruffs ♠2; West holds ♥A ♥Q ♥5.
	assert.equal(defenderPlays("S", { [WEST]: "♥A ♥Q ♥5" }, [[NORTH, "♥4"], [EAST, "♥K"], [SOUTH, "♠2"]]), "♥5")
})

test("the trump suit's number does not matter (clubs trumps)", () => {
	// Before the fix, a club ruff made every heart look like a loser by card number and the
	// defender was given card 0 (♠2), which it did not hold.
	assert.equal(defenderPlays("C", { [EAST]: "♥A ♥8 ♦3" }, [[WEST, "♥2"], [NORTH, "♣3"]]), "♥8")
})

// ----- no trump played, following suit but unable to win -----------------------------------

test("fourth hand cannot beat the ace: low", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥K ♥Q ♥3" }, [[SOUTH, "♥2"], [WEST, "♥5"], [NORTH, "♥A"]]), "♥3")
})

test("third hand cannot beat dummy's ace: low", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♥K ♥Q ♥3" }, [[WEST, "♥2"], [NORTH, "♥A"]]), "♥3")
})

test("second hand cannot beat the lead: low", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥5" }, [[SOUTH, "♥A"]]), "♥5")
})

// ----- the winning plays still happen ----------------------------------------------------------

test("fourth hand wins as cheaply as it can when no trump is down", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥K ♥T ♥3" }, [[SOUTH, "♥2"], [WEST, "♥5"], [NORTH, "♥9"]]), "♥T")
})

test("third hand plays high when that can win: the lower of touching honours (K from A-K)", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥A ♥K ♥3" }, [[WEST, "♥2"], [NORTH, "♥9"]]), "♥K")
})

test("fourth hand does not overtake a partner who is winning", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥A ♥3" }, [[SOUTH, "♥2"], [WEST, "♥K"], [NORTH, "♥5"]]), "♥3")
})

test("a trump lead is followed like any suit: fourth hand overtakes cheaply", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠A ♠K ♠3" }, [[SOUTH, "♠2"], [WEST, "♠4"], [NORTH, "♠Q"]]), "♠K")
})

// ----- overruffing ---------------------------------------------------------------------------

test("fourth hand overruffs with the next trump up (♠K over ♠Q)", () => {
	// Before the fix the ranks were compared one apart, so the ♠K looked unable to beat the ♠Q.
	assert.equal(defenderPlays("S", { [EAST]: "♠A ♠K ♠4 ♦5" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♠Q"]]), "♠K")
})

test("fourth hand overruffs with the cheapest trump that wins", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠A ♠9 ♠4 ♦5" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♠8"]]), "♠9")
})

test("fourth hand ruffs low when no trump is down", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠A ♠9 ♠4 ♦5" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♥A"]]), "♠4")
})

test("third hand overruffs dummy's ruff", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠K ♠3 ♦5" }, [[WEST, "♥2"], [NORTH, "♠9"]]), "♠K")
})

test("unable to overruff: discard, never underruff", () => {
	// East holds only lower trumps than North's ♠Q, so throws a diamond and keeps the trumps.
	assert.equal(defenderPlays("S", { [EAST]: "♠J ♠3 ♦5 ♦9" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♠Q"]]), "♦5")
})

test("partner's ruff is winning: discard, do not ruff over partner", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠A ♠3 ♦5" }, [[NORTH, "♥2"], [EAST, "♠4"], [SOUTH, "♥5"]]), "♦5")
})

test("a void defender with no trumps discards", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♦5 ♦9 ♣2" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♥A"]]), "♦5")
})

test("only trumps left and unable to overruff: a trump has to go", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠J ♠3" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♠Q"]]), "♠3")
})

// ----- discards keep honours guarded -------------------------------------------------------------

test("discarding keeps a guarded king", () => {
	// Diamonds K-4 (a guarded king) and clubs 9-5: throw a club.
	assert.equal(defenderPlays("S", { [EAST]: "♦K ♦4 ♣9 ♣5" }, [[SOUTH, "♥2"], [WEST, "♥3"], [NORTH, "♥A"]]), "♣5")
})

// ----- West, third to play, looks at dummy (East led, South played, dummy plays last) ----------

test("partner winning but dummy will beat it: West ruffs", () => {
	// East ♥T, South ♥2; dummy has ♥J. West is void in hearts.
	assert.equal(defenderPlays("S", { [WEST]: "♠5 ♦3", [NORTH]: "♥J ♥4 ♦8" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♠5")
})

test("partner winning and dummy cannot beat it: West does not ruff", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠5 ♦3", [NORTH]: "♥9 ♥4 ♦8" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♦3")
})

test("dummy void and able to ruff: West ruffs above dummy's trumps", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠K ♠5 ♦3", [NORTH]: "♠Q ♠4 ♦8" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♠K")
})

test("dummy void and would overruff anything: West discards rather than waste a trump", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠K ♠5 ♦3", [NORTH]: "♠A ♠4 ♦8" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♦3")
})

test("dummy void with no trumps: partner's card holds, West discards", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠5 ♦3", [NORTH]: "♦8 ♣9" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♦3")
})

test("opponents winning and dummy must follow: West ruffs low", () => {
	// South's ♥A beats East's ♥T; dummy has hearts, so the ♠2 is enough.
	assert.equal(defenderPlays("S", { [WEST]: "♠K ♠2 ♦3", [NORTH]: "♥J ♥4" }, [[EAST, "♥T"], [SOUTH, "♥A"]]), "♠2")
})

test("opponents winning and dummy void: West ruffs just above dummy's trumps", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠K ♠9 ♠2 ♦3", [NORTH]: "♠8 ♦8" }, [[EAST, "♥T"], [SOUTH, "♥A"]]), "♠9")
})

test("opponents winning and dummy would overruff anything: West ruffs high, as before", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♠K ♠2 ♦3", [NORTH]: "♠A ♦8" }, [[EAST, "♥T"], [SOUTH, "♥A"]]), "♠K")
})

test("following suit: West overtakes partner to beat dummy", () => {
	// East ♥T, South ♥2, dummy ♥J: West's ♥Q wins; ♥3 would let dummy win.
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥Q ♥3", [NORTH]: "♥J ♥4" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♥Q")
})

test("following suit: West cannot beat dummy, so keeps the honour", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥Q ♥3", [NORTH]: "♥A ♥4" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♥3")
})

test("following suit: dummy cannot beat partner, so West plays low", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥Q ♥3", [NORTH]: "♥9 ♥4" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♥3")
})

test("no trumps: West, void, makes the usual discard whatever dummy holds", () => {
	// No ruff is possible; the usual discard is the lowest card of the first suit, spades here.
	assert.equal(defenderPlays("N", { [WEST]: "♠5 ♦3", [NORTH]: "♥J ♥4" }, [[EAST, "♥T"], [SOUTH, "♥2"]]), "♠5")
})

test("when West leads, East cannot see declarer's cards: partner winning, East discards as before", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♠5 ♦3", [SOUTH]: "♥A ♥4" }, [[WEST, "♥T"], [NORTH, "♥2"]]), "♦3")
})

// ----- West third, South winning, dummy still to play: no blind "third hand high" ---------------

test("South winning: West wins with the cheapest card dummy cannot beat", () => {
	// East ♥2, South ♥9; dummy ♥J. ♥Q is enough - the ♥K is kept.
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥Q ♥3", [NORTH]: "♥J ♥4" }, [[EAST, "♥2"], [SOUTH, "♥9"]]), "♥Q")
})

test("South winning and dummy holds the ace: West keeps the honour and plays low", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥Q ♥3", [NORTH]: "♥A ♥4" }, [[EAST, "♥2"], [SOUTH, "♥9"]]), "♥3")
})

test("South winning and dummy void with trumps: dummy would ruff, so West plays low", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥Q ♥3", [NORTH]: "♠4 ♦8" }, [[EAST, "♥2"], [SOUTH, "♥9"]]), "♥3")
})

test("South winning and dummy void without trumps: West wins as cheaply as possible", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥K ♥T ♥3", [NORTH]: "♦8 ♣9" }, [[EAST, "♥2"], [SOUTH, "♥9"]]), "♥T")
})

test("South has ruffed East's lead: no heart can win, West plays low", () => {
	assert.equal(defenderPlays("S", { [WEST]: "♥A ♥K ♥3", [NORTH]: "♥J ♥4" }, [[EAST, "♥2"], [SOUTH, "♠3"]]), "♥3")
})

test("no trumps: West beats dummy's best as cheaply as possible", () => {
	assert.equal(defenderPlays("N", { [WEST]: "♥A ♥K ♥3", [NORTH]: "♥Q ♥4" }, [[EAST, "♥2"], [SOUTH, "♥9"]]), "♥K")
})

// ----- positions from real play-tests in which West wasted an honour (before the 10 Nov fix) ----

test("Mendelson II, Hand 6, trick 3: East ♦J, South ruffs ♥9 - West plays ♦6, not ♦Q", () => {
	assert.equal(defenderPlays("H",
		{ [WEST]: "♠K ♠T ♥J ♥7 ♥6 ♥3 ♦Q ♦T ♦6 ♣9 ♣5", [NORTH]: "♠9 ♠6 ♠5 ♥8 ♥4 ♦9 ♣A ♣Q ♣8 ♣6 ♣3" },
		[[EAST, "♦J"], [SOUTH, "♥9"]]), "♦6")
})

test("Times Bridge Column, 5♦ doubled, trick 11: East ♣9, South ruffs ♦6 - West plays ♣T, not ♣A", () => {
	assert.equal(defenderPlays("D", { [WEST]: "♣A ♣J ♣T", [NORTH]: "♣Q ♣5 ♣4" }, [[EAST, "♣9"], [SOUTH, "♦6"]]), "♣T")
})
