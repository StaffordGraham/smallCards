// Third hand high, second hand low, fourth hand cheap: default defensive play when following suit.
//
// Run from the smallCards folder:  node --test tests/*.test.js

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

// defenderPlays with earlier tricks already played: tricks is [[[holder, card], ...], ...] and the
// last one is the trick in progress. Cards played in earlier tricks are not in anyone's hand.
function defenderPlaysAfter(trump, hands, tricks) {
	run(`Deals.push({ bidSuit: "${trump}", bidSuitNumber: "SHDCN".indexOf("${trump}"), checkpoints: [] })`)
	for (const [holder, cards] of Object.entries(hands)) {
		for (const c of cards.split(" ")) run(`Players[${holder}].addCard(${num(c)})`)
	}
	tricks.forEach((played, i) => {
		run(`Tricks.push(new Trick(${played[0][0]}))`)
		for (const [holder, card] of played) {
			run(`Tricks[${i}].cardArray.push(new Card(${num(card)}, ${holder}))`)
		}
	})
	const last = tricks.length - 1
	for (const [holder, card] of tricks[last]) run(`Players[${holder}].addCard(${num(card)})`)
	run(`Tricks[${last}].cardArray = []`)
	for (const [holder, card] of tricks[last]) {
		assert.equal(run(`Tricks[${last}].addCard(new Card(${num(card)}, ${holder}))`), true, `could not table ${card}`)
	}
	return name(run("dfplay()"))
}

// ----- third hand ----------------------------------------------------------------------------

test("partner leads low, dummy discards: third hand wins with the ace (the reported deal)", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♣A ♣8 ♣4", [NORTH]: "♥3" }, [[WEST, "♣2"], [NORTH, "♥3"]]), "♣A")
})

test("partner leads low, dummy plays low: third hand wins with the ace", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♣A ♣8 ♣4" }, [[WEST, "♣2"], [NORTH, "♣5"]]), "♣A")
})

test("third hand high from a sequence: the queen from K-Q", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♠K ♠Q ♠6" }, [[WEST, "♠3"], [NORTH, "♠4"]]), "♠Q")
})

test("third hand high, not the cheapest winner: K-J-4 over dummy's 3 plays the king", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♦K ♦J ♦4" }, [[WEST, "♦2"], [NORTH, "♦3"]]), "♦K")
})

test("third hand beats dummy's honour as cheaply as the sequence allows", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥A ♥K ♥4" }, [[WEST, "♥2"], [NORTH, "♥Q"]]), "♥K")
})

test("third hand cannot beat dummy's card: lowest card", () => {
	assert.equal(defenderPlays("S", { [EAST]: "♥Q ♥J ♥4" }, [[WEST, "♥2"], [NORTH, "♥A"]]), "♥4")
})

test("partner's honour lead is not overtaken", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♣A ♣8 ♣4" }, [[WEST, "♣Q"], [NORTH, "♣3"]]), "♣4")
})

test("partner's low card is already master: third hand plays low", () => {
	// ♥A K Q J T in East's hand or dummy's: partner's ♥9 cannot be beaten.
	assert.equal(defenderPlays("N", { [EAST]: "♥A ♥K ♥3", [NORTH]: "♥Q ♥J ♥T ♥4" }, [[WEST, "♥9"], [NORTH, "♥4"]]), "♥3")
})

test("played cards make a sequence: A-Q with the king gone plays the queen", () => {
	assert.equal(defenderPlaysAfter("N", { [EAST]: "♠A ♠Q ♠5" },
		[[[SOUTH, "♠K"], [WEST, "♠2"], [NORTH, "♠3"], [EAST, "♠4"]], [[WEST, "♠6"], [NORTH, "♠7"]]]), "♠Q")
})

test("A-Q with the king unseen: the ace (third hand high)", () => {
	assert.equal(defenderPlays("N", { [EAST]: "♠A ♠Q ♠5" }, [[WEST, "♠6"], [NORTH, "♠7"]]), "♠A")
})

// ----- second and fourth hand ----------------------------------------------------------------

test("second hand low, even holding the ace", () => {
	assert.equal(defenderPlays("N", { [WEST]: "♣A ♣9 ♣3" }, [[SOUTH, "♣5"]]), "♣3")
})

test("fourth hand wins with the cheapest winner", () => {
	assert.equal(defenderPlays("N", { [WEST]: "♦A ♦K ♦T ♦2" }, [[NORTH, "♦4"], [EAST, "♦6"], [SOUTH, "♦9"]]), "♦T")
})

test("fourth hand cannot win: lowest card", () => {
	assert.equal(defenderPlays("N", { [WEST]: "♦Q ♦T ♦2" }, [[NORTH, "♦4"], [EAST, "♦6"], [SOUTH, "♦K"]]), "♦2")
})
