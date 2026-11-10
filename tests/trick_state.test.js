// Trick integrity: a trick never holds more than four cards, a player plays once to a trick,
// a played card cannot be played again, and a refused play changes nothing.
//
// Run from the smallCards folder:  node --test tests/
//
// The real Card.js, Player.js, Trick.js and Routines.js are loaded into a sandbox with a minimal
// stand-in for the browser page, so playCard is tested exactly as the page runs it.

const { test, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const ROOT = path.join(__dirname, "..")

function fakeElement() {
	const el = {
		style: {}, dataset: {}, textContent: "", innerText: "", src: "",
		classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
		addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {},
		setAttribute() {}, getAttribute: () => null, replaceWith() {}, cloneNode: () => fakeElement(),
		querySelectorAll: () => [], querySelector: () => null,
		getBoundingClientRect: () => ({ width: 1000, height: 800, top: 0, left: 0 }),
		offsetHeight: 0, offsetWidth: 0,
	}
	return el
}

function sandbox() {
	const toasts = []
	const ctx = {
		console: { log() {}, warn() {}, error: console.error },
		document: {
			getElementById: () => fakeElement(), querySelector: () => null, querySelectorAll: () => [],
			createElement: () => fakeElement(), addEventListener() {}, body: fakeElement(),
		},
		window: { innerWidth: 1000, innerHeight: 800, addEventListener() {} },
		screen: { height: 800 }, screenheight: 800,
		requestAnimationFrame: fn => { fn(); return 0 }, cancelAnimationFrame() {},
		setTimeout: () => 0, clearTimeout() {},
		Image: function () { return fakeElement() },
		flag: false, noClicking: false, autoPlay: false, trickCollected: false, restoringTrick: false,
		handOverGuard: false, zIndexCounter: 0, timeoutIDs: [], rafIDs: [],
		Tricks: [], Scores: [], Deals: [], Players: [], tempAutos: [[], [], [], []],
		toasts,
	}
	ctx.globalThis = ctx
	vm.createContext(ctx)
	for (const f of ["Card.js", "Player.js", "Trick.js", "Defence.js", "Routines.js"]) {
		vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f })
	}
	// What the rest of the page would supply. The page's own trick flow is stubbed out so each
	// test controls exactly which plays are attempted.
	vm.runInContext(`
		var showToast = m => toasts.push(m)
		var checkKeyPlay = () => true
		var disableTrickButtons = () => {}
		var enableTrickButtons = () => {}
		var newContinuePlay = () => {}
		var moveCardToCentre = () => Promise.resolve()
		var calcCentrePositions = () => ({ left: 0, top: 0 })
		var defenderCardonTable = () => {}
		var changeEventListeners = () => {}
		var voidInSuit = (suitNumber, holder) => !Players[holder].Suits[suitNumber].length
		Player.prototype.computeLayoutMetrics = () => ({})
		Player.prototype.removeCardBack = () => {}
		Player.prototype.removeFaceUpCard = () => {}
	`, ctx)
	return ctx
}

// Holder numbers: 0 South, 1 West, 2 North, 3 East. Card numbers: 0-12 spades (2..A), 13-25 hearts,
// 26-38 diamonds, 39-51 clubs. Each player gets one suit, so following suit is simple to arrange:
// South spades, West hearts, North diamonds, East clubs. Trumps are notrump.
let ctx
beforeEach(() => {
	ctx = sandbox()
	vm.runInContext(`
		Deals.push({ bidSuit: "N", bidSuitNumber: 4, checkpoints: [] })
		var South = new Player("South", 0), West = new Player("West", 1)
		var North = new Player("North", 2), East = new Player("East", 3)
		Players.push(South, West, North, East)
		for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) Players[s].addCard(s * 13 + r)
	`, ctx)
})

const run = code => vm.runInContext(code, ctx)
const newTrick = leader => run(`Tricks.push(new Trick(${leader})); Tricks[Tricks.length - 1]`)
const play = (card, holder) => run(`playCard(${card}, ${holder})`)
const trick = () => run("Tricks[Tricks.length - 1]")

// Everything a play could change: the tricks, every player's hand, and the turn.
const snapshot = () => JSON.stringify(run(`({
	tricks: Tricks.map(t => ({ cards: t.cardArray.map(c => [c.cardNumber, c.holderNumber]), toPlay: t.toPlay,
	                            leadSuit: t.leadSuit, leadSuitNumber: t.leadSuitNumber, winner: t.winningPlayer,
	                            state: t.state() })),
	hands: Players.map(p => p.Suits.map(s => [...s])),
	autos: tempAutos.map(a => [...a]),
})`))

// A full trick led by South: South ♠2, West ♥2, North ♦2, East ♣2.
async function fullTrick() {
	newTrick(0)
	await play(0, 0)
	await play(13, 1)
	await play(26, 2)
	await play(39, 3)
}

test("a normal trick moves through the five states in order", async () => {
	newTrick(0)
	const seen = [trick().state()]
	for (const [card, holder] of [[12, 0], [13, 1], [26, 2], [39, 3]]) {
		await play(card, holder)
		seen.push(trick().state())
	}
	assert.deepEqual(seen, ["WAITING_FOR_LEAD", "WAITING_FOR_SECOND_HAND", "WAITING_FOR_THIRD_HAND",
		"WAITING_FOR_FOURTH_HAND", "TRICK_COMPLETE"])
	assert.equal(trick().cardArray.length, 4)
	assert.equal(trick().leadSuit, "S")
	assert.equal(trick().winningPlayer, 0)              // South's ♠A wins in notrump
	assert.deepEqual(ctx.toasts, [])
})

test("a fifth card is refused, the trick is unchanged and a message is shown", async () => {
	await fullTrick()
	assert.equal(trick().toPlay, 0)                     // the turn has wrapped round to South…
	const before = snapshot()
	await play(1, 0)                                    // …so this is the reported accident
	assert.equal(snapshot(), before)
	assert.equal(trick().cardArray.length, 4)
	assert.deepEqual(ctx.toasts, ["Invalid play. The current trick is already complete."])
	assert.equal(run("Players[0].Suits.flat().includes(1)"), true)   // still in South's hand
})

test("no seat can add a fifth card, including the defenders", async () => {
	await fullTrick()
	const before = snapshot()
	for (const [card, holder] of [[5, 0], [20, 1], [30, 2], [45, 3]]) {
		run(`Tricks[Tricks.length - 1].toPlay = ${holder}`)   // even if the turn pointed at them
		await play(card, holder)
		run("Tricks[Tricks.length - 1].toPlay = 0")
		assert.equal(snapshot(), before)
	}
})

test("Trick.addCard itself refuses a fifth card", async () => {
	await fullTrick()
	const before = snapshot()
	assert.equal(run("Tricks[0].addCard(new Card(1, 0))"), false)
	assert.equal(snapshot(), before)
})

test("a card already played cannot be played again, in this trick or a later one", async () => {
	newTrick(0)
	await play(0, 0)
	run("Tricks[0].toPlay = 0")                          // pretend South were somehow on play again
	let before = snapshot()
	await play(0, 0)
	assert.equal(snapshot(), before)
	assert.deepEqual(ctx.toasts, ["Invalid play. This card has already been played."])

	run("Tricks[0].toPlay = 1")
	await play(13, 1); await play(26, 2); await play(39, 3)
	newTrick(0)
	before = snapshot()
	await play(0, 0)                                     // ♠2 from the first trick
	assert.equal(snapshot(), before)
	assert.equal(trick().state(), "WAITING_FOR_LEAD")
	assert.equal(run("Tricks[1].addCard(new Card(0, 0))"), false)
	assert.equal(snapshot(), before)
})

test("a player cannot contribute twice to the same trick", async () => {
	newTrick(0)
	await play(0, 0)
	run("Tricks[0].toPlay = 0")                          // the turn pointing back at South
	const before = snapshot()
	await play(1, 0)
	assert.equal(snapshot(), before)
	assert.deepEqual(ctx.toasts, ["Invalid play. That player has already played to this trick."])
	assert.equal(run("Tricks[0].addCard(new Card(1, 0))"), false)
	assert.equal(snapshot(), before)
})

test("a card the player does not hold is refused without changes", async () => {
	newTrick(0)
	const before = snapshot()
	await play(13, 0)                                    // ♥2 is West's card
	assert.equal(snapshot(), before)
})

test("existing rules still apply: turn order and following suit", async () => {
	newTrick(0)
	let before = snapshot()
	await play(26, 2)                                    // North out of turn
	assert.equal(snapshot(), before)
	await play(0, 0)
	run("Players[1].addCard(1); Players[0].removeCard(1, 0)")   // give West a spade…
	before = snapshot()
	await play(13, 1)                                    // …so a heart is a revoke
	assert.equal(snapshot(), before)
	await play(1, 1)
	assert.equal(trick().state(), "WAITING_FOR_THIRD_HAND")
	assert.deepEqual(ctx.toasts, [])                     // these stay silent, as before
})

test("a burst of invalid clicks never corrupts the deal", async () => {
	await fullTrick()
	const before = snapshot()
	const tries = []
	for (let card = 0; card < 52; card++) for (let holder = 0; holder < 4; holder++) tries.push(play(card, holder))
	await Promise.all(tries)
	assert.equal(snapshot(), before)
	assert.equal(trick().cardArray.length, 4)
})

test("after the trick is collected, the winner can lead the next one", async () => {
	await fullTrick()
	newTrick(trick().winningPlayer)
	await play(1, 0)
	assert.equal(trick().state(), "WAITING_FOR_SECOND_HAND")
	assert.equal(run("Tricks.length"), 2)
})
