import { WILDSTEPPE } from '../config.js'
import { renderDialog } from '../dialog.js'
import { clamp, enrich } from '../helpers.js'
import WildsteppeActorSheet from './actor.js'
import * as Dice from '../dice.js'

export default class WildsteppeShipSheet extends WildsteppeActorSheet {
  get template() {
    return `${WILDSTEPPE.root_path}/templates/sheets/ship.hbs`
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      width: 1000,
      height: 750,
    })
  }

  async getData() {
    const context = await super.getData()
    context.system = this.actor.system

    for (const item of this.actor.items) {
      item.system.enrichedDetails = await enrich(item.system.details)
    }

    context.aspects = this.actor.itemTypes.aspect.sort((a, b) =>
      a.sort < b.sort ? -1 : 1,
    )

    context.factions = this.actor.itemTypes.faction.sort((a, b) =>
      a.sort < b.sort ? -1 : 1,
    )

    context.temporaryAspects = this.actor.itemTypes.temporaryAspect.sort((a, b) =>
      a.sort < b.sort ? -1 : 1,
    )

    context.projects = this.actor.itemTypes.project.sort((a, b) =>
      a.sort < b.sort ? -1 : 1,
    )

    return context
  }

  activateListeners(html) {
    if (this.isEditable) {
      if (this.actor.isOwner) {
        html.find('.track').click(this.adjustTrack.bind(this, 1))
        html.find('.track').contextmenu(this.adjustTrack.bind(this, -1))

        html.find('.addItem').click(this.addItem.bind(this))
      }
      html.find('.ratingRoll').click(this.ratingRoll.bind(this))
    }
    super.activateListeners(html)
  }

  async adjustTrack(change, event) {
    event.preventDefault()

    const data = event.currentTarget.dataset
    const itemType = data.itemType
    const itemId = data.itemId

    switch (itemType) {
      case 'rating':
        await this.adjustRating(itemId, change)
        break
      case 'counter':
        await this.adjustCounter(itemId, change)
        break
      default:
        break
    }
  }

  async adjustRating(rating, change = 1) {
    const { value, max } = this.actor.system.ratings[rating]
    this.actor.update({
      [`system.ratings.${rating}.value`]: clamp(value + change, max),
    })
  }

  async addItem(event) {
    event.preventDefault()

    const target = event.currentTarget
    const data = target.dataset

    switch (data.itemType) {
      case 'cargo':
        this.addSlimItem(data.itemType)
        break
      case 'faction':
        this.addFaction()
        break
      case 'aspect':
        this.addAspect()
        break
      case 'temporaryAspect':
        this.addTemporaryAspect()
        break
      case 'project':
        this.addProject()
        break
      default:
        ui.notifications.warn(
          `Type "${data.itemType}" not recognised or not implemented`,
        )
        break
    }
  }

  async addFaction() {
    const defaultData = {}

    const itemData = {
      name: game.i18n.localize('wildsteppe.newFactionName'),
      type: 'faction',
      system: {
        details: game.i18n.localize('wildsteppe.newFactionDetails'),
        ...defaultData,
      },
    }

    this.addEmbeddedDocument(itemData)
  }

  async addAspect() {
    const defaultData = {}

    const itemData = {
      name: game.i18n.localize('wildsteppe.newAspectName'),
      type: 'aspect',
      system: {
        details: game.i18n.localize('wildsteppe.newAspectDetails'),
        ...defaultData,
      },
    }

    this.addEmbeddedDocument(itemData)
  }

  async addTemporaryAspect() {
    const defaultData = {}

    const itemData = {
      name: game.i18n.localize('wildsteppe.newTemporaryAspectName'),
      type: 'temporaryAspect',
      system: {
        details: game.i18n.localize('wildsteppe.newTemporaryAspectDetails'),
        ...defaultData,
      },
    }

    this.addEmbeddedDocument(itemData)
  }

  async ratingRoll(event) {
    event.preventDefault()
    const rolling = event.currentTarget.dataset.rating

    const ratings = {}
    for (const rating of WILDSTEPPE.shipRatings) {
      ratings[rating] = this.actor.system.ratings[rating].value
    }

    const advantageOptions = Object.fromEntries(
      [0, 1, 2, 3].map((n) => [n, `+${n}d`]),
    )

    const cutOptions = Object.fromEntries(
      [0, 1, 2, 3].map((n) => [n, `${n}d`]),
    )

    const data = await renderDialog(
      game.i18n.localize('wildsteppe.ratingRoll'),
      this.handleRatingRoll,
      { rating: rolling, ratings, advantageOptions, cutOptions },
      '/systems/wild-steppe/templates/dialogs/rating_roll.hbs',
    )

    if (data.cancelled) return

    const { rating, advantageDice, cut } = data

    const dicePool = {
      rating: rolling,
      ratingDice: this.actor.system.ratings[rating]?.value || 0,
      advantageDice,
      cut,
    }

    const [roll, outcome] = await Dice.rollPool(dicePool)

    const chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker(),
      content: await renderTemplate(
        'systems/wild-steppe/templates/chat/roll.hbs',
        outcome,
      ),
      roll,
      sound: CONFIG.sounds.dice,
    }
    ChatMessage.create(chatData)
  }

  handleRatingRoll(html) {
    const form = html[0].querySelector('form')
    return {
      rating: form.rating.value,
      cut: parseInt(form.cut.value || 0),
      advantageDice: parseInt(form.advantage.value || 0),
    }
  }
}
