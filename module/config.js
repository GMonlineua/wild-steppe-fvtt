export const WILDSTEPPE = {}
WILDSTEPPE.root_path = 'systems/wild-steppe'
WILDSTEPPE.knowledgeMax = 3
WILDSTEPPE.knowledges = [
  'steppe',
  'ruin',
  'old'
]
WILDSTEPPE.resourceTypes = ['equipment', 'salvage', 'chart']
WILDSTEPPE.shipRatings = ['armour', 'speed', 'resources', 'team']
WILDSTEPPE.skillMax = 3
WILDSTEPPE.skills = [
  'athletics',
  'artistry',
  'trick',
  'will',
  'combat',
  'care',
  'research',
  'cooking',
  'manipulation',
  'hunting',
  'craft',
  'sense',
]
WILDSTEPPE.slimLists = {
  drives: {},
  relationships: { nameLabel: 'wildsteppe.personName', track: 2 },
  cargo: { description: true },
}
WILDSTEPPE.trackVisibilityOptions = {
  open: 'wildsteppe.TRACKS.open',
  hidden: 'wildsteppe.TRACKS.hidden',
  secret: 'wildsteppe.TRACKS.secret',
}
