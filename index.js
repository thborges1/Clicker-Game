import { powerUpIntervals, upgrades } from "./constants/upgrades.js";
import { defaultUpgradeValues } from "./constants/defaultValues.js";

let gem = document.querySelector(".gem-cost");
let parsedGem = parseFloat(gem.innerHTML);

let gpcText = document.getElementById("gpc-text")
let gpsText = document.getElementById("gps-text")

let gemImgContainer = document.querySelector('.gem-img-container')

let upgradesNavButton = document.getElementById('upgrades-nav-button')
let skillsNavButton = document.getElementById('skills-nav-button')
let artifactsNavButton = document.getElementById('artifacts-nav-button')

let prestigeButton = document.querySelector(".prestige-button")
let relic = document.getElementById("relic")

let gpc = 1;
let gps = 0;

const bgm = new Audio('/assets/audio/bgm.mp3')
bgm.volume = 0

function incrementGem(event) {
  const clickingSound = new Audio('/assets/audio/click.wav')
  clickingSound.play()

  parsedGem += gpc
  if (!isFinite(parsedGem) || parsedGem < 0) parsedGem = 0

  gem.innerHTML = Math.round(parsedGem);

  const x = event.offsetX
  const y = event.offsetY

  const div = document.createElement('div')
  div.innerHTML = `+${Math.round(gpc)}`  
  div.style.cssText = `color: white; position: absolute; top: ${y}px; left: ${x}px; font-size: 15px; pointer-events: none;`
  gemImgContainer.appendChild(div)

  div.classList.add('fade-up')

  setTimeout(() => div.remove(), 800)
}

function buyUpgrade(upgrade) {
  const mu = upgrades.find((u) => u.name === upgrade)
  if (!mu) return

  const upgradeDiv = document.getElementById(`${mu.name}-upgrade`)
  const nextLevelDiv = document.getElementById(`${mu.name}-next-level`)
  const nextLevelP = document.getElementById(`${mu.name}-next-p`)

  const cost = Number(mu.parsedCost)

  if (!isFinite(cost) || cost <= 0) return
  if (!isFinite(parsedGem) || parsedGem < cost) return

  parsedGem -= cost
  if (parsedGem < 0) parsedGem = 0

  gem.innerHTML = Math.round(parsedGem)

  let index = powerUpIntervals.indexOf(parseFloat(mu.level.innerHTML))

  if (index !== -1) {
    if (mu.name === 'clicker') {
      gpc *= mu.powerUps[index].multiplier
    } else {
      mu.power *= mu.powerUps[index].multiplier
    }
  }

  mu.level.innerHTML++

  if (mu.name !== 'clicker') {
    mu.power += mu.parsedIncrease
  } else {
    gpc += mu.parsedIncrease
  }

  gps = 0
  upgrades.forEach((u) => {
    if (u.name !== 'clicker') {
      gps += u.power || 0
    }
  })

  index = powerUpIntervals.indexOf(parseFloat(mu.level.innerHTML))

  if (index !== -1) {
    upgradeDiv.style.cssText = `border-color: orange`;
    nextLevelDiv.style.cssText = `background-color: #CC4500; font-weight: bold`;
    nextLevelP.innerText = mu.powerUps[index].description

    mu.parsedCost = mu.parsedCost * 2.5 * (1.004 ** parseFloat(mu.level.innerHTML))
  } else {
    mu.parsedCost *= mu.costMultiplier
    mu.parsedIncrease = parseFloat((mu.parsedIncrease * mu.gemMultiplier).toFixed(2))

    if (mu.name === 'clicker') {
      nextLevelP.innerHTML = `+${mu.parsedIncrease} gems per click`
    } else {
      nextLevelP.innerHTML = `+${mu.parsedIncrease} gems per second`
    }
  }

  mu.cost.innerHTML = Math.round(mu.parsedCost)
}

function save () {
  localStorage.clear()

  upgrades.map((upgrade) => {
    const obj = JSON.stringify({
      parsedLevel: parseFloat(upgrade.level.innerHTML),
      parsedCost: upgrade.parsedCost,
      parsedIncrease: upgrade.parsedIncrease,
      power: upgrade.power || 0
    })

    localStorage.setItem(upgrade.name, obj)
  })

  localStorage.setItem('gpc', JSON.stringify(gpc))
  localStorage.setItem('gps', JSON.stringify(gps))
  localStorage.setItem('gem', JSON.stringify(parsedGem))
}

function load () {
  upgrades.map((upgrade) => {
    const saved = JSON.parse(localStorage.getItem(upgrade.name))
    if (!saved) return

    upgrade.parsedCost = saved.parsedCost
    upgrade.parsedIncrease = saved.parsedIncrease
    upgrade.power = saved.power || 0

    upgrade.level.innerHTML = saved.parsedLevel
    upgrade.cost.innerHTML = Math.round(upgrade.parsedCost)
    upgrade.increase.innerHTML = upgrade.parsedIncrease
  })

  gpc = JSON.parse(localStorage.getItem('gpc')) || 1
  parsedGem = JSON.parse(localStorage.getItem('gem')) || 0

  gps = 0
  upgrades.forEach((u) => {
    if (u.name !== 'clicker') gps += u.power || 0
  })

  gem.innerHTML = Math.round(parsedGem)
}

function prestige () {
  upgrades.map((upgrade) => {
    const mu = defaultUpgradeValues.find((u) => upgrade.name === u.name)

    upgrade.parsedCost = mu.cost
    upgrade.parsedIncrease = mu.increase
    upgrade.power = 0

    upgrade.level.innerHTML = 0
    upgrade.cost.innerHTML = mu.cost
    upgrade.increase.innerHTML = mu.increase
  })

  relic.innerHTML = Math.ceil(Math.sqrt(Math.max(0, parsedGem - 999999)) / 300)

  gpc = 1
  gps = 0
  parsedGem = 0
  gem.innerHTML = 0
}

setInterval(() => {
  parsedGem += gps / 10

  if (!isFinite(parsedGem) || parsedGem < 0) parsedGem = 0
  if (!isFinite(gps) || gps < 0) gps = 0

  gem.innerHTML = Math.round(parsedGem)
  gpcText.innerHTML = Math.round(gpc)
  gpsText.innerHTML = Math.round(gps)

  bgm.play()

  prestigeButton.style.display = parsedGem >= 1_000_000 ? "block" : "none"
}, 100)

window.incrementGem = incrementGem
window.buyUpgrade = buyUpgrade 
window.save = save
window.load = load
window.prestige = prestige