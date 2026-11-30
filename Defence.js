if (true==false){shouldITrump}
if (true==false){canIfollow}
if (true==false){canIOverTrump}
if (true==false){shouldITrump}
if (true==false){canIfollow}
if (true==false){discard}
if (true==false){selectLead}
if (true==false){loopThroughSuitsForLead}


function shouldITrump(){
if(flag)
{flag=flag}
let answer=true
if(Deals[Deals.length-1].bidSuit=='N'){
  answer = false
  return answer
}
Suits=["S","H","D","C"]

PN=Tricks[Tricks.length-1].toPlay
let trumpPlayed = Tricks[Tricks.length-1].trumpPlayed
suit=Deals[Deals.length-1].bidSuit
let SN=Suits.indexOf(suit)
let iCanOverTrump=canIOverTrump()
let partnerWinning=isPartnerWinning()


answer = true
// False if No Trumps
if (suit=='N')
{return false}
// False if Player is void in trumps 

if (Players[PN].Suits[SN].length<1){
	answer=false
}
// False if trump played and I can't beat it
if (trumpPlayed&&!iCanOverTrump){
  answer = false
}
// Partner winning: no ruff - unless dummy, still to play, would beat partner's card and a
// trump of mine would win the trick even after dummy plays.
if(partnerWinning)
{
 const dummyWouldWin = dummyStillToPlayLast() && dummyBeats(currentWinningCard())
 if (!dummyWouldWin || rufferDummyCannotBeat(PN) === null){
   answer=false
 }
}


return answer 
}


function canIfollow(){

  if (flag==true){
    flag=flag
  }

  let Answer =true
  let LS=Tricks[Tricks.length-1].leadSuit
  let Suits=['S','H','D','C']
	let TL = Tricks.length-1
	let trumpSuit = Tricks[TL].bidSuit
	let PN = Tricks[TL].toPlay
	let pos=Tricks[TL].cardArray.length
	let SN=Suits.indexOf(Tricks[TL].leadSuit)
  if (Players[PN].Suits[SN].length<1){
    Answer = false

  }
  return Answer
}


// The card now winning the current trick, as the Trick worked it out when each card was added
// (it allows for trumps): { cardNumber, suitNumber, rank, holder }, or null before the lead.
function currentWinningCard(){
  const trk = Tricks[Tricks.length-1]
  if (!trk || trk.cardArray.length === 0){ return null }
  const cn = Number(trk.winningCardNumber)
  return { cardNumber: cn, suitNumber: Math.floor(cn/13), rank: cn % 13, holder: Number(trk.winningPlayer) }
}

// The cards in the led suit that player PN could play to take the lead in the trick.
// Once a trump is winning a trick led in another suit, no card of the led suit can win, so
// this is empty: every card in the led suit is a losing card.
function ledSuitWinners(PN){
  const trk = Tricks[Tricks.length-1]
  const win = currentWinningCard()
  if (!win){ return [] }
  const SN = ['S','H','D','C'].indexOf(trk.leadSuit)
  if (SN < 0 || win.suitNumber !== SN){ return [] }          // a trump is winning
  return Players[PN].Suits[SN].map(Number).filter(c => c % 13 > win.rank)

}

// ----- looking at dummy ---------------------------------------------------------------------
// When East leads, West plays third and dummy (North) plays last. Dummy's cards are on view, so
// West can tell whether dummy will beat the card now winning - partner's card included - and
// play to stop it. (When West leads, the last player is declarer, whose cards are hidden.)

// True when the player about to play is third and dummy plays the last card of the trick.
function dummyStillToPlayLast(){
  const trk = Tricks[Tricks.length-1]
  return trk.cardArray.length == 2 && (Number(trk.toPlay) + 1) % 4 == 2
}

// Could dummy, playing last, beat this card ({ suitNumber, rank })? By following with a higher
// card of the led suit or, when void in it, by ruffing (or overruffing a trump).
function dummyBeats(card){
  const dummy = Players[2]
  const SN = ['S','H','D','C'].indexOf(Tricks[Tricks.length-1].leadSuit)
  const T = Deals[Deals.length-1].bidSuitNumber                 // 4 (no trumps) matches no suit
  const ledCards = dummy.Suits[SN].map(Number)
  if (ledCards.length > 0){
    return card.suitNumber == SN && Math.max(...ledCards) % 13 > card.rank
  }
  const trumps = (T >= 0 && T < 4) ? dummy.Suits[T].map(Number) : []
  if (trumps.length > 0){
    return card.suitNumber != T || Math.max(...trumps) % 13 > card.rank
  }
  return false
}

// The lowest trump with which player PN would win the trick even after dummy plays, or null.
function rufferDummyCannotBeat(PN){
  const T = Deals[Deals.length-1].bidSuitNumber
  if (!(T >= 0 && T < 4)){ return null }
  const win = currentWinningCard()
  const holding = Players[PN].Suits[T].map(Number)
    .filter(c => !win || win.suitNumber != T || c % 13 > win.rank)   // beats any trump already played
    .filter(c => !dummyBeats({ suitNumber: T, rank: c % 13 }))
  return holding.length ? Math.min(...holding) : null
}


function willGiveRuffDiscard(suit) {

  let suits=["S","H","D","C"]
  let SN=suits.indexOf(suit)
  let PN=2
  return (Players[PN].Suits[SN].length<1)
  }

// When a player leads, partner logs the suit (partnerLeadSuit), so that partner knows what to
// lead back. Only the first suit led is kept: that is partner's suit. playCard calls this as
// soon as a lead is accepted.
function logLeadForPartner(holderNumber, suit){
  const partner = Players[(Number(holderNumber) + 2) % 4]
  if (partner && !partner.partnerLeadSuit){
    partner.partnerLeadSuit = suit
  }
}

// After Back takes a trick away, rebuild every player's log from the tricks still played.
function relogPartnerLeads(){
  Players.forEach(p => { p.partnerLeadSuit = "" })
  Tricks.forEach(t => {
    if (t.cardArray.length > 0){
      logLeadForPartner(t.onLead, t.leadSuit)
    }
  })
}

// The suit of the hand's opening lead when a defender (West or East) made it; "" otherwise.
// It is read from the first trick, so it is always in step with the tricks played (Back included).
function defendersOpeningLeadSuit(){
  const first = Tricks[0]
  if (!first || first.cardArray.length == 0 || Number(first.onLead) % 2 != 1) {
    return ""
  }
  return first.leadSuit
}

// A defender's lead when no lead is specified for the deal (selectLead uses those first):
// partner's suit - the first suit partner led, as logged - while the player holds it; otherwise the
// suit of the defenders' opening lead while the player holds it; otherwise the
// first suit, in the order spades, hearts, diamonds, clubs, that dummy can still follow.
// The lowest card of the suit chosen is led.
function loopThroughSuitsForLead(player) {
  if (flag==true)
    {flag=flag}
  const suitList = ["S", "H", "D", "C"];
  PN=Tricks[Tricks.length-1].toPlay
  const held = suitList.filter((s, i) => Players[PN].Suits[i].length > 0)
  let suitChoice = "";

  const partnersSuit = Players[PN].partnerLeadSuit || ""
  if (held.includes(partnersSuit)) {
    suitChoice = partnersSuit
  }

  // Otherwise continue the suit of the defenders' opening lead, while the player still holds it
  if (suitChoice.length == 0) {
    const openingSuit = defendersOpeningLeadSuit()
    if (held.includes(openingSuit)) {
      suitChoice = openingSuit
    }
  }

  // Otherwise the first suit that won't give a ruff
  if (suitChoice.length == 0) {
    suitChoice = held.find(s => !willGiveRuffDiscard(s)) || ""
  }

  // Default to first choice if no suitable suit found
  if (suitChoice.length == 0 && held.length > 0) {
    suitChoice = held[0];
  }

  // Return the lowest card in that suit
  let crdno = 0;
  if (suitChoice) {
    crdno = Math.min(...Players[PN].Suits[suitList.indexOf(suitChoice)].map(Number))
  }
  return crdno;
}

function suitNumberFromCardNumber(cardNumber){//start Function suitNumberFromCardNumber 
  var suitNum = Math.floor(cardNumber/13);
  return suitNum;
}//end function suitNumberFromCardNumber

function isPartnerWinning(){
  if (flag==true){
    flag = flag
  }
  let TL = Tricks.length-1
   var PN = Tricks[TL].toPlay
   var myPartner =(PN+2)%4


  const win = currentWinningCard()
  return win !== null && win.holder == myPartner
  }
function isNorthSouthHonour(){
  // True when North or South is winning the trick with a queen, king or ace.
  const win = currentWinningCard()
  if (!win || win.rank < 10){
    return false
  }
  return win.holder % 2 == 0


}


// Every card already played in the deal, the current trick included.
function playedCardNumbers(){
  return Tricks.flatMap(t => t.cardArray.map(c => Number(c.cardNumber)))
}

// Third hand high: the highest of `cards` (all in suit SN), stepping down to the lowest card
// that is equal to it - touching in the hand, or with only played cards in between.
// A-K-3 plays the K; A-Q-3 plays the A, unless the K has gone, when the Q does the same job.
function lowestOfTopSequence(cards, SN){
  const mine = new Set(cards)
  const gone = new Set(playedCardNumbers())
  let pick = Math.max(...cards)
  for (let c = pick - 1; c >= SN * 13; c--){
    if (mine.has(c)){ pick = c }
    else if (!gone.has(c)){ break }
  }
  return pick
}

// True when partner's winning card cannot be beaten by any card still unseen: every higher
// card in the suit is in this player's hand, in dummy's hand, or already played.
function partnerCardIsMaster(PN, win){
  const SN = win.suitNumber
  const seen = new Set([...playedCardNumbers(), ...Players[PN].Suits[SN].map(Number),
    ...Players[2].Suits[SN].map(Number)])
  for (let c = win.cardNumber + 1; c < SN * 13 + 13; c++){
    if (!seen.has(c)){ return false }
  }
  return true
}

function followSuit(PN){
  if (flag==true){
      flag=flag
  }
  // Whether a card can win is judged against the card actually winning the trick, trumps
  // included (ledSuitWinners). When none can win, the lowest card is played, so honours are
  // not thrown away on a trick that is already lost (for example after a ruff).
  // The policy is unchanged: second hand low unless covering an honour, third hand high,
  // fourth hand as cheaply as possible, and no overtaking of a partner who is winning.
  let TL=Tricks.length-1
  let pos=Tricks[TL].cardArray.length
  let SN=["S","H","D","C"].indexOf(Tricks[TL].leadSuit)
  let cardNumberList=Players[PN].Suits[SN].map(Number)
  let winners=ledSuitWinners(PN)
  let honour=isNorthSouthHonour()
  let weWin=isPartnerWinning()

  let lowest=Math.min(...cardNumberList)
  let lowestWinner=winners.length ? Math.min(...winners) : lowest
  let cn=lowest

  if (flag==true){
    flag=flag
  }
  switch (pos){
    case 1:                                  // second hand: cover an honour, otherwise low
      if (winners.length && honour){
        cn=lowestWinner
      }
      break
    case 2:                                  // third hand high, if that can win
      if (dummyStillToPlayLast()){
        // Dummy plays last and its cards are on view, so there is no need to play blind:
        // when the opponents are winning, or partner is winning but dummy would beat partner's
        // card, win with the cheapest card dummy cannot beat; if no card would hold, play low
        // and keep the honours.
        if (!weWin || dummyBeats(currentWinningCard())){
          const holding = winners.filter(c => !dummyBeats({ suitNumber: SN, rank: c % 13 }))
          if (holding.length){
            cn=Math.min(...holding)
          }
        }
      }
      else if (winners.length){
        // Third hand high: declarer plays last and its cards are hidden, so a low card of
        // partner's is not left to ride just because it is winning for the moment. The only
        // time third hand plays low is when partner's card is an honour (J or higher, which
        // promises its own sequence) or cannot be beaten by any card still unseen.
        const win=currentWinningCard()
        const partnerHolds=weWin && (win.rank >= 9 || partnerCardIsMaster(PN, win))
        if (!partnerHolds){
          cn=lowestOfTopSequence(winners, SN)  // high, but the lowest of equals (K from A-K)
        }
      }
      break
    case 3:                                  // fourth hand: win as cheaply as possible
      if (winners.length && !weWin){
        cn=lowestWinner
      }
      break
  }
return cn

}


function calcSuitValue(holderNumber,suitNumber){
  if (flag)
  {flag=flag}

  // How much a discard from this suit would cost: lowest is discarded from. Never a trump
  // (that would be an underruff) and never an empty suit; a guarded king, guarded queen or
  // singleton ace is kept where possible.
  // (This used "testSuit=trump" and "% testSuit", so every suit scored the same and a trump
  // could be thrown away.)
  let suitValue=0;
  const trialSuit =Players[holderNumber].Suits[suitNumber]
  if (trialSuit.length==0){
    return Infinity
  }
  if (suitNumber == Deals[Deals.length-1].bidSuitNumber){
    return Infinity
  }
  trialSuit.sort((a, b) => b - a);
  const top = trialSuit[0] % 13
  if ((top==11) && (trialSuit.length<3)){
    suitValue=3
  }
  else if ((top==10)&&(trialSuit.length<4)){
    suitValue=2
  }
  else if ((top==12)&&(trialSuit.length<2)){
    suitValue=4
  }
  return suitValue


}

function discard(holderNumber){
  if (flag)
  {flag=flag}
  let answer = null
  // planned discards first, skipping any already played (e.g. to follow suit)
  while (Players[holderNumber].discards.length>0){
    let planned = Number(Players[holderNumber].discards.shift())
    if (Players[holderNumber].Suits.some(s => s.some(c => Number(c) === planned))){
      return planned
    }
  }
  let lowestValue = Infinity
  let bestDiscardSuit=null

   for (let i = 0; i<Players[holderNumber].Suits.length; i++){
    let testSuit = Players[holderNumber].Suits[i]
    let testValue =calcSuitValue(holderNumber,i)
    if (testValue<lowestValue){
      lowestValue=testValue
      bestDiscardSuit=i
    }
  }
    if (bestDiscardSuit === null){
      // only trumps are left
      bestDiscardSuit = Players[holderNumber].Suits.findIndex(s => s.length > 0)
    }
    let result= Math.min(...Players[holderNumber].Suits[bestDiscardSuit])
    return result


   }
    
  
 


   


function canIOverTrump() {
  //Find the highest trump played, and the highest trump in hand. Compare the two.
  if (flag==true)
  {
    flag=flag

  }


  let answer = false
  trump=Deals[Deals.length-1].bidSuit
  let highestPlayedTrump =0
  let Suits=["S","H","D","C"]
  let PN = Tricks[Tricks.length-1].toPlay
  let SN =Suits.indexOf(trump)

  let myTrumpFaceValues=[]
  myTrumpFaceValues=Players[PN].Suits[SN]
  myTrumpFaceValues = myTrumpFaceValues.map(v => v % 13);

  let MHT=0
  MHT=Math.max(...myTrumpFaceValues)


  if (!Tricks[Tricks.length-1].trumpPlayed){
    answer= true
  }
  else
  {
    // Compare like with like: the rank (0-12) of the trump now winning against my best trump.
    // (winningCardRank is one higher than the rank, which hid an overruff by the next card up.)
    const win = currentWinningCard()
    highestPlayedTrump = win ? win.rank : -1
    answer = myTrumpFaceValues.length > 0 && MHT > highestPlayedTrump
  }
  return answer


}


function playTrump(){
  let CN =0;
  if (flag==true)
  {
    flag=flag

  }

  // position = cards already on the table, so 3 means this is the last card of the trick.
  // Fourth hand ruffs (or overruffs) as cheaply as will win. Second and third hand ruff high,
  // as before, so that a player still to come cannot overruff cheaply; either way the trump
  // chosen beats any trump already played (shouldITrump only ruffs when it can).
  // Third hand with dummy still to play can see how high it must ruff: the lowest trump dummy
  // cannot beat. If none would hold, it ruffs high as before.
  let position =Tricks[Tricks.length-1].cardArray.length
  const PN = Tricks[Tricks.length-1].toPlay
  const seen = dummyStillToPlayLast() ? rufferDummyCannotBeat(PN) : null
  if (position == 3){
    CN=playLowestWinningTrump(Player)
  } else if (seen !== null) {
    CN=seen
  } else {
    CN=playhighTrump(Player)
  }
    return CN
}
function playhighTrump(Player){

  trumpSuit=Deals[Deals.length-1].bidSuit
  let suitsList=["S","H","D","C"]
let playersList=["South","West","North","East"]
let SN = suitsList.indexOf(trumpSuit)
let PN =Tricks[Tricks.length-1].toPlay
let tempArray=Players[PN].Suits[SN]
let Answer = Math.max(...tempArray)
return Answer
}

function playLowestWinningTrump(Player){
  // The lowest trump that beats the card now winning; any trump wins if no trump is winning.
  const trk = Tricks[Tricks.length-1]
  const SN = ["S","H","D","C"].indexOf(Deals[Deals.length-1].bidSuit)
  const PN = trk.toPlay
  const trumps = Players[PN].Suits[SN].map(Number)
  const win = currentWinningCard()
  const beating = (win && win.suitNumber === SN) ? trumps.filter(n => n % 13 > win.rank) : trumps
  return Math.min(...(beating.length ? beating : trumps))

}
